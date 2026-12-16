// -----------------------------------------------------------------------------
// Devices: one Gladys device per ekWateur contract (electricity, gas...).
//
// The platform id of a device is the contract id given by ekWateur, never a
// label. Every feature carries `name`, `min`, `max`, `read_only` and
// `has_feedback` (Gladys stores them NOT NULL).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchContracts } from '../ekwateur.js';
import { hasCredentials } from '../config.js';

const logger = createLogger({ name: 'contracts' });

export const DEVICE_TYPE = 'ekwateur-contract';

// Scene trigger keys fired by this module (declared in the manifest).
export const NEW_READING_TRIGGER = 'new_reading';
export const PRICE_CHANGED_TRIGGER = 'price_changed';
export const SCENE_TRIGGER_KEYS = [NEW_READING_TRIGGER, PRICE_CHANGED_TRIGGER];

export const FEATURE = {
  CONSUMPTION: 'consumption',
  PRICE: 'price_kwh',
  SUBSCRIPTION: 'subscription',
};

// Last contracts read from ekWateur, shared by the poller, the scene action
// and the widget.
let lastContracts = [];

export function getLastContracts() {
  return lastContracts;
}

export function resetContracts() {
  lastContracts = [];
}

export function buildDevice(gladys, contract) {
  const ids = gladys.externalIds(DEVICE_TYPE, contract.id);
  const label = contract.energy === 'gas' ? 'Gas' : 'Electricity';
  return {
    name: `ekWateur ${label} ${contract.id}`,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      {
        name: 'Consumption',
        external_id: ids.feature(FEATURE.CONSUMPTION),
        category: DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
        type: DEVICE_FEATURE_TYPES.ENERGY_SENSOR.INDEX,
        unit: DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
        min: 0,
        max: 100_000_000,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Price per kWh',
        external_id: ids.feature(FEATURE.PRICE),
        category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
        type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.EURO,
        min: 0,
        max: 100,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
      {
        name: 'Monthly subscription',
        external_id: ids.feature(FEATURE.SUBSCRIPTION),
        category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
        type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.EURO,
        min: 0,
        max: 10_000,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      },
    ],
  };
}

/** Discovery payload: read the account and build one device per contract. */
export async function buildDiscoveredDevices(gladys, config) {
  if (!hasCredentials(config)) {
    return [];
  }
  lastContracts = await fetchContracts(config);
  return lastContracts.map((contract) => buildDevice(gladys, contract));
}

/**
 * Read the account, publish the states of every contract, and fire the scene
 * triggers for what changed since the previous read (nothing on the first
 * read: it is a starting point, not an event).
 * Resolves the contracts. Throws when ekWateur cannot be reached.
 */
export async function refreshContracts(gladys, config) {
  if (!hasCredentials(config)) {
    throw new Error('Set the ekWateur e-mail and password in the configuration.');
  }
  const previous = new Map(lastContracts.map((contract) => [contract.id, contract]));
  const contracts = await fetchContracts(config);
  lastContracts = contracts;

  const states = [];
  for (const contract of contracts) {
    const ids = gladys.externalIds(DEVICE_TYPE, contract.id);
    for (const [feature, value] of [
      [FEATURE.CONSUMPTION, contract.consumption_kwh],
      [FEATURE.PRICE, contract.price_kwh],
      [FEATURE.SUBSCRIPTION, contract.subscription],
    ]) {
      if (value !== null) {
        states.push({ device_feature_external_id: ids.feature(feature), state: value });
      }
    }
  }
  if (states.length > 0) {
    await gladys.publishStates(states);
  }

  for (const contract of contracts) {
    const before = previous.get(contract.id);
    if (!before) {
      continue;
    }
    const device = gladys.externalIds(DEVICE_TYPE, contract.id).device;
    try {
      if (
        contract.consumption_kwh !== null &&
        contract.consumption_kwh !== before.consumption_kwh
      ) {
        await gladys.publishSceneEvent(NEW_READING_TRIGGER, {
          device,
          energy: contract.energy,
          consumption_kwh: contract.consumption_kwh,
        });
      }
      if (contract.price_kwh !== null && contract.price_kwh !== before.price_kwh) {
        await gladys.publishSceneEvent(PRICE_CHANGED_TRIGGER, {
          device,
          energy: contract.energy,
          price_kwh: contract.price_kwh,
          previous_price_kwh: before.price_kwh,
        });
      }
    } catch (err) {
      logger.error('Scene event publication failed', err);
    }
  }
  return contracts;
}

/**
 * Create the `onPoll` dispatcher. Gladys polls at most once a minute; the
 * refresh interval the user chose (`poll_frequency`, seconds) is applied here
 * by skipping the polls in between. Every device shares ONE read of the
 * account. Resolves `true` when the account was read, `false` when skipped.
 */
export function createPoller() {
  let lastRead;
  const tolerance = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;
  return async function pollDevice(gladys, config) {
    const now = Date.now();
    if (lastRead !== undefined && now - lastRead < config.poll_frequency * 1000 - tolerance) {
      return false;
    }
    await refreshContracts(gladys, config);
    lastRead = now;
    return true;
  };
}

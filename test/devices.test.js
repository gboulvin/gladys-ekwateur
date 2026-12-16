import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  NEW_READING_TRIGGER,
  PRICE_CHANGED_TRIGGER,
  buildDiscoveredDevices,
  createPoller,
  refreshContracts,
  resetContracts,
} from '../src/devices/index.js';
import { normalizeConfig } from '../src/config.js';
import { CONTRACTS, CREDENTIALS, mockEkwateur } from './helpers.js';

const config = normalizeConfig(CREDENTIALS);

beforeEach(() => resetContracts());
afterEach(() => mock.restoreAll());

test('no credentials, no device and no request', async () => {
  const state = mockEkwateur();
  const devices = await buildDiscoveredDevices(createFakeGladys(), normalizeConfig());
  assert.deepEqual(devices, []);
  assert.equal(state.calls.length, 0);
});

test('one device per contract, built on the contract id', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  assert.equal(devices.length, 2);
  assert.equal(devices[0].external_id, gladys.externalIds('ekwateur-contract', 'E-100').device);
});

test('Gladys accepts the discovery payload (name, min, max, read_only, has_feedback)', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, 2);
  for (const feature of gladys.fake.discoveredDevices.flatMap((d) => d.features)) {
    for (const key of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
      assert.notEqual(feature[key], undefined, `${feature.external_id} lacks ${key}`);
    }
  }
});

test('the first read publishes the states and fires no scene event', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  await refreshContracts(gladys, config);
  const ids = gladys.externalIds('ekwateur-contract', 'E-100');
  assert.equal(gladys.fake.lastState(ids.feature('consumption')), 1200.5);
  assert.equal(gladys.fake.lastState(ids.feature('price_kwh')), 0.2276);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('a new reading and a new price each fire their trigger', async () => {
  const state = mockEkwateur();
  const gladys = createFakeGladys();
  await refreshContracts(gladys, config);
  state.contracts = [{ ...CONTRACTS[0], consumption_kwh: 1210, price_kwh: 0.25 }, CONTRACTS[1]];
  await refreshContracts(gladys, config);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((event) => event.key),
    [NEW_READING_TRIGGER, PRICE_CHANGED_TRIGGER],
  );
  assert.equal(gladys.fake.sceneEvents[1].data.previous_price_kwh, 0.2276);
});

test('an unchanged read fires nothing', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  await refreshContracts(gladys, config);
  await refreshContracts(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});

test('refreshContracts without credentials explains what to do', async () => {
  await assert.rejects(refreshContracts(createFakeGladys(), normalizeConfig()), /password/);
});

test('the poller reads the account once per refresh interval for all devices', async () => {
  const state = mockEkwateur();
  const gladys = createFakeGladys();
  const poll = createPoller();
  assert.equal(await poll(gladys, config), true);
  assert.equal(await poll(gladys, config), false, 'not due yet');
  assert.equal(state.calls.length, 2, 'login + contracts, once');
});

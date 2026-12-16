// -----------------------------------------------------------------------------
// Dashboard widget: the contracts of the ekWateur account, with the live
// consumption of each (device-bound tiles) and a refresh button.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { DEVICE_TYPE, FEATURE, getLastContracts, refreshContracts } from './devices/index.js';

const logger = createLogger({ name: 'widgets' });

export const ENERGY_SUMMARY_WIDGET = 'energy_summary';
const ACTIONS = { REFRESH: 'refresh' };

const ENERGY_LABELS = {
  electricity: { en: 'Electricity', fr: 'Électricité', de: 'Strom', es: 'Electricidad' },
  gas: { en: 'Gas', fr: 'Gaz', de: 'Gas', es: 'Gas' },
  other: { en: 'Energy', fr: 'Énergie', de: 'Energie', es: 'Energía' },
};

const ACCOUNT_LABEL = {
  en: 'ekWateur account',
  fr: 'Compte ekWateur',
  de: 'ekWateur-Konto',
  es: 'Cuenta ekWateur',
};
const NO_CONTRACT = {
  en: 'No contract yet',
  fr: 'Aucun contrat pour le moment',
  de: 'Noch kein Vertrag',
  es: 'Aún sin contrato',
};
const NOT_CONFIGURED = {
  en: 'Not configured',
  fr: 'Non configuré',
  de: 'Nicht konfiguriert',
  es: 'No configurado',
};

const formatPrice = (value) => (value === null ? '–' : `${value.toFixed(4)} €/kWh`);

export const WIDGETS = {
  [ENERGY_SUMMARY_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${ENERGY_SUMMARY_WIDGET}`);
      const contracts = getLastContracts();
      const components = [];
      // A widget holds ONE status list: the account state or the prices.
      const items = [];
      if (!hasCredentials(config) || contracts.length === 0) {
        items.push({
          label: ACCOUNT_LABEL,
          icon: 'user',
          value: hasCredentials(config) ? NO_CONTRACT : NOT_CONFIGURED,
          color: WIDGET_COLORS.WARNING,
        });
      }
      for (const contract of contracts) {
        const ids = gladys.externalIds(DEVICE_TYPE, contract.id);
        components.push({
          type: 'value',
          label: ENERGY_LABELS[contract.energy],
          icon: contract.energy === 'gas' ? 'flame' : 'zap',
          device_feature: ids.feature(FEATURE.CONSUMPTION),
        });
        items.push({
          label: ENERGY_LABELS[contract.energy],
          icon: 'euro',
          value: formatPrice(contract.price_kwh),
          color: WIDGET_COLORS.NEUTRAL,
        });
      }
      if (items.length > 0) {
        components.push({ type: 'status', items });
      }
      components.push({
        type: 'button',
        label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      });
      return { ttl_seconds: 600, components };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${ENERGY_SUMMARY_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const contracts = await refreshContracts(gladys, config);
        return {
          en: `${contracts.length} contract(s) updated.`,
          fr: `${contracts.length} contrat(s) mis à jour.`,
          de: `${contracts.length} Vertrag/Verträge aktualisiert.`,
          es: `${contracts.length} contrato(s) actualizado(s).`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now instead of waiting for the TTL. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}

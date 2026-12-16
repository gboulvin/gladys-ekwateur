// -----------------------------------------------------------------------------
// Entry point of the ekWateur integration: SDK wiring only. The logic lives in
// src/. Handlers are registered BEFORE connect().
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig, hasCredentials } from './src/config.js';
import { buildDiscoveredDevices, createPoller, refreshContracts } from './src/devices/index.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

// Discovery: read the account, one device per contract.
gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
});

// Gladys polls the devices once a minute; the poller reads the account at the
// interval the user chose, once for all the contracts.
const pollAccount = createPoller();
gladys.onPoll(async () => {
  if (!(await pollAccount(gladys, config))) {
    logger.debug('onPoll skipped (not due)');
  }
});

// Manifest action: the "Test the connection" button of the Configuration screen.
gladys.onAction('test_connection', async () => {
  logger.info('Action test_connection');
  const contracts = await refreshContracts(gladys, config);
  return {
    en: `ekWateur OK: ${contracts.length} contract(s) found.`,
    fr: `ekWateur OK : ${contracts.length} contrat(s) trouvé(s).`,
    de: `ekWateur OK: ${contracts.length} Vertrag/Verträge gefunden.`,
    es: `ekWateur OK: ${contracts.length} contrato(s) encontrado(s).`,
  };
});

// Scene actions (triggers are fired by src/devices/index.js).
for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

// Dashboard widgets.
for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  if (typeof widget.action === 'function') {
    gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
      widget.action(gladys, { actionKey, params, settings, config }),
    );
  }
}

// Read the account and publish the devices. A failure is the account's
// problem (wrong password, supplier down): report it, do not crash.
async function syncAccount() {
  if (!hasCredentials(config)) {
    await gladys.setConnectionStatus(false, {
      en: 'Set your ekWateur e-mail and password.',
      fr: 'Renseignez votre e-mail et votre mot de passe ekWateur.',
      de: 'Geben Sie Ihre ekWateur-E-Mail und Ihr Passwort ein.',
      es: 'Introduzca su correo y su contraseña de ekWateur.',
    });
    return;
  }
  try {
    await gladys.publishDiscoveredDevices(await buildDiscoveredDevices(gladys, config));
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('ekWateur account read failed', err.message);
    await gladys
      .setConnectionStatus(false, {
        en: 'ekWateur is unreachable or refused the credentials.',
        fr: 'ekWateur est injoignable ou a refusé les identifiants.',
        de: 'ekWateur ist nicht erreichbar oder hat die Zugangsdaten abgelehnt.',
        es: 'ekWateur no responde o rechazó las credenciales.',
      })
      .catch(() => {});
  }
  refreshWidgets(gladys);
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  await syncAccount();
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    await syncAccount();
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the ekWateur integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});

// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js. Never fire a scene event as a consequence of a received action.
// (`refresh_data` publishes states, which is fine: states are not events.)
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshContracts } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the ekWateur account right now and expose the result to the scene.
  async refresh_data(gladys, { config }) {
    logger.info('Scene action refresh_data');
    const contracts = await refreshContracts(gladys, config);
    const electricity = contracts.find((contract) => contract.energy === 'electricity');
    return {
      contracts: contracts.length,
      electricity_price_kwh: electricity?.price_kwh ?? null,
    };
  },
};

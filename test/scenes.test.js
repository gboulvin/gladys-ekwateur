import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { resetContracts, SCENE_TRIGGER_KEYS } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { CREDENTIALS, mockEkwateur } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig(CREDENTIALS);

beforeEach(() => resetContracts());
afterEach(() => mock.restoreAll());

test('refresh_data reads the account and returns only the declared outputs', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_data(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { contracts: 2, electricity_price_kwh: 0.2276 });
  const declared = manifest.scene_actions
    .find((action) => action.key === 'refresh_data')
    .outputs.map((output) => output.key);
  assert.deepEqual(Object.keys(outputs).sort(), declared.sort());
});

test('refresh_data fails (this action only) when the credentials are refused', async () => {
  mockEkwateur({ contracts: [], calls: [], status: 401 });
  await assert.rejects(
    SCENE_ACTIONS.refresh_data(createFakeGladys(), { fields: {}, config }),
    /refused/,
  );
});

test('the triggers fire variables declared in the manifest', async () => {
  const state = mockEkwateur();
  const gladys = createFakeGladys();
  const { refreshContracts } = await import('../src/devices/index.js');
  await refreshContracts(gladys, config);
  state.contracts = state.contracts.map((c) => ({ ...c, consumption_kwh: 5000, price_kwh: 0.5 }));
  await refreshContracts(gladys, config);
  assert.ok(gladys.fake.sceneEvents.length > 0);
  for (const event of gladys.fake.sceneEvents) {
    assert.ok(SCENE_TRIGGER_KEYS.includes(event.key));
    const declared = manifest.scene_triggers
      .find((trigger) => trigger.key === event.key)
      .variables.map((variable) => variable.key);
    for (const key of Object.keys(event.data).filter((k) => k !== 'device')) {
      assert.ok(declared.includes(key), `${event.key}: "${key}" is not a declared variable`);
    }
  }
});

import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, resetContracts } from '../src/devices/index.js';
import { ENERGY_SUMMARY_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { CREDENTIALS, mockEkwateur } from './helpers.js';

const widget = WIDGETS[ENERGY_SUMMARY_WIDGET];
const config = normalizeConfig(CREDENTIALS);
const getContent = (gladys, cfg = config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config: cfg });

beforeEach(() => resetContracts());
afterEach(() => mock.restoreAll());

test('the content is valid, configured or not', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  assert.deepEqual(validateWidgetContent(await getContent(gladys, normalizeConfig())), []);
  await buildDiscoveredDevices(gladys, config);
  assert.deepEqual(validateWidgetContent(await getContent(gladys)), []);
});

test('the live tiles reference published features', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  const devices = await buildDiscoveredDevices(gladys, config);
  const featureIds = new Set(devices.flatMap((d) => d.features.map((f) => f.external_id)));
  const tiles = (await getContent(gladys)).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature));
  }
});

test('the refresh button reads the account and answers a toast', async () => {
  mockEkwateur();
  const gladys = createFakeGladys();
  const button = (await getContent(gladys)).components.find((c) => c.type === 'button');
  const message = await widget.action(gladys, { actionKey: button.action.key, params: {}, config });
  assert.match(message.en, /2 contract/);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }), /Unknown/);
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.equal(gladys.fake.widgetRefreshes.length, Object.keys(WIDGETS).length);
});

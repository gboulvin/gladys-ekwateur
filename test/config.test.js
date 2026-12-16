import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, hasCredentials, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig trims the e-mail and the API address, and coerces numbers', () => {
  const config = normalizeConfig({
    email: ' me@example.com ',
    api_url: 'https://example.test/api///',
    poll_frequency: '7200',
  });
  assert.equal(config.email, 'me@example.com');
  assert.equal(config.api_url, 'https://example.test/api');
  assert.equal(config.poll_frequency, 7200);
});

test('an empty API address falls back to the default', () => {
  assert.equal(normalizeConfig({ api_url: '  ' }).api_url, DEFAULT_CONFIG.api_url);
});

test('hasCredentials needs both the e-mail and the password', () => {
  assert.equal(hasCredentials(normalizeConfig()), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c' })), false);
  assert.equal(hasCredentials(normalizeConfig({ email: 'a@b.c', password: 'x' })), true);
});

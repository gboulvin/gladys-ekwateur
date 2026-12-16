// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema`. This module only provides defaults and normalizes the
// received object, so the rest of the code never deals with `undefined`.
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  api_url: 'https://api.ekwateur.fr',
  email: '',
  password: '',
  // Seconds between two reads of the ekWateur account. Gladys polls at most
  // once a minute: slower intervals are applied by skipping polls (see
  // createPoller in src/devices/index.js). Readings change once a day at best,
  // so the default is gentle on the supplier's servers.
  poll_frequency: 21600,
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const apiUrl = String(raw.api_url ?? DEFAULT_CONFIG.api_url)
    .trim()
    .replace(/\/+$/, '');
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    api_url: apiUrl || DEFAULT_CONFIG.api_url,
    email: String(raw.email ?? DEFAULT_CONFIG.email).trim(),
    password: String(raw.password ?? DEFAULT_CONFIG.password),
    // Config may arrive as strings from a form.
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}

/** True when the credentials needed to reach the ekWateur account are set. */
export function hasCredentials(config) {
  return config.email !== '' && config.password !== '';
}

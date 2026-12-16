// -----------------------------------------------------------------------------
// ekWateur cloud client: logs in with the customer's account and reads the
// contracts (electricity, gas...) with their consumption and prices.
//
// ekWateur publishes no documented public API for customers: the endpoints
// below (`/auth/login`, `/contracts`) are the integration's assumption of the
// customer space API. They are isolated in this file, and the base URL is a
// config field, so a change on the supplier side touches nothing else.
// `parseContracts` accepts the usual spellings of each field for the same
// reason. Never log the password nor the token.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'ekwateur' });

const TIMEOUT_MS = 15_000;

export const ENERGIES = { ELECTRICITY: 'electricity', GAS: 'gas', OTHER: 'other' };

async function request(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (response.status === 401 || response.status === 403) {
    throw new Error('ekWateur refused the credentials (check the e-mail and the password).');
  }
  if (!response.ok) {
    throw new Error(`ekWateur HTTP ${response.status}`);
  }
  return response.json();
}

const firstDefined = (source, keys) => {
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) {
      return source[key];
    }
  }
  return undefined;
};

const toNumber = (value) => {
  const number = Number(value);
  return value === undefined || value === null || value === '' || !Number.isFinite(number)
    ? null
    : number;
};

function energyOf(raw) {
  const text = String(firstDefined(raw, ['energy', 'energy_type', 'type']) ?? '').toLowerCase();
  if (/elec|élec/.test(text)) return ENERGIES.ELECTRICITY;
  if (/gas|gaz/.test(text)) return ENERGIES.GAS;
  return ENERGIES.OTHER;
}

/**
 * Normalize the contracts payload (an array, or an object holding one).
 * Contracts without a platform id are dropped: no stable external id.
 * @returns {Array<{ id: string, energy: string, consumption_kwh: number|null,
 *   price_kwh: number|null, subscription: number|null, last_reading: string|null }>}
 */
export function parseContracts(body) {
  const list = Array.isArray(body) ? body : (body?.contracts ?? body?.data ?? []);
  return list
    .map((raw) => {
      const id = firstDefined(raw, ['id', 'contract_id', 'contractId', 'reference']);
      return {
        id: id === undefined ? '' : String(id),
        energy: energyOf(raw),
        consumption_kwh: toNumber(firstDefined(raw, ['consumption_kwh', 'consumption', 'index'])),
        price_kwh: toNumber(firstDefined(raw, ['price_kwh', 'price', 'unit_price'])),
        subscription: toNumber(firstDefined(raw, ['subscription', 'monthly_subscription'])),
        last_reading:
          firstDefined(raw, ['last_reading', 'last_reading_at', 'reading_date']) ?? null,
      };
    })
    .filter((contract) => contract.id !== '');
}

/**
 * Log in and read the contracts of the account.
 * @param {{ api_url: string, email: string, password: string }} config
 */
export async function fetchContracts({ api_url: apiUrl, email, password }) {
  logger.debug(`ekWateur request -> ${apiUrl}`);
  const login = await request(`${apiUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const token = firstDefined(login, ['token', 'access_token']);
  if (!token) {
    throw new Error('ekWateur login answered without a token.');
  }
  const body = await request(`${apiUrl}/contracts`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });
  return parseContracts(body);
}

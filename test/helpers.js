// Shared by the tests: a fake ekWateur API behind the global fetch (tests
// never touch the network).
import { mock } from 'node:test';

export const CONTRACTS = [
  {
    id: 'E-100',
    energy: 'electricity',
    consumption_kwh: 1200.5,
    price_kwh: 0.2276,
    subscription: 14.5,
  },
  { id: 'G-200', energy: 'gas', consumption_kwh: 800, price_kwh: 0.1, subscription: 9 },
];

/** Replace fetch; `state.contracts` is what /contracts answers, `state.calls` the URLs hit. */
export function mockEkwateur(state = { contracts: CONTRACTS, calls: [], status: 200 }) {
  mock.method(globalThis, 'fetch', async (url) => {
    state.calls.push(String(url));
    if (state.status !== 200) {
      return new Response('{}', { status: state.status });
    }
    const body = String(url).endsWith('/auth/login') ? { token: 'secret-token' } : state.contracts;
    return Response.json(body);
  });
  return state;
}

export const CREDENTIALS = { email: 'me@example.com', password: 'pw' };

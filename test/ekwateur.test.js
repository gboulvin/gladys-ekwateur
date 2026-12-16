import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { fetchContracts, parseContracts } from '../src/ekwateur.js';
import { normalizeConfig } from '../src/config.js';
import { CONTRACTS, CREDENTIALS, mockEkwateur } from './helpers.js';
import { mock } from 'node:test';

afterEach(() => mock.restoreAll());

test('parseContracts accepts a bare list or a wrapped one, and other spellings', () => {
  assert.equal(parseContracts(CONTRACTS).length, 2);
  const [contract] = parseContracts({
    contracts: [{ contract_id: 7, energy_type: 'Gaz', consumption: '12.5', unit_price: 0.1 }],
  });
  assert.deepEqual(
    { id: contract.id, energy: contract.energy, kwh: contract.consumption_kwh },
    { id: '7', energy: 'gas', kwh: 12.5 },
  );
  assert.equal(contract.subscription, null);
});

test('parseContracts drops a contract without a platform id', () => {
  assert.deepEqual(parseContracts([{ energy: 'gas' }]), []);
});

test('fetchContracts logs in, then reads the contracts with the token', async () => {
  const state = mockEkwateur();
  const contracts = await fetchContracts(normalizeConfig(CREDENTIALS));
  assert.equal(contracts.length, 2);
  assert.deepEqual(state.calls, [
    'https://api.ekwateur.fr/auth/login',
    'https://api.ekwateur.fr/contracts',
  ]);
  assert.equal(fetch.mock.calls[1].arguments[1].headers.Authorization, 'Bearer secret-token');
});

test('fetchContracts explains a refused login without leaking the password', async () => {
  mockEkwateur({ contracts: [], calls: [], status: 401 });
  await assert.rejects(fetchContracts(normalizeConfig(CREDENTIALS)), (err) => {
    assert.match(err.message, /refused the credentials/);
    assert.ok(!err.message.includes('pw'));
    return true;
  });
});

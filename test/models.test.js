const assert = require('node:assert/strict');
const { afterEach, test } = require('node:test');
const db = require('../src/config/db');
const authModel = require('../src/models/authModel');
const userModel = require('../src/models/userModel');

const originalQuery = db.query;

afterEach(() => {
  db.query = originalQuery;
});

test('createUser inserts a user with the correct SQL parameters', async () => {
  const expectedUser = { id: 1, name: 'Jamie', email: 'jamie@example.com' };
  let query;
  let values;
  db.query = async (sql, params) => {
    query = sql;
    values = params;
    return { rows: [expectedUser] };
  };

  const user = await userModel.createUser('Jamie', 'jamie@example.com', 'hashed-password');

  assert.match(query, /VALUES\s+\(\$1, \$2, \$3, NULL, NOW\(\)\)/);
  assert.deepEqual(values, ['Jamie', 'jamie@example.com', 'hashed-password']);
  assert.equal(user, expectedUser);
});

test('updateLastSeen runs its query through the database module', async () => {
  let query;
  let values;
  db.query = async (sql, params) => {
    query = sql;
    values = params;
    return { rows: [] };
  };

  await authModel.updateLastSeen(42);

  assert.match(query, /UPDATE users/);
  assert.deepEqual(values, [42]);
});

test('revokeRefreshToken runs its query through the database module', async () => {
  const revokedToken = { id: 7 };
  let query;
  let values;
  db.query = async (sql, params) => {
    query = sql;
    values = params;
    return { rows: [revokedToken] };
  };

  const result = await authModel.revokeRefreshToken('token-hash');

  assert.match(query, /UPDATE refresh_tokens/);
  assert.deepEqual(values, ['token-hash']);
  assert.equal(result, revokedToken);
});

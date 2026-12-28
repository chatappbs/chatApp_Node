const assert = require('node:assert/strict');
const { test } = require('node:test');
const app = require('../src/app');

test('CORS preflight allows the configured frontend origin', async (t) => {
  const server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });

  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const address = server.address();
  const url = `http://127.0.0.1:${address.port}/auth/login`;
  const response = await fetch(url, {
    method: 'OPTIONS',
    headers: {
      Origin: 'http://localhost:5000',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization,content-type',
    },
  });

  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5000');
  assert.match(response.headers.get('access-control-allow-headers'), /authorization/i);
});

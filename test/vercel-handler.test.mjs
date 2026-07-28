import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('adapts Vercel form bodies before routing to Hono', async () => {
  const server = await readFile(new URL('../src/server.tsx', import.meta.url), 'utf8');

  assert.doesNotMatch(server, /@hono\/node-server\/vercel/);
  assert.match(server, /application\/x-www-form-urlencoded/);
  assert.match(server, /new URLSearchParams/);
});

test('preserves HTTP for the trusted local development adapter without weakening production URLs', async () => {
  const { requestOrigin } = await import('../src/request-origin.ts');

  assert.equal(requestOrigin({ headers: { host: 'localhost:3000' }, localProtocol: 'http' }), 'http://localhost:3000');
  assert.equal(requestOrigin({ headers: { host: 'products.formidable.builders' } }), 'https://products.formidable.builders');
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('adapts Vercel form bodies before routing to Hono', async () => {
  const server = await readFile(new URL('../src/server.tsx', import.meta.url), 'utf8');

  assert.doesNotMatch(server, /@hono\/node-server\/vercel/);
  assert.match(server, /application\/x-www-form-urlencoded/);
  assert.match(server, /new URLSearchParams/);
});

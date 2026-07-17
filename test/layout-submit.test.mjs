import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('forms retain the browser submit lifecycle', async () => {
  const layout = await readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8');

  assert.doesNotMatch(layout, /document\.addEventListener\('submit'/);
  assert.doesNotMatch(layout, /btn\.classList\.add\('loading'\)/);
});

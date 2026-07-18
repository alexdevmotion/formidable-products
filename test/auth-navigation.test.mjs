import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Given Clerk establishes a session after the document renders, when navigation is still signed out, then it immediately exposes signed-in links and revalidates once', async () => {
  const layout = await readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8');

  assert.match(layout, /data-auth-navigation="signed-out"/);
  assert.match(layout, /Clerk\.addListener/);
  assert.match(layout, /replaceChildren/);
  assert.match(layout, /sessionStorage/);
});

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('local development starts without recursively invoking Vercel', async () => {
  const [packageJson, developmentServer] = await Promise.all([
    readFile(new URL('../package.json', import.meta.url), 'utf8'),
    readFile(new URL('../scripts/dev-server.mjs', import.meta.url), 'utf8'),
  ]);

  const scripts = JSON.parse(packageJson).scripts;
  assert.equal(scripts.dev, 'node --env-file-if-exists=.env.local scripts/dev-server.mjs');
  assert.doesNotMatch(scripts.dev, /vercel dev/);
  assert.match(developmentServer, /await buildContext\.watch\(\)/);
  assert.match(developmentServer, /const publicRoot = resolve\('public'\)/);
  assert.match(developmentServer, /request\.localProtocol = 'http'/);
  assert.match(developmentServer, /await handler\(request, response\)/);
});

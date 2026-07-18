import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const workflow = readFileSync(
  new URL('../.github/workflows/deploy-production.yml', import.meta.url),
  'utf8',
);

test('production deployment uploads the generated server function instead of an incomplete prebuilt artifact', () => {
  assert.doesNotMatch(workflow, /vercel deploy --prebuilt/);
  assert.match(workflow, /pnpm build && test -s api\/index\.js/);
  assert.match(workflow, /vercel deploy --prod --force --yes/);
});

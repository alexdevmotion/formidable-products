import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Given the shared navigation, when a visitor chooses light theme, then the choice is accessible, persistent, and applied before paint', async () => {
  const [layout, styles, components] = await Promise.all([
    readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../public/styles.css', import.meta.url), 'utf8'),
    readFile(new URL('../public/components.css', import.meta.url), 'utf8'),
  ]);

  assert.match(layout, /data-theme-toggle/);
  assert.match(layout, /aria-pressed="false"/);
  assert.match(layout, /localStorage\.getItem/);
  assert.match(layout, /localStorage\.setItem/);
  assert.ok(
    layout.indexOf('<script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}') <
      layout.indexOf('<link rel="stylesheet" href="/styles.css" />'),
  );
  assert.match(styles, /:root\[data-theme='light'\]/);
  assert.match(components, /\.theme-toggle\[aria-pressed='true'\]/);
});

test('Given the sign-in page, when light theme is active, then Clerk uses its light appearance', async () => {
  const auth = await readFile(new URL('../src/pages/auth.tsx', import.meta.url), 'utf8');

  assert.match(auth, /document\.documentElement\.dataset\.theme !== 'light'/);
  assert.doesNotMatch(auth, /prefers-color-scheme/);
});

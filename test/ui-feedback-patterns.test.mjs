import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Given a completed action, when the next page renders, then feedback is delivered through the toast region', async () => {
  const layout = await readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8');

  assert.match(layout, /aria-live="polite"/);
  assert.match(layout, /data-toast-region/);
});

test('Given the project board, when someone refines results, then filters are always visible in a filter bar', async () => {
  const board = await readFile(new URL('../src/pages/board.tsx', import.meta.url), 'utf8');

  assert.match(board, /class="filterbar" data-filterbar/);
  assert.match(board, /data-select/);
  assert.doesNotMatch(board, /<dialog/);
});

test('Given a saved profile, when the profile form renders, then no inline saved alert shifts the form', async () => {
  const people = await readFile(new URL('../src/pages/people.tsx', import.meta.url), 'utf8');

  assert.doesNotMatch(people, /props\.saved/);
  assert.doesNotMatch(people, /Profile saved\./);
});

test('Given the app shell, when it renders, then the Formidable Builders identity is used for its favicon and theme-aware wordmark', async () => {
  const [layout, components, favicon, lightLogo, darkLogo] = await Promise.all([
    readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../public/components.css', import.meta.url), 'utf8'),
    readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8'),
    readFile(new URL('../public/formidable-builders-logo-light.svg', import.meta.url), 'utf8'),
    readFile(new URL('../public/formidable-builders-logo-dark.svg', import.meta.url), 'utf8'),
  ]);

  assert.match(layout, /href="\/favicon\.svg"/);
  assert.match(layout, /aria-label="Formidable Products"/);
  assert.match(layout, /src="\/formidable-builders-logo-light\.svg"/);
  assert.match(layout, /src="\/formidable-builders-logo-dark\.svg"/);
  assert.match(layout, /<span class="brand-name">Formidable<\/span>/);
  assert.match(layout, /<span class="brand-label">[\s\S]*Products/);
  assert.match(components, /:root\[data-theme='light'\] \.brand-mark-light \{ display: block; \}/);
  assert.match(components, /:root\[data-theme='light'\] \.brand-mark-dark \{ display: none; \}/);
  assert.match(favicon, /viewBox="0 0 180 180"/);
  assert.match(lightLogo, /viewBox="0 0 180 130"/);
  assert.match(darkLogo, /viewBox="0 0 180 130"/);
});

test('Given the app shell, when a link preview is generated, then it uses the branded social image and value proposition', async () => {
  const layout = await readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8');

  assert.match(layout, /property="og:image"/);
  assert.match(layout, /content=\{OG_IMAGE_URL\}/);
  assert.match(layout, /property="og:description" content=\{SITE_DESCRIPTION\}/);
});

test('Given the landing page, when it renders, then the branded launch visual supports the primary route', async () => {
  const people = await readFile(new URL('../src/pages/people.tsx', import.meta.url), 'utf8');

  assert.match(people, /class="landing-visual"/);
  assert.match(people, /class="heritage-map"/);
  assert.match(people, /class="map-route-complete"/);
  assert.doesNotMatch(people, /cross-stitch/);
});

test('Given a narrow landing page, when the visual exceeds the viewport, then the document remains scrollable', async () => {
  const pagesCss = await readFile(new URL('../public/pages.css', import.meta.url), 'utf8');

  assert.match(pagesCss, /@media \(max-width: 44rem\)[\s\S]*body:has\(\.landing\) \{ display: block; \}/);
  assert.match(pagesCss, /body:has\(\.landing\) \.main \{ display: block; min-height: auto; \}/);
});

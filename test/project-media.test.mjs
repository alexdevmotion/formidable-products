import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Given a project URL, when an owner posts a project, then its site preview is fetched and can be replaced with an upload', async () => {
  const [routes, projectPage, layout, sitePreview] = await Promise.all([
    readFile(new URL('../src/routes.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/project.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/site-preview.ts', import.meta.url), 'utf8'),
  ]);

  assert.match(routes, /app\.get\('\/site-preview'/);
  assert.match(routes, /withSiteMedia/);
  assert.match(projectPage, /data-project-media/);
  assert.match(projectPage, /type="file" accept="image\/\*"/);
  assert.match(projectPage, /name="image_url"/);
  assert.doesNotMatch(projectPage, /data-project-image-preview onerror/);
  assert.doesNotMatch(projectPage, /data-project-favicon-preview onerror/);
  assert.match(layout, /siteInput\.addEventListener\('input', scheduleSitePreview\)/);
  assert.match(layout, /setTimeout\(\(\) => useSitePreview\(false\), 450\)/);
  assert.match(layout, /request !== previewRequest \|\| url !== siteInput\.value\.trim\(\)/);
  assert.match(sitePreview, /og:image/);
  assert.match(sitePreview, /MAX_PREVIEW_BYTES = 2_000_000/);
  assert.doesNotMatch(sitePreview, /User-Agent/);
});

test('Given a project with site media, when it appears on the board, then its image and favicon are visible on the card', async () => {
  const [board, projectPage, pagesCss] = await Promise.all([
    readFile(new URL('../src/pages/board.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/project.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../public/pages.css', import.meta.url), 'utf8'),
  ]);

  assert.match(board, /ProjectMedia/);
  assert.match(projectPage, /function ProjectMedia/);
  assert.match(pagesCss, /\.project-media/);
  assert.match(pagesCss, /\.project-favicon/);
});

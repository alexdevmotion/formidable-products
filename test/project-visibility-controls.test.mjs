import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('Given a project owner opens the project controls side sheet, when they need to remove it from the board, then they can hide or permanently delete it', async () => {
  const [schema, db, routes, projectPage] = await Promise.all([
    read('schema.sql'),
    read('src/db.ts'),
    read('src/routes.tsx'),
    read('src/pages/project.tsx'),
  ]);

  assert.match(schema, /ALTER TABLE projects ADD COLUMN IF NOT EXISTS hidden INTEGER NOT NULL DEFAULT 0/);
  assert.match(db, /hidden: number;/);
  assert.match(db, /p\.hidden = 0/);
  assert.match(routes, /COUNT\(\*\)::int AS n FROM projects WHERE hidden = 0/);
  assert.match(routes, /SELECT missing_roles FROM projects WHERE hidden = 0/);
  assert.match(routes, /project\.hidden && c\.get\('member'\)\?\.email !== project\.owner_email/);
  assert.match(routes, /app\.post\('\/projects\/:id\/hide'/);
  assert.match(routes, /app\.post\('\/projects\/:id\/delete'/);
  assert.match(routes, /WITH deleted_interests AS \(\s*DELETE FROM interests WHERE project_id = \$1/);
  assert.match(routes, /if \(!project \|\| project\.hidden \|\| project\.owner_email === member\.email\)/);
  assert.match(projectPage, /action=\{`\/projects\/\$\{p\.id\}\/hide`\}/);
  assert.match(projectPage, /action=\{`\/projects\/\$\{p\.id\}\/delete`\}/);
  assert.match(projectPage, /Hide from board/);
  assert.match(projectPage, /Delete project/);
  assert.match(projectPage, /onsubmit="return confirm\('Delete this project permanently\?'\)"/);
});

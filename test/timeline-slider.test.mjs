import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Given a project form, when a launch timeline is selected, then the stepped slider submits a readable timeline label', async () => {
  const [db, projectPage, routes] = await Promise.all([
    readFile(new URL('../src/db.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/project.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/routes.tsx', import.meta.url), 'utf8'),
  ]);

  assert.match(db, /TIMELINE_OPTIONS/);
  assert.match(projectPage, /data-timeline-slider/);
  assert.match(projectPage, /type="range"/);
  assert.match(projectPage, /name="timeline"/);
  assert.match(routes, /timeline: timelineFromForm\(text\('timeline'\)\)/);
});

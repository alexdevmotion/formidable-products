import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Given a project form, when tags are entered for stack or missing roles, then a shadcn-style chip control owns the comma-separated field', async () => {
  const [projectPage, layout, components] = await Promise.all([
    readFile(new URL('../src/pages/project.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../public/components.css', import.meta.url), 'utf8'),
  ]);

  assert.match(projectPage, /<ChipInput[^>]*name="stack"/);
  assert.match(projectPage, /<ChipInput[^>]*name="missing_roles"/);
  assert.match(layout, /data-chip-input/);
  assert.match(components, /\.chip-input/);
  assert.match(components, /\.chip-remove/);
});

test('Given the profile form, when skills are entered, then the same chip control owns the comma-separated field', async () => {
  const peoplePage = await readFile(new URL('../src/pages/people.tsx', import.meta.url), 'utf8');

  assert.match(peoplePage, /<ChipInput[^>]*name="skills"/);
  assert.doesNotMatch(peoplePage, /comma-separated/);
});

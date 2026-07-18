import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Given a project form, when compensation is selected, then it uses an accessible multi-select toggle group without changing the submitted checkbox values', async () => {
  const [projectPage, components] = await Promise.all([
    readFile(new URL('../src/pages/project.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../public/components.css', import.meta.url), 'utf8'),
  ]);

  assert.match(projectPage, /data-compensation-picker/);
  assert.match(projectPage, /name="compensation"/);
  assert.match(projectPage, /type="checkbox"/);
  assert.match(projectPage, /class="compensation-toggle"/);
  assert.match(components, /\.compensation-picker/);
  assert.match(components, /\.compensation-toggle:has\(input:checked\)/);
});

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('Given a member without an uploaded photo, when their avatar renders, then Gravatar is asked to 404 so the initials tile shows through', async () => {
  const [avatar, layout, componentsCss] = await Promise.all([
    read('src/avatar.ts'),
    read('src/pages/layout.tsx'),
    read('public/components.css'),
  ]);

  assert.match(avatar, /createHash\('sha256'\)\.update\(email\.trim\(\)\.toLowerCase\(\)\)/);
  assert.match(avatar, /d=404/);
  assert.match(layout, /export function Avatar/);
  assert.match(layout, /onerror="this\.hidden = true"/);
  assert.match(layout, /class="avatar-initials"/);
  assert.match(componentsCss, /\.avatar-img\[hidden\] \{ display: none; \}/);
});

test('Given an email, when its Gravatar URL is built, then it matches the hash Gravatar itself expects', async () => {
  const { gravatarUrl, avatarInitials } = await import('../src/avatar.ts');

  const expected = createHash('sha256').update('upb.alexander@gmail.com').digest('hex');
  assert.match(gravatarUrl('  UPB.Alexander@Gmail.com  '), new RegExp(`/avatar/${expected}\\?s=256&d=404$`));

  assert.equal(avatarInitials({ name: 'Alex Constantin', email: 'a@b.co' }), 'AC');
  assert.equal(avatarInitials({ name: '', email: 'ada.lovelace@b.co' }), 'AL');
  assert.equal(avatarInitials({ name: 'Prince', email: 'p@b.co' }), 'PR');
});

test('Given a submitted avatar, when the profile is saved, then only small raster data URLs are stored and anything unrecognised is ignored', async () => {
  const { avatarFromForm, MAX_AVATAR_CHARS } = await import('../src/avatar.ts');
  const jpeg = 'data:image/jpeg;base64,AAAA';

  assert.equal(avatarFromForm(jpeg, ''), jpeg, 'a cropped JPEG is stored');
  assert.equal(avatarFromForm('', jpeg), '', 'clearing falls back to Gravatar');
  assert.equal(avatarFromForm('data:image/svg+xml;base64,AAAA', jpeg), jpeg, 'SVG is refused');
  assert.equal(avatarFromForm('https://evil.example/x.png', jpeg), jpeg, 'remote URLs are refused');
  assert.equal(avatarFromForm(`data:image/jpeg;base64,${'A'.repeat(MAX_AVATAR_CHARS)}`, jpeg), jpeg, 'oversized is refused');
});

test('Given a chosen photo, when it is cropped in the profile form, then the crop is committed to the hidden field before submit', async () => {
  const [layout, people, routes, pagesCss] = await Promise.all([
    read('src/pages/layout.tsx'),
    read('src/pages/people.tsx'),
    read('src/routes.tsx'),
    read('public/pages.css'),
  ]);

  assert.match(people, /data-avatar-picker/);
  assert.match(people, /name="avatar_url" type="hidden"/);
  assert.match(people, /accept="image\/\*"/);
  assert.match(layout, /data-avatar-picker\]'\)\.forEach/);
  assert.match(layout, /toDataURL\('image\/jpeg', 0\.85\)/);
  assert.match(layout, /imageOrientation: 'from-image'/, 'EXIF-rotated phone photos crop upright');
  assert.match(layout, /closest\('form'\)\?\.addEventListener\('submit', commit\)/);
  assert.match(routes, /avatarFromForm\(text\('avatar_url'\), member\.avatar_url\)/);
  assert.match(pagesCss, /\.avatar-canvas\[data-dragging\] \{ cursor: grabbing; \}/);
  assert.match(pagesCss, /touch-action: none/, 'dragging the crop must not scroll the page');
});

test('Given the members table, when the schema is applied, then avatar_url exists and is backfilled for existing rows', async () => {
  const [schema, db] = await Promise.all([read('schema.sql'), read('src/db.ts')]);

  assert.match(schema, /ALTER TABLE members ADD COLUMN IF NOT EXISTS avatar_url TEXT NOT NULL DEFAULT ''/);
  assert.match(db, /avatar_url: string;/);
  assert.match(db, /m\.avatar_url AS owner_avatar_url/);
  assert.match(db, /m\.avatar_url AS member_avatar_url/);
});

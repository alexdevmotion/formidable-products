import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const relativeLuminance = (hex) => {
  const channels = hex
    .slice(1)
    .match(/../g)
    .map((value) => Number.parseInt(value, 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));

  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrastRatio = (foreground, background) => {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);

  return (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05);
};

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

test('Given the product shell, when it renders either theme, then it uses the shared Digital Heritage tokens and typography', async () => {
  const [layout, styles, components] = await Promise.all([
    readFile(new URL('../src/pages/layout.tsx', import.meta.url), 'utf8'),
    readFile(new URL('../public/styles.css', import.meta.url), 'utf8'),
    readFile(new URL('../public/components.css', import.meta.url), 'utf8'),
  ]);

  assert.match(styles, /--background: #050510/);
  assert.match(styles, /--primary: #ffd900/);
  assert.match(styles, /--secondary: #c41e3a/);
  assert.match(styles, /--cyber: #00f0ff/);
  assert.match(styles, /:root\[data-theme='light'\][\s\S]*--background: #faf8f0/);
  assert.match(styles, /:root\[data-theme='light'\][\s\S]*--primary: #003399/);
  assert.match(styles, /GeistPixel-Circle\.woff2/);
  assert.match(styles, /GeistPixel-Square\.woff2/);
  assert.match(styles, /font-family: 'Geist';[\s\S]*Geist-Variable\.woff2[\s\S]*font-weight: 100 900/);
  assert.doesNotMatch(layout, /geist-sans\/style\.css/);
  assert.match(components, /\.topbar::after[\s\S]*linear-gradient\(/);
  assert.match(layout, /content="#050510"/);
  assert.match(layout, /isLight \? '#faf8f0' : '#050510'/);
});

test('Given the dark theme, when subtle copy renders, then it meets WCAG AA contrast', async () => {
  const styles = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');
  const root = styles.match(/:root \{([\s\S]*?)\n\}/)?.[1] ?? '';
  const background = root.match(/--background: (#[0-9a-f]{6})/)?.[1];
  const subtleForeground = root.match(/--subtle-foreground: (#[0-9a-f]{6})/)?.[1];

  assert.ok(background);
  assert.ok(subtleForeground);
  assert.ok(contrastRatio(subtleForeground, background) >= 4.5);
});

test('Given the product shell, when its page backdrop renders, then it matches the Formidable Products section pattern', async () => {
  const styles = await readFile(new URL('../public/styles.css', import.meta.url), 'utf8');

  assert.match(styles, /radial-gradient\(circle at 2px 2px,[\s\S]*var\(--primary\) 10%/);
  assert.match(styles, /radial-gradient\(circle at 1px 1px,[\s\S]*var\(--border\) 20%/);
  assert.match(styles, /background-size: 20px 20px, 8px 8px/);
  assert.doesNotMatch(styles, /body::before/);
});

test('Given the sign-in page, when light theme is active, then Clerk uses its light appearance', async () => {
  const auth = await readFile(new URL('../src/pages/auth.tsx', import.meta.url), 'utf8');

  assert.match(auth, /document\.documentElement\.dataset\.theme !== 'light'/);
  assert.doesNotMatch(auth, /prefers-color-scheme/);
});

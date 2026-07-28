import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('theme CSS files are gated by the nordic-night root attribute', async () => {
  const [tokens, base, overrides] = await Promise.all([
    readFile('src/theme/tokens.css', 'utf8'),
    readFile('src/theme/base.css', 'utf8'),
    readFile('src/theme/overrides.css', 'utf8'),
  ]);

  assert.match(tokens, /html\[data-nordic-night="on"\]/);
  assert.match(base, /html\[data-nordic-night="on"\]/);
  assert.match(overrides, /html\[data-nordic-night="on"\]/);
});

test('theme tokens override FINN Warp semantic colors for dark surfaces', async () => {
  const tokens = await readFile('src/theme/tokens.css', 'utf8');

  for (const variableName of [
    '--w-s-color-background',
    '--w-s-color-background-primary-subtle',
    '--w-s-color-background-primary-subtle-hover',
    '--w-s-color-background-primary-subtle-active',
    '--w-s-color-background-selected',
    '--w-s-color-surface-elevated-100',
    '--w-s-color-surface-elevated-200',
    '--w-s-color-border',
    '--w-s-color-border-primary-subtle',
    '--w-s-color-border-primary-subtle-hover',
    '--w-s-color-border-primary-subtle-active',
    '--w-s-color-text',
    '--w-s-color-text-subtle',
    '--w-s-color-icon',
    '--w-s-color-text-link',
  ]) {
    assert.match(tokens, new RegExp(`${variableName}:`));
  }
});

test('delivery layout keeps FINN option content readable in dark mode', async () => {
  const overrides = await readFile('src/theme/overrides.css', 'utf8');

  assert.match(overrides, /#tjt-ad-delivery-layout/);
  assert.match(overrides, /#tjt-ad-delivery-layout\s+\*/);
  assert.match(overrides, /color:\s+var\(--w-s-color-text\)\s*!important/);
});

test('content scripts propagate theme variables into FINN shadow hosts', async () => {
  const [applyThemeRoot, removeThemeRoot] = await Promise.all([
    readFile('src/content/apply-theme-root.js', 'utf8'),
    readFile('src/content/remove-theme-root.js', 'utf8'),
  ]);

  assert.match(applyThemeRoot, /MutationObserver/);
  assert.match(applyThemeRoot, /podium-layout/);
  assert.match(applyThemeRoot, /finn-topbar/);
  assert.match(applyThemeRoot, /setProperty/);
  assert.match(removeThemeRoot, /removeProperty/);
});

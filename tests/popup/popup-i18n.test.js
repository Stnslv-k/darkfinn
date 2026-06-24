import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('popup html exposes localization hooks for static copy', async () => {
  const html = await readFile(new URL('../../src/popup/popup.html', import.meta.url), 'utf8');

  for (const key of ['popupEyebrow', 'popupTitle', 'popupToggleLabel', 'statusChecking']) {
    assert.match(html, new RegExp(`data-i18n="${key}"`));
  }
});

test('popup js hydrates static copy and renders localized status text', async () => {
  const js = await readFile(new URL('../../src/popup/popup.js', import.meta.url), 'utf8');

  assert.match(js, /function hydrateStaticCopy\(\) \{/);
  assert.match(js, /node\.textContent = getMessage\(node\.dataset\.i18n\);/);
  assert.match(js, /document\.title = getMessage\('popupEyebrow'\);/);
  assert.match(js, /toggle\.setAttribute\('aria-label', getMessage\('popupToggleAriaLabel'\)\);/);
  assert.match(js, /status\.textContent = getMessage\(viewState\.statusKey\);/);
});

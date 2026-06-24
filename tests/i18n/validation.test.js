import test from 'node:test';
import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { generateLocales } from '../../scripts/generate-locales.mjs';
import { generateStoreContent } from '../../scripts/generate-store-content.mjs';

test.beforeEach(async () => {
  await rm('_locales', { recursive: true, force: true });
  await rm('docs/store-locales', { recursive: true, force: true });
});

test.afterEach(async () => {
  await rm('_locales', { recursive: true, force: true });
  await rm('docs/store-locales', { recursive: true, force: true });
});

test('all configured locales expose the full extension and listing key set', async () => {
  await generateLocales();
  await generateStoreContent();
  const { validateLocales } = await import('../../scripts/validate-locales.mjs');
  const report = await validateLocales();

  assert.equal(report.missing.length, 0);
  assert.ok(report.locales.includes('ru'));
  assert.ok(report.locales.includes('no'));
});

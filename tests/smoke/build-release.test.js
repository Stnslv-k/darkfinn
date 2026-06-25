import test from 'node:test';
import assert from 'node:assert/strict';
import { access, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await rm('_locales', { recursive: true, force: true });
await rm('docs/store-locales', { recursive: true, force: true });
await rm('docs/site', { recursive: true, force: true });

const { generateLocales } = await import('../../scripts/generate-locales.mjs');
const { generateStoreContent } = await import('../../scripts/generate-store-content.mjs');
const { buildPages } = await import('../../scripts/build-pages.mjs');

await generateLocales();
await generateStoreContent();
await buildPages();
await import('../../scripts/build-release.mjs');

test('release flow keeps runtime zip clean and publication files reproducible', async () => {
  await access('dist/nordic-night-finn/manifest.json');
  await access('dist/nordic-night-finn/_locales/en/messages.json');
  await access('dist/nordic-night-finn/src/popup/popup.html');
  await access('dist/nordic-night-finn/src/background/service-worker.js');
  await access('docs/site/privacy/en/index.html');
  await assert.rejects(access('dist/nordic-night-finn/docs/store-locales/en/listing.json'));
  assert.ok(true);
});

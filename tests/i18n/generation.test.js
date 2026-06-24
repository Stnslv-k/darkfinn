import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, rm } from 'node:fs/promises';

await rm('_locales', { recursive: true, force: true });
await rm('docs/store-locales', { recursive: true, force: true });

test('locale generators create extension and store outputs for configured locales', async () => {
  await import('../../scripts/generate-locales.mjs');
  await import('../../scripts/generate-store-content.mjs');

  await access('_locales/en/messages.json');
  await access('_locales/no/messages.json');
  await access('docs/store-locales/en/listing.json');
  await access('docs/store-locales/no/listing.json');

  const englishMessages = JSON.parse(await readFile('_locales/en/messages.json', 'utf8'));
  const norwegianMessages = JSON.parse(await readFile('_locales/no/messages.json', 'utf8'));
  const englishListing = JSON.parse(await readFile('docs/store-locales/en/listing.json', 'utf8'));
  const norwegianListing = JSON.parse(await readFile('docs/store-locales/no/listing.json', 'utf8'));

  assert.equal(englishMessages.extName.message, 'Nordic Night for FINN.no');
  assert.equal(norwegianMessages.extName.message, 'Nordic Night for FINN.no');
  assert.equal(englishListing.locale, 'en');
  assert.equal(norwegianListing.locale, 'no');
  assert.match(norwegianListing.shortDescription, /FINN/);

  await rm('_locales', { recursive: true, force: true });
  await rm('docs/store-locales', { recursive: true, force: true });
});

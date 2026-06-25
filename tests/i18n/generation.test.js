import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, rm } from 'node:fs/promises';
import { generateLocales } from '../../scripts/generate-locales.mjs';
import { generateStoreContent } from '../../scripts/generate-store-content.mjs';
import { readJson } from '../../scripts/lib/read-json.mjs';

async function clearGeneratedArtifacts() {
  await rm('_locales', { recursive: true, force: true });
  await rm('docs/store-locales', { recursive: true, force: true });
}

async function restoreGeneratedArtifacts() {
  await clearGeneratedArtifacts();
  await generateLocales();
  await generateStoreContent();
}

test.beforeEach(async () => {
  await clearGeneratedArtifacts();
});

test.afterEach(async () => {
  await restoreGeneratedArtifacts();
});

test('locale generators create extension and store outputs for configured locales', async () => {
  const config = await readJson(new URL('../../content/locales/config.json', import.meta.url));

  const localeCount = await generateLocales();
  const storeCount = await generateStoreContent();

  assert.equal(localeCount, config.locales.length);
  assert.equal(storeCount, config.locales.length);

  for (const locale of config.locales) {
    await access(`_locales/${locale}/messages.json`);
    await access(`docs/store-locales/${locale}/listing.json`);
  }

  await access('_locales/en/messages.json');
  await access('_locales/no/messages.json');
  await access('docs/store-locales/en/listing.json');
  await access('docs/store-locales/no/listing.json');
  await access('_locales/pt_BR/messages.json');
  await access('docs/store-locales/pt_BR/listing.json');

  const englishMessages = JSON.parse(await readFile('_locales/en/messages.json', 'utf8'));
  const norwegianMessages = JSON.parse(await readFile('_locales/no/messages.json', 'utf8'));
  const portugueseMessages = JSON.parse(await readFile('_locales/pt_BR/messages.json', 'utf8'));
  const englishListing = JSON.parse(await readFile('docs/store-locales/en/listing.json', 'utf8'));
  const norwegianListing = JSON.parse(await readFile('docs/store-locales/no/listing.json', 'utf8'));
  const portugueseListing = JSON.parse(await readFile('docs/store-locales/pt_BR/listing.json', 'utf8'));

  assert.equal(englishMessages.extName.message, 'Nordic Night for FINN.no');
  assert.equal(
    englishMessages.extDescription.description,
    'Chrome Web Store description and manifest description.',
  );
  assert.equal(norwegianMessages.extName.message, 'Nordic Night for FINN.no');
  assert.equal(
    norwegianMessages.statusChecking.description,
    'Shown while the popup checks whether the current page is supported.',
  );
  assert.equal(portugueseMessages.actionTitle.message, 'Nordic Night for FINN.no');
  assert.equal(englishListing.locale, 'en');
  assert.equal(norwegianListing.locale, 'no');
  assert.equal(portugueseListing.locale, 'pt_BR');
  assert.match(norwegianListing.shortDescription, /FINN/);
  assert.match(portugueseListing.shortDescription, /FINN/);
});

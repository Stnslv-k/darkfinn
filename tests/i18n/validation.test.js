import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { generateLocales } from '../../scripts/generate-locales.mjs';
import { generateStoreContent } from '../../scripts/generate-store-content.mjs';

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

test('all configured locales expose the full extension and listing key set', async () => {
  await generateLocales();
  await generateStoreContent();
  const { validateLocales } = await import('../../scripts/validate-locales.mjs');
  const report = await validateLocales();

  assert.equal(report.missing.length, 0);
  assert.ok(report.locales.includes('ru'));
  assert.ok(report.locales.includes('no'));

  const englishMessages = JSON.parse(await readFile('_locales/en/messages.json', 'utf8'));
  const norwegianListing = JSON.parse(await readFile('docs/store-locales/no/listing.json', 'utf8'));

  assert.equal(englishMessages.shortDescription, undefined);
  assert.equal(englishMessages.privacySummary, undefined);
  assert.equal(englishMessages.supportSummary, undefined);
  assert.equal(norwegianListing.popupTitle, undefined);
  assert.equal(norwegianListing.statusUnsupported, undefined);
  assert.equal(norwegianListing.extDescription, undefined);
});

test('invalid listing content is rejected', async () => {
  await generateLocales();
  await generateStoreContent();

  const listingPath = 'docs/store-locales/en/listing.json';
  const listing = JSON.parse(await readFile(listingPath, 'utf8'));
  listing.shortDescription = '';
  await writeFile(listingPath, `${JSON.stringify(listing, null, 2)}\n`);

  const { validateLocales } = await import('../../scripts/validate-locales.mjs');
  const report = await validateLocales();

  assert.ok(report.missing.includes('en:listing:shortDescription'));
});

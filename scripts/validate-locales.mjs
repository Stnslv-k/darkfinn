import { fileURLToPath } from 'node:url';
import { readJson } from './lib/read-json.mjs';

const mainModulePath = fileURLToPath(import.meta.url);

function isNonEmptyString(value) {
  return typeof value === 'string' && value.length > 0;
}

function isNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}

function validateMessage(locale, key, descriptor, missing) {
  if (!descriptor || typeof descriptor !== 'object' || !isNonEmptyString(descriptor.message)) {
    missing.push(`${locale}:message:${key}`);
  }
}

function validateListing(locale, key, value, missing) {
  if (key === 'locale') {
    if (value !== locale) {
      missing.push(`${locale}:listing:${key}`);
    }

    return;
  }

  if (isNonEmptyArray(value)) {
    return;
  }

  if (isNonEmptyString(value)) {
    return;
  }

  if (value === 0 || value === false) {
    return;
  }

  if (value == null) {
    missing.push(`${locale}:listing:${key}`);
  }
}

export async function validateLocales() {
  const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
  const sourceMessages = await readJson(new URL('../content/source/extension-messages.json', import.meta.url));
  const sourceListing = await readJson(new URL('../content/source/store-listing.json', import.meta.url));
  const requiredMessageKeys = Object.keys(sourceMessages);
  const requiredListingKeys = [...Object.keys(sourceListing), 'locale'];
  const missing = [];

  for (const locale of config.locales) {
    const messages = await readJson(new URL(`../_locales/${locale}/messages.json`, import.meta.url));
    const listing = await readJson(new URL(`../docs/store-locales/${locale}/listing.json`, import.meta.url));

    for (const key of requiredMessageKeys) {
      validateMessage(locale, key, messages[key], missing);
    }

    for (const key of requiredListingKeys) {
      validateListing(locale, key, listing[key], missing);
    }
  }

  return { locales: config.locales, missing };
}

if (process.argv[1] === mainModulePath) {
  const report = await validateLocales();

  if (report.missing.length > 0) {
    console.error(report.missing.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`validated ${report.locales.length} locales`);
  }
}

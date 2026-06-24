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

function inferSchema(value) {
  if (typeof value === 'string') {
    return { kind: 'string' };
  }

  if (typeof value === 'number') {
    return { kind: 'number' };
  }

  if (typeof value === 'boolean') {
    return { kind: 'boolean' };
  }

  if (Array.isArray(value)) {
    return {
      kind: 'array',
      item: value.length > 0 ? inferSchema(value[0]) : { kind: 'string' },
    };
  }

  if (value && typeof value === 'object') {
    return {
      kind: 'object',
      fields: Object.fromEntries(Object.entries(value).map(([key, child]) => [key, inferSchema(child)])),
    };
  }

  return { kind: 'null' };
}

function buildListingSchema(sourceListing) {
  return inferSchema(sourceListing);
}

function validateSchemaValue(locale, path, schema, value, missing) {
  if (schema.kind === 'string') {
    if (!isNonEmptyString(value)) {
      missing.push(`${locale}:listing:${path}`);
    }

    return;
  }

  if (schema.kind === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      missing.push(`${locale}:listing:${path}`);
    }

    return;
  }

  if (schema.kind === 'boolean') {
    if (typeof value !== 'boolean') {
      missing.push(`${locale}:listing:${path}`);
    }

    return;
  }

  if (schema.kind === 'array') {
    if (!Array.isArray(value) || value.length === 0) {
      missing.push(`${locale}:listing:${path}`);
      return;
    }

    for (const [index, item] of value.entries()) {
      validateSchemaValue(locale, `${path}[${index}]`, schema.item, item, missing);
    }

    return;
  }

  if (schema.kind === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      missing.push(`${locale}:listing:${path}`);
      return;
    }

    for (const [key, childSchema] of Object.entries(schema.fields)) {
      validateSchemaValue(locale, path ? `${path}.${key}` : key, childSchema, value[key], missing);
    }

    for (const key of Object.keys(value)) {
      if (!(key in schema.fields)) {
        missing.push(`${locale}:listing:${path ? `${path}.` : ''}${key}`);
      }
    }

    return;
  }

  if (value != null) {
    missing.push(`${locale}:listing:${path}`);
  }
}

export async function validateLocales() {
  const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
  const sourceMessages = await readJson(new URL('../content/source/extension-messages.json', import.meta.url));
  const sourceListing = await readJson(new URL('../content/source/store-listing.json', import.meta.url));
  const requiredMessageKeys = Object.keys(sourceMessages);
  const listingSchema = buildListingSchema(sourceListing);
  const missing = [];

  for (const locale of config.locales) {
    const messages = await readJson(new URL(`../_locales/${locale}/messages.json`, import.meta.url));
    const listing = await readJson(new URL(`../docs/store-locales/${locale}/listing.json`, import.meta.url));

    for (const key of requiredMessageKeys) {
      validateMessage(locale, key, messages[key], missing);
    }

    if (listing.locale !== locale) {
      missing.push(`${locale}:listing:locale`);
    }

    if (!listing || typeof listing !== 'object' || Array.isArray(listing)) {
      missing.push(`${locale}:listing:root`);
      continue;
    }

    for (const [key, schema] of Object.entries(listingSchema.fields)) {
      validateSchemaValue(locale, key, schema, listing[key], missing);
    }

    for (const key of Object.keys(listing)) {
      if (key !== 'locale' && !(key in listingSchema.fields)) {
        missing.push(`${locale}:listing:${key}`);
      }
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

import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { readJson, writeJson } from './lib/read-json.mjs';

const mainModulePath = fileURLToPath(import.meta.url);

function normalizeMessageDescriptor(value) {
  if (typeof value === 'string') {
    return { message: value };
  }

  if (value && typeof value === 'object' && !Array.isArray(value)) {
    if (typeof value.message !== 'string' || value.message.length === 0) {
      throw new Error('Invalid message descriptor: missing message string');
    }

    return value;
  }

  throw new Error('Invalid message source value');
}

export async function generateLocales() {
  const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
  const source = await readJson(new URL('../content/source/extension-messages.json', import.meta.url));
  const overrides = await readJson(new URL('../content/locales/overrides.json', import.meta.url));

  for (const locale of config.locales) {
    const localizedSource = { ...source, ...((overrides[locale] ?? {}).extension ?? {}) };
    const messages = Object.fromEntries(
      Object.entries(localizedSource).map(([key, message]) => [key, normalizeMessageDescriptor(message)]),
    );

    const targetDir = new URL(`../_locales/${locale}/`, import.meta.url);
    await mkdir(targetDir, { recursive: true });
    await writeJson(new URL('messages.json', targetDir), messages);
  }

  return config.locales.length;
}

if (process.argv[1] === mainModulePath) {
  const count = await generateLocales();
  console.log(`generated ${count} extension locales`);
}

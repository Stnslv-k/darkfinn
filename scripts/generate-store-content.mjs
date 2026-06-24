import { mkdir } from 'node:fs/promises';
import { readJson, writeJson } from './lib/read-json.mjs';

const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
const source = await readJson(new URL('../content/source/store-listing.json', import.meta.url));

for (const locale of config.locales) {
  const targetDir = new URL(`../docs/store-locales/${locale}/`, import.meta.url);
  await mkdir(targetDir, { recursive: true });
  await writeJson(new URL('listing.json', targetDir), { locale, ...source });
}

console.log(`generated ${config.locales.length} store locale files`);

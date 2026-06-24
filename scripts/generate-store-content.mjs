import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { readJson, writeJson } from './lib/read-json.mjs';

const mainModulePath = fileURLToPath(import.meta.url);

export async function generateStoreContent() {
  const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
  const source = await readJson(new URL('../content/source/store-listing.json', import.meta.url));

  for (const locale of config.locales) {
    const targetDir = new URL(`../docs/store-locales/${locale}/`, import.meta.url);
    await mkdir(targetDir, { recursive: true });
    await writeJson(new URL('listing.json', targetDir), { locale, ...source });
  }

  return config.locales.length;
}

if (process.argv[1] === mainModulePath) {
  const count = await generateStoreContent();
  console.log(`generated ${count} store locale files`);
}

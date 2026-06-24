import { mkdir } from 'node:fs/promises';
import { readJson, writeJson } from './lib/read-json.mjs';

const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
const source = await readJson(new URL('../content/source/extension-messages.json', import.meta.url));

for (const locale of config.locales) {
  const messages = Object.fromEntries(
    Object.entries(source).map(([key, message]) => [key, { message }]),
  );

  const targetDir = new URL(`../_locales/${locale}/`, import.meta.url);
  await mkdir(targetDir, { recursive: true });
  await writeJson(new URL('messages.json', targetDir), messages);
}

console.log(`generated ${config.locales.length} extension locales`);

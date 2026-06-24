import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

function toPath(pathLike) {
  return pathLike instanceof URL ? fileURLToPath(pathLike) : pathLike;
}

export async function readJson(pathLike) {
  return JSON.parse(await readFile(pathLike, 'utf8'));
}

export async function writeJson(pathLike, value) {
  const path = toPath(pathLike);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`);
}

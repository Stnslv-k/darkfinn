import { cp, mkdir, rm } from 'node:fs/promises';

const targetDir = new URL('../dist/nordic-night-finn/', import.meta.url);

await rm(targetDir, { recursive: true, force: true });
await mkdir(targetDir, { recursive: true });

for (const relativePath of ['manifest.json', 'src', 'assets', 'README.md']) {
  await cp(new URL(`../${relativePath}`, import.meta.url), new URL(relativePath, targetDir), {
    recursive: true,
  });
}

console.log('release folder ready at dist/nordic-night-finn');

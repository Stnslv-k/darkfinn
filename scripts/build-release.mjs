import { cp, mkdir, rm } from 'node:fs/promises';

const targetDir = new URL('../dist/nordic-night-finn/', import.meta.url);
const assetsDir = new URL('assets/', targetDir);

await rm(targetDir, { recursive: true, force: true });
await mkdir(targetDir, { recursive: true });
await mkdir(assetsDir, { recursive: true });

for (const relativePath of ['manifest.json', 'src', '_locales']) {
  await cp(new URL(`../${relativePath}`, import.meta.url), new URL(relativePath, targetDir), {
    recursive: true,
  });
}

await cp(new URL('../assets/icons', import.meta.url), new URL('icons', assetsDir), {
  recursive: true,
});

await rm(new URL('src/qa/', targetDir), { recursive: true, force: true });

console.log('release folder ready at dist/nordic-night-finn');

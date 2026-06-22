import { readFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';

const manifestPath = new URL('../manifest.json', import.meta.url);
const releaseDir = new URL('../dist/nordic-night-finn/', import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const zipPath = new URL(`../dist/nordic-night-finn-${manifest.version}.zip`, import.meta.url);

await rm(zipPath, { force: true });

const result = spawnSync('/usr/bin/zip', ['-rq', zipPath.pathname, '.', '-x', '*.DS_Store'], {
  cwd: releaseDir,
  stdio: 'inherit',
});

if (result.status !== 0) {
  throw new Error(`zip exited with status ${result.status ?? 'unknown'}`);
}

console.log(`upload archive ready at ${zipPath.pathname}`);

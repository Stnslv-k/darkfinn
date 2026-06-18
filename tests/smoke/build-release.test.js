import test from 'node:test';
import assert from 'node:assert/strict';
import { access, rm } from 'node:fs/promises';

await rm('dist', { recursive: true, force: true });
await import('../../scripts/build-release.mjs');

test('build-release creates a loadable dist folder', async () => {
  await access('dist/nordic-night-finn/manifest.json');
  await access('dist/nordic-night-finn/src/popup/popup.html');
  await access('dist/nordic-night-finn/src/background/service-worker.js');
  assert.ok(true);
});

import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));

assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.default_locale, 'en');
assert.equal(manifest.name, '__MSG_extName__');
assert.equal(manifest.description, '__MSG_extDescription__');
assert.deepEqual(manifest.permissions, ['storage', 'scripting']);
assert.deepEqual(manifest.host_permissions, ['https://*.finn.no/*']);
assert.equal(manifest.background.service_worker, 'src/background/service-worker.js');
assert.equal(manifest.action.default_title, '__MSG_actionTitle__');
assert.equal(manifest.action.default_popup, 'src/popup/popup.html');

for (const relativePath of [
  manifest.background.service_worker,
  manifest.action.default_popup,
  'src/content/apply-theme-root.js',
  'src/content/remove-theme-root.js',
]) {
  await access(new URL(`../${relativePath}`, import.meta.url));
}

console.log('manifest ok');

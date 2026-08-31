import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, rm } from 'node:fs/promises';

async function restorePages() {
  const { buildPages } = await import('../../scripts/build-pages.mjs');
  await buildPages();
}

test.beforeEach(async () => {
  await rm('docs/site', { recursive: true, force: true });
});

test.afterEach(async () => {
  await restorePages();
});

test('build-pages creates public privacy and support pages', async () => {
  const { buildPages } = await import('../../scripts/build-pages.mjs');
  await buildPages();

  await access('docs/site/index.html');
  await access('docs/site/privacy/en/index.html');
  await access('docs/site/support/no/index.html');
  await access('docs/site/dba/index.html');
  await access('docs/site/dba/privacy/en/index.html');
  await access('docs/site/dba/support/en/index.html');
  await access('docs/site/page.css');

  const home = await readFile('docs/site/index.html', 'utf8');
  const support = await readFile('docs/site/support/en/index.html', 'utf8');

  assert.match(home, /Available locale routes/);
  assert.match(support, /repository issue tracker/i);
});

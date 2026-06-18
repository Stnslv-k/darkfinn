import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('theme CSS files are gated by the nordic-night root attribute', async () => {
  const [tokens, base, overrides] = await Promise.all([
    readFile('src/theme/tokens.css', 'utf8'),
    readFile('src/theme/base.css', 'utf8'),
    readFile('src/theme/overrides.css', 'utf8'),
  ]);

  assert.match(tokens, /html\[data-nordic-night="on"\]/);
  assert.match(base, /html\[data-nordic-night="on"\]/);
  assert.match(overrides, /html\[data-nordic-night="on"\]/);
});

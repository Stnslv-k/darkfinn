import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getFinnScopeKey,
  isSupportedFinnUrl,
  normalizeUrl,
} from '../../src/shared/site-scope.js';

test('normalizeUrl returns URL instances for valid https URLs', () => {
  const url = normalizeUrl('https://www.finn.no/recommerce/forsale/search');
  assert.equal(url.hostname, 'www.finn.no');
});

test('normalizeUrl returns null for malformed URLs', () => {
  assert.equal(normalizeUrl('not-a-url'), null);
});

test('isSupportedFinnUrl allows secure finn.no URLs', () => {
  assert.equal(isSupportedFinnUrl('https://www.finn.no/'), true);
  assert.equal(isSupportedFinnUrl('https://jobb.finn.no/'), true);
});

test('isSupportedFinnUrl rejects non-finn and non-https URLs', () => {
  assert.equal(isSupportedFinnUrl('http://www.finn.no/'), false);
  assert.equal(isSupportedFinnUrl('https://example.com/'), false);
});

test('getFinnScopeKey is stable', () => {
  assert.equal(getFinnScopeKey(), 'finn.no');
});

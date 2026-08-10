import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getDbaScopeKey,
  isSupportedDbaUrl,
  normalizeUrl,
} from '../../src/shared/site-scope.js';

test('normalizeUrl returns URL instances for valid https URLs', () => {
  const url = normalizeUrl('https://www.dba.dk/recommerce/forsale/search');
  assert.equal(url.hostname, 'www.dba.dk');
});

test('normalizeUrl returns null for malformed URLs', () => {
  assert.equal(normalizeUrl('not-a-url'), null);
});

test('isSupportedDbaUrl allows secure dba.dk URLs', () => {
  assert.equal(isSupportedDbaUrl('https://www.dba.dk/'), true);
  assert.equal(isSupportedDbaUrl('https://support.dba.dk/'), true);
});

test('isSupportedDbaUrl rejects non-dba and non-https URLs', () => {
  assert.equal(isSupportedDbaUrl('http://www.dba.dk/'), false);
  assert.equal(isSupportedDbaUrl('https://example.com/'), false);
});

test('getDbaScopeKey is stable', () => {
  assert.equal(getDbaScopeKey(), 'dba.dk');
});

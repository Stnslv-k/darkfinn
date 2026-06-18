import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STORAGE_KEY,
  createDefaultStorageState,
  readScopeEnabled,
  writeScopeEnabled,
} from '../../src/shared/storage.js';

test('createDefaultStorageState starts with an empty enabledByScope map', () => {
  assert.deepEqual(createDefaultStorageState(), {
    [STORAGE_KEY]: {},
  });
});

test('readScopeEnabled defaults to false when storage is empty', () => {
  assert.equal(readScopeEnabled({}, 'finn.no'), false);
});

test('writeScopeEnabled stores true for the target scope without mutating the input', () => {
  const original = createDefaultStorageState();
  const updated = writeScopeEnabled(original, 'finn.no', true);

  assert.deepEqual(original, { [STORAGE_KEY]: {} });
  assert.deepEqual(updated, { [STORAGE_KEY]: { 'finn.no': true } });
});

test('readScopeEnabled reads persisted values', () => {
  const snapshot = { [STORAGE_KEY]: { 'finn.no': true } };
  assert.equal(readScopeEnabled(snapshot, 'finn.no'), true);
});

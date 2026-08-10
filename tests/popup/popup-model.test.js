import test from 'node:test';
import assert from 'node:assert/strict';

import { derivePopupState } from '../../src/popup/popup-model.js';

test('derivePopupState disables the toggle outside dba.dk', () => {
  assert.deepEqual(
    derivePopupState({ url: 'https://example.com/', enabled: false }),
    {
      checked: false,
      disabled: true,
      statusKey: 'statusUnsupported',
      supported: false,
    },
  );
});

test('derivePopupState reports enabled state on supported dba.dk pages', () => {
  assert.deepEqual(
    derivePopupState({ url: 'https://www.dba.dk/', enabled: true }),
    {
      checked: true,
      disabled: false,
      statusKey: 'statusEnabled',
      supported: true,
    },
  );
});

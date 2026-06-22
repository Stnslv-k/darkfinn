import test from 'node:test';
import assert from 'node:assert/strict';

import {
  APPLY_ROOT_FILE,
  REMOVE_ROOT_FILE,
  THEME_CONTENT_SCRIPT_ID,
  THEME_CONTENT_SCRIPT_MATCHES,
  THEME_CSS_FILES,
  applyTheme,
  applyThemeToFrame,
  registerThemeContentScripts,
  removeTheme,
  syncThemeForTab,
  unregisterThemeContentScripts,
} from '../../src/background/theme-controller.js';

test('applyTheme injects the CSS files and then runs the root script', async () => {
  const calls = [];
  const scripting = {
    removeCSS: async (payload) => {
      calls.push(['removeCSS', payload]);
    },
    insertCSS: async (payload) => {
      calls.push(['insertCSS', payload]);
    },
    executeScript: async (payload) => {
      calls.push(['executeScript', payload]);
    },
  };

  await applyTheme(42, scripting);

  assert.deepEqual(calls, [
    ['removeCSS', { target: { tabId: 42, allFrames: true }, files: THEME_CSS_FILES }],
    ['insertCSS', { target: { tabId: 42, allFrames: true }, files: THEME_CSS_FILES }],
    ['executeScript', { target: { tabId: 42, allFrames: true }, files: [APPLY_ROOT_FILE] }],
  ]);
});

test('removeTheme removes CSS and then clears the root attribute', async () => {
  const calls = [];
  const scripting = {
    removeCSS: async (payload) => {
      calls.push(['removeCSS', payload]);
    },
    executeScript: async (payload) => {
      calls.push(['executeScript', payload]);
    },
  };

  await removeTheme(9, scripting);

  assert.deepEqual(calls, [
    ['removeCSS', { target: { tabId: 9, allFrames: true }, files: THEME_CSS_FILES }],
    ['executeScript', { target: { tabId: 9, allFrames: true }, files: [REMOVE_ROOT_FILE] }],
  ]);
});

test('applyThemeToFrame injects the theme only into the requested frame', async () => {
  const calls = [];
  const scripting = {
    removeCSS: async (payload) => {
      calls.push(['removeCSS', payload]);
    },
    insertCSS: async (payload) => {
      calls.push(['insertCSS', payload]);
    },
    executeScript: async (payload) => {
      calls.push(['executeScript', payload]);
    },
  };

  await applyThemeToFrame(12, 7, scripting);

  assert.deepEqual(calls, [
    ['removeCSS', { target: { tabId: 12, frameIds: [7] }, files: THEME_CSS_FILES }],
    ['insertCSS', { target: { tabId: 12, frameIds: [7] }, files: THEME_CSS_FILES }],
    ['executeScript', { target: { tabId: 12, frameIds: [7] }, files: [APPLY_ROOT_FILE] }],
  ]);
});

test('registerThemeContentScripts registers document_start scripts for finn.no', async () => {
  const calls = [];
  const scripting = {
    unregisterContentScripts: async (payload) => {
      calls.push(['unregisterContentScripts', payload]);
    },
    registerContentScripts: async (payload) => {
      calls.push(['registerContentScripts', payload]);
    },
  };

  await registerThemeContentScripts(scripting);

  assert.deepEqual(calls, [
    ['unregisterContentScripts', { ids: [THEME_CONTENT_SCRIPT_ID] }],
    [
      'registerContentScripts',
      [
        {
          id: THEME_CONTENT_SCRIPT_ID,
          matches: THEME_CONTENT_SCRIPT_MATCHES,
          css: THEME_CSS_FILES,
          js: [APPLY_ROOT_FILE],
          allFrames: true,
          persistAcrossSessions: true,
          runAt: 'document_start',
        },
      ],
    ],
  ]);
});

test('unregisterThemeContentScripts removes the declarative theme script', async () => {
  const calls = [];
  const scripting = {
    unregisterContentScripts: async (payload) => {
      calls.push(['unregisterContentScripts', payload]);
    },
  };

  await unregisterThemeContentScripts(scripting);

  assert.deepEqual(calls, [
    ['unregisterContentScripts', { ids: [THEME_CONTENT_SCRIPT_ID] }],
  ]);
});

test('syncThemeForTab skips unsupported URLs', async () => {
  const scripting = {
    removeCSS: async () => {
      throw new Error('should not be called');
    },
    insertCSS: async () => {
      throw new Error('should not be called');
    },
    executeScript: async () => {
      throw new Error('should not be called');
    },
  };

  const result = await syncThemeForTab({ id: 7, url: 'https://example.com/' }, true, scripting);
  assert.equal(result, false);
});

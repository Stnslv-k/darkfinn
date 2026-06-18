# Nordic Night for FINN.no Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Manifest V3 Chrome extension that lets users manually toggle an unofficial dark theme for `finn.no`, persists the setting, reapplies it on later visits, and prepares the project for local packaging and Chrome Web Store submission.

**Architecture:** Use a plain-vanilla MV3 extension with a popup, service worker, small content helpers, and layered CSS. Keep logic testable by pushing URL/state/view-model code into shared modules and mocking Chrome APIs at the unit-test layer.

**Tech Stack:** Manifest V3, vanilla HTML/CSS/ES modules, Chrome Extension APIs, Node built-in test runner, local Node scripts for validation and release packaging.

---

## Target File Map

- `package.json`: local scripts for `test`, `check`, and `package`
- `.gitignore`: ignore `dist/`, macOS clutter, and `.superpowers/`
- `manifest.json`: MV3 configuration and file wiring
- `src/shared/site-scope.js`: FINN host detection and URL helpers
- `src/shared/storage.js`: storage keys and immutable state helpers
- `src/background/theme-controller.js`: inject/remove theme assets for one tab
- `src/background/service-worker.js`: popup message handling, storage updates, and tab event hooks
- `src/content/apply-theme-root.js`: set `data-nordic-night="on"` on the document root
- `src/content/remove-theme-root.js`: remove the theme root attribute
- `src/popup/popup.html`: popup markup
- `src/popup/popup.css`: popup styles
- `src/popup/popup-model.js`: popup view-state derivation
- `src/popup/popup.js`: popup bootstrap and background messaging
- `src/theme/tokens.css`: CSS variables for the dark palette
- `src/theme/base.css`: generic dark treatment for common UI surfaces
- `src/theme/overrides.css`: targeted FINN-specific overrides
- `scripts/check-manifest.mjs`: verify manifest fields and referenced files exist
- `scripts/build-release.mjs`: copy release files into `dist/nordic-night-finn/`
- `tests/shared/site-scope.test.js`: unit tests for supported URL logic
- `tests/shared/storage.test.js`: unit tests for storage helpers
- `tests/background/theme-controller.test.js`: unit tests with mocked `chrome.scripting`
- `tests/popup/popup-model.test.js`: unit tests for popup state messages
- `tests/smoke/theme-files.test.js`: smoke tests for theme CSS contracts
- `tests/smoke/build-release.test.js`: smoke test for the release folder build
- `README.md`: local install and development workflow
- `docs/manual-qa.md`: exact QA routes and checks
- `docs/privacy.md`: exact disclosure of local storage behavior
- `docs/store-listing.md`: store title, summary, description, and publishing notes
- `assets/icons/icon-16.png`, `assets/icons/icon-32.png`, `assets/icons/icon-48.png`, `assets/icons/icon-128.png`: extension icons
- `assets/store/`: screenshots captured during final QA

### Task 1: Bootstrap The Repo And Shared Domain Logic

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `README.md`
- Create: `src/shared/site-scope.js`
- Create: `src/shared/storage.js`
- Create: `tests/shared/site-scope.test.js`
- Create: `tests/shared/storage.test.js`

- [ ] **Step 1: Write the failing tests for FINN URL support and storage state**

```js
// tests/shared/site-scope.test.js
import test from 'node:test';
import assert from 'node:assert/strict';

import { getFinnScopeKey, isSupportedFinnUrl, normalizeUrl } from '../../src/shared/site-scope.js';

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
```

```js
// tests/shared/storage.test.js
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test tests/shared/site-scope.test.js tests/shared/storage.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/shared/site-scope.js` and `src/shared/storage.js`

- [ ] **Step 3: Create the package scaffold and FINN URL helper module**

```json
// package.json
{
  "name": "nordic-night-finn",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "check": "node --test && node scripts/check-manifest.mjs",
    "package": "node scripts/build-release.mjs"
  }
}
```

```gitignore
# .gitignore
dist/
.superpowers/
.DS_Store
node_modules/
```

```md
# README.md

## Nordic Night for FINN.no

Unofficial dark theme extension for `finn.no`.

### Development

- Run tests: `npm test`
- Run checks: `npm run check`
- Build release folder: `npm run package`

### Load unpacked extension

1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select this project folder
```

```js
// src/shared/site-scope.js
const FINN_HOST_PATTERN = /(^|\.)finn\.no$/i;

export function normalizeUrl(rawUrl) {
  try {
    return new URL(rawUrl);
  } catch {
    return null;
  }
}

export function isSupportedFinnUrl(rawUrl) {
  const url = normalizeUrl(rawUrl);
  return Boolean(url && url.protocol === 'https:' && FINN_HOST_PATTERN.test(url.hostname));
}

export function getFinnScopeKey() {
  return 'finn.no';
}
```

- [ ] **Step 4: Create the storage helper module**

```js
// src/shared/storage.js
export const STORAGE_KEY = 'enabledByScope';

export function createDefaultStorageState() {
  return {
    [STORAGE_KEY]: {},
  };
}

export function readScopeEnabled(snapshot, scopeKey) {
  return Boolean(snapshot?.[STORAGE_KEY]?.[scopeKey]);
}

export function writeScopeEnabled(snapshot, scopeKey, enabled) {
  const current = snapshot?.[STORAGE_KEY] ?? {};

  return {
    [STORAGE_KEY]: {
      ...current,
      [scopeKey]: enabled,
    },
  };
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --test tests/shared/site-scope.test.js tests/shared/storage.test.js`

Expected: PASS with 9 passing tests and 0 failures

- [ ] **Step 6: Commit the scaffold and shared logic**

```bash
git add package.json .gitignore README.md src/shared/site-scope.js src/shared/storage.js tests/shared/site-scope.test.js tests/shared/storage.test.js
git commit -m "feat: add shared FINN scope and storage helpers"
```

### Task 2: Add Manifest, Theme Controller, And Background Worker

**Files:**
- Create: `manifest.json`
- Create: `src/background/theme-controller.js`
- Create: `src/background/service-worker.js`
- Create: `src/content/apply-theme-root.js`
- Create: `src/content/remove-theme-root.js`
- Create: `tests/background/theme-controller.test.js`
- Create: `scripts/check-manifest.mjs`

- [ ] **Step 1: Write the failing tests for theme injection orchestration**

```js
// tests/background/theme-controller.test.js
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  APPLY_ROOT_FILE,
  REMOVE_ROOT_FILE,
  THEME_CSS_FILES,
  applyTheme,
  removeTheme,
  syncThemeForTab,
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
    ['removeCSS', { target: { tabId: 42 }, files: THEME_CSS_FILES }],
    ['insertCSS', { target: { tabId: 42 }, files: THEME_CSS_FILES }],
    ['executeScript', { target: { tabId: 42 }, files: [APPLY_ROOT_FILE] }],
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
    ['removeCSS', { target: { tabId: 9 }, files: THEME_CSS_FILES }],
    ['executeScript', { target: { tabId: 9 }, files: [REMOVE_ROOT_FILE] }],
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
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test tests/background/theme-controller.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/background/theme-controller.js`

- [ ] **Step 3: Implement the theme controller and root helper scripts**

```js
// src/background/theme-controller.js
import { isSupportedFinnUrl } from '../shared/site-scope.js';

export const THEME_CSS_FILES = [
  'src/theme/tokens.css',
  'src/theme/base.css',
  'src/theme/overrides.css',
];

export const APPLY_ROOT_FILE = 'src/content/apply-theme-root.js';
export const REMOVE_ROOT_FILE = 'src/content/remove-theme-root.js';

export async function applyTheme(tabId, scripting = chrome.scripting) {
  await scripting.removeCSS({
    target: { tabId },
    files: THEME_CSS_FILES,
  }).catch(() => {});

  await scripting.insertCSS({
    target: { tabId },
    files: THEME_CSS_FILES,
  });

  await scripting.executeScript({
    target: { tabId },
    files: [APPLY_ROOT_FILE],
  });
}

export async function removeTheme(tabId, scripting = chrome.scripting) {
  await scripting.removeCSS({
    target: { tabId },
    files: THEME_CSS_FILES,
  }).catch(() => {});

  await scripting.executeScript({
    target: { tabId },
    files: [REMOVE_ROOT_FILE],
  });
}

export async function syncThemeForTab(tab, enabled, scripting = chrome.scripting) {
  if (!tab?.id || !isSupportedFinnUrl(tab.url ?? tab.pendingUrl ?? '')) {
    return false;
  }

  if (enabled) {
    await applyTheme(tab.id, scripting);
  } else {
    await removeTheme(tab.id, scripting);
  }

  return true;
}
```

```js
// src/content/apply-theme-root.js
document.documentElement.setAttribute('data-nordic-night', 'on');
```

```js
// src/content/remove-theme-root.js
document.documentElement.removeAttribute('data-nordic-night');
```

- [ ] **Step 4: Implement the manifest, manifest checker, and background worker**

```json
// manifest.json
{
  "manifest_version": 3,
  "name": "Nordic Night for FINN.no",
  "description": "Unofficial dark theme extension for finn.no.",
  "version": "0.1.0",
  "permissions": ["storage", "scripting"],
  "host_permissions": ["https://*.finn.no/*"],
  "background": {
    "service_worker": "src/background/service-worker.js",
    "type": "module"
  },
  "action": {
    "default_title": "Nordic Night for FINN.no",
    "default_popup": "src/popup/popup.html"
  }
}
```

```js
// scripts/check-manifest.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { access } from 'node:fs/promises';

const manifest = JSON.parse(await readFile(new URL('../manifest.json', import.meta.url), 'utf8'));

assert.equal(manifest.manifest_version, 3);
assert.deepEqual(manifest.permissions, ['storage', 'scripting']);
assert.deepEqual(manifest.host_permissions, ['https://*.finn.no/*']);
assert.equal(manifest.background.service_worker, 'src/background/service-worker.js');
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
```

```js
// src/background/service-worker.js
import { getFinnScopeKey, isSupportedFinnUrl } from '../shared/site-scope.js';
import { STORAGE_KEY, readScopeEnabled, writeScopeEnabled } from '../shared/storage.js';
import { syncThemeForTab } from './theme-controller.js';

async function getStoredEnabled() {
  const snapshot = await chrome.storage.local.get(STORAGE_KEY);
  return readScopeEnabled(snapshot, getFinnScopeKey());
}

async function setStoredEnabled(enabled) {
  const snapshot = await chrome.storage.local.get(STORAGE_KEY);
  const nextState = writeScopeEnabled(snapshot, getFinnScopeKey(), enabled);
  await chrome.storage.local.set(nextState);
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });

  return tab ?? null;
}

async function buildPopupState() {
  const tab = await getActiveTab();
  const url = tab?.url ?? tab?.pendingUrl ?? '';
  const enabled = await getStoredEnabled();

  return {
    enabled,
    supported: isSupportedFinnUrl(url),
    url,
  };
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  void (async () => {
    if (message?.type === 'popup:get-state') {
      sendResponse(await buildPopupState());
      return;
    }

    if (message?.type === 'popup:set-enabled') {
      await setStoredEnabled(Boolean(message.enabled));
      const tab = await getActiveTab();
      if (tab) {
        await syncThemeForTab(tab, Boolean(message.enabled));
      }
      sendResponse(await buildPopupState());
    }
  })();

  return true;
});

chrome.tabs.onUpdated.addListener(async (_tabId, changeInfo, tab) => {
  if (changeInfo.status !== 'complete') {
    return;
  }

  const enabled = await getStoredEnabled();
  await syncThemeForTab(tab, enabled);
});

chrome.tabs.onActivated.addListener(async () => {
  const enabled = await getStoredEnabled();
  const tab = await getActiveTab();
  if (tab) {
    await syncThemeForTab(tab, enabled);
  }
});
```

- [ ] **Step 5: Run the tests**

Run: `node --test tests/background/theme-controller.test.js`
Expected: PASS with 3 passing tests and 0 failures

- [ ] **Step 6: Commit the background and manifest layer**

```bash
git add manifest.json scripts/check-manifest.mjs src/background/theme-controller.js src/background/service-worker.js src/content/apply-theme-root.js src/content/remove-theme-root.js tests/background/theme-controller.test.js
git commit -m "feat: add manifest and theme injection controller"
```

### Task 3: Build The Popup UI And Message Flow

**Files:**
- Create: `src/popup/popup.html`
- Create: `src/popup/popup.css`
- Create: `src/popup/popup-model.js`
- Create: `src/popup/popup.js`
- Create: `tests/popup/popup-model.test.js`

- [ ] **Step 1: Write the failing popup view-model tests**

```js
// tests/popup/popup-model.test.js
import test from 'node:test';
import assert from 'node:assert/strict';

import { derivePopupState } from '../../src/popup/popup-model.js';

test('derivePopupState disables the toggle outside finn.no', () => {
  assert.deepEqual(
    derivePopupState({ url: 'https://example.com/', enabled: false }),
    {
      checked: false,
      disabled: true,
      statusText: 'Open a finn.no page to use Nordic Night.',
      supported: false,
    },
  );
});

test('derivePopupState reports enabled state on supported pages', () => {
  assert.deepEqual(
    derivePopupState({ url: 'https://www.finn.no/', enabled: true }),
    {
      checked: true,
      disabled: false,
      statusText: 'Dark theme is on for FINN.',
      supported: true,
    },
  );
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `node --test tests/popup/popup-model.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `src/popup/popup-model.js`

- [ ] **Step 3: Implement the popup view model**

```js
// src/popup/popup-model.js
import { isSupportedFinnUrl } from '../shared/site-scope.js';

export function derivePopupState({ url = '', enabled = false } = {}) {
  if (!isSupportedFinnUrl(url)) {
    return {
      checked: false,
      disabled: true,
      statusText: 'Open a finn.no page to use Nordic Night.',
      supported: false,
    };
  }

  return {
    checked: enabled,
    disabled: false,
    statusText: enabled ? 'Dark theme is on for FINN.' : 'Dark theme is off for FINN.',
    supported: true,
  };
}
```

- [ ] **Step 4: Implement popup markup, styles, and behavior**

```html
<!-- src/popup/popup.html -->
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Nordic Night</title>
    <link rel="stylesheet" href="./popup.css">
  </head>
  <body>
    <main class="popup">
      <p class="eyebrow">Nordic Night</p>
      <h1>FINN dark theme</h1>
      <label class="toggle">
        <span>Theme</span>
        <input id="theme-toggle" type="checkbox" aria-label="Toggle dark theme for FINN">
      </label>
      <p id="status" class="status">Checking page support...</p>
    </main>
    <script type="module" src="./popup.js"></script>
  </body>
</html>
```

```css
/* src/popup/popup.css */
:root {
  color-scheme: dark;
  font-family: ui-sans-serif, system-ui, sans-serif;
}

body {
  margin: 0;
  min-width: 280px;
  background: #12161d;
  color: #f5f7fb;
}

.popup {
  padding: 16px;
}

.eyebrow {
  margin: 0 0 6px;
  color: #8ca0bf;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 14px;
  font-size: 18px;
}

.toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.status {
  margin: 0;
  color: #c3cede;
  font-size: 13px;
  line-height: 1.4;
}
```

```js
// src/popup/popup.js
import { derivePopupState } from './popup-model.js';

const toggle = document.querySelector('#theme-toggle');
const status = document.querySelector('#status');

function render(viewState) {
  toggle.checked = viewState.checked;
  toggle.disabled = viewState.disabled;
  status.textContent = viewState.statusText;
}

async function requestState() {
  return chrome.runtime.sendMessage({ type: 'popup:get-state' });
}

async function updateState(enabled) {
  return chrome.runtime.sendMessage({ type: 'popup:set-enabled', enabled });
}

const initial = await requestState();
render(derivePopupState(initial));

toggle.addEventListener('change', async () => {
  const next = await updateState(toggle.checked);
  render(derivePopupState(next));
});
```

- [ ] **Step 5: Run the popup tests**

Run: `node --test tests/popup/popup-model.test.js`

Expected: PASS with 2 passing tests and 0 failures

Run: `node scripts/check-manifest.mjs`

Expected: `manifest ok`

- [ ] **Step 6: Commit the popup layer**

```bash
git add src/popup/popup.html src/popup/popup.css src/popup/popup-model.js src/popup/popup.js tests/popup/popup-model.test.js
git commit -m "feat: add popup toggle for FINN dark theme"
```

### Task 4: Add The Theme CSS And QA Guardrails

**Files:**
- Create: `src/theme/tokens.css`
- Create: `src/theme/base.css`
- Create: `src/theme/overrides.css`
- Create: `tests/smoke/theme-files.test.js`
- Create: `docs/manual-qa.md`

- [ ] **Step 1: Write the failing smoke test for theme file contracts**

```js
// tests/smoke/theme-files.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('theme CSS files are gated by the nordic-night root attribute', async () => {
  const [tokens, base, overrides] = await Promise.all([
    readFile('src/theme/tokens.css', 'utf8'),
    readFile('src/theme/base.css', 'utf8'),
    readFile('src/theme/overrides.css', 'utf8'),
  ]);

  assert.match(tokens, /\[data-nordic-night="on"\]/);
  assert.match(base, /\[data-nordic-night="on"\]/);
  assert.match(overrides, /\[data-nordic-night="on"\]/);
});
```

- [ ] **Step 2: Run the smoke test to verify it fails**

Run: `node --test tests/smoke/theme-files.test.js`

Expected: FAIL with `ENOENT` for missing `src/theme/*.css`

- [ ] **Step 3: Create the token and base CSS layers**

```css
/* src/theme/tokens.css */
html[data-nordic-night="on"] {
  color-scheme: dark;
  --nn-bg: #0f1218;
  --nn-surface: #171c24;
  --nn-surface-elevated: #1d2430;
  --nn-border: #2a3442;
  --nn-text: #eef3fb;
  --nn-text-muted: #aebbd0;
  --nn-accent: #78a9ff;
  --nn-accent-strong: #8db7ff;
  --nn-focus: #9ec5ff;
}
```

```css
/* src/theme/base.css */
html[data-nordic-night="on"],
html[data-nordic-night="on"] body {
  background: var(--nn-bg) !important;
  color: var(--nn-text) !important;
}

html[data-nordic-night="on"] body,
html[data-nordic-night="on"] main,
html[data-nordic-night="on"] section,
html[data-nordic-night="on"] article,
html[data-nordic-night="on"] aside,
html[data-nordic-night="on"] nav,
html[data-nordic-night="on"] header,
html[data-nordic-night="on"] footer,
html[data-nordic-night="on"] div {
  border-color: var(--nn-border);
}

html[data-nordic-night="on"] a {
  color: var(--nn-accent) !important;
}

html[data-nordic-night="on"] button,
html[data-nordic-night="on"] input,
html[data-nordic-night="on"] select,
html[data-nordic-night="on"] textarea {
  background: var(--nn-surface) !important;
  color: var(--nn-text) !important;
  border-color: var(--nn-border) !important;
}

html[data-nordic-night="on"] *:focus-visible {
  outline: 2px solid var(--nn-focus) !important;
  outline-offset: 2px;
}
```

- [ ] **Step 4: Create the FINN-specific override layer and manual QA checklist**

```css
/* src/theme/overrides.css */
html[data-nordic-night="on"] img,
html[data-nordic-night="on"] video,
html[data-nordic-night="on"] canvas,
html[data-nordic-night="on"] svg[role="img"] {
  filter: none !important;
}

html[data-nordic-night="on"] header,
html[data-nordic-night="on"] nav,
html[data-nordic-night="on"] [role="dialog"],
html[data-nordic-night="on"] [data-testid*="card"],
html[data-nordic-night="on"] [class*="card"] {
  background: var(--nn-surface) !important;
  color: var(--nn-text) !important;
}

html[data-nordic-night="on"] [class*="price"],
html[data-nordic-night="on"] [data-testid*="price"] {
  color: var(--nn-text) !important;
}

html[data-nordic-night="on"] [aria-pressed="true"],
html[data-nordic-night="on"] button:hover,
html[data-nordic-night="on"] a:hover {
  color: var(--nn-accent-strong) !important;
}
```

```md
# docs/manual-qa.md

## Manual QA Routes

- `https://www.finn.no/`
- `https://www.finn.no/recommerce/forsale/search?sort=RELEVANCE`
- `https://www.finn.no/realestate/homes/search.html`
- `https://www.finn.no/job/fulltime/search.html`

## Checks

1. Toggle on from the popup and confirm the page darkens immediately.
2. Reload the page and confirm the theme stays on.
3. Navigate to another FINN page and confirm the theme reapplies automatically.
4. Toggle off and confirm the theme is fully removed.
5. Check header, cards, filters, forms, buttons, and links for readable contrast.
6. Confirm listing images are not inverted.
7. Tab through focusable elements and confirm the focus ring is visible.
```

- [ ] **Step 5: Run the smoke test**

Run: `node --test tests/smoke/theme-files.test.js`

Expected: PASS with 1 passing test and 0 failures

- [ ] **Step 6: Commit the theme CSS and QA checklist**

```bash
git add src/theme/tokens.css src/theme/base.css src/theme/overrides.css tests/smoke/theme-files.test.js docs/manual-qa.md
git commit -m "feat: add layered dark theme styles for FINN"
```

### Task 5: Add Release Scripts And Publish-Ready Docs

**Files:**
- Create: `scripts/build-release.mjs`
- Create: `docs/privacy.md`
- Create: `docs/store-listing.md`
- Create: `assets/icons/icon-16.png`
- Create: `assets/icons/icon-32.png`
- Create: `assets/icons/icon-48.png`
- Create: `assets/icons/icon-128.png`
- Modify: `manifest.json`

- [ ] **Step 1: Write the failing release build test**

```js
// tests/smoke/build-release.test.js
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
```

- [ ] **Step 2: Run the release build test to verify it fails**

Run: `node --test tests/smoke/build-release.test.js`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `scripts/build-release.mjs`

- [ ] **Step 3: Implement the build script and add icons to the manifest**

```json
// manifest.json
{
  "manifest_version": 3,
  "name": "Nordic Night for FINN.no",
  "description": "Unofficial dark theme extension for finn.no.",
  "version": "0.1.0",
  "permissions": ["storage", "scripting"],
  "host_permissions": ["https://*.finn.no/*"],
  "background": {
    "service_worker": "src/background/service-worker.js",
    "type": "module"
  },
  "action": {
    "default_title": "Nordic Night for FINN.no",
    "default_popup": "src/popup/popup.html"
  },
  "icons": {
    "16": "assets/icons/icon-16.png",
    "32": "assets/icons/icon-32.png",
    "48": "assets/icons/icon-48.png",
    "128": "assets/icons/icon-128.png"
  }
}
```

```js
// scripts/build-release.mjs
import { cp, mkdir, rm } from 'node:fs/promises';

const targetDir = new URL('../dist/nordic-night-finn/', import.meta.url);

await rm(targetDir, { recursive: true, force: true });
await mkdir(targetDir, { recursive: true });

for (const relativePath of ['manifest.json', 'src', 'assets', 'README.md']) {
  await cp(new URL(`../${relativePath}`, import.meta.url), new URL(relativePath, targetDir), {
    recursive: true,
  });
}

console.log('release folder ready at dist/nordic-night-finn');
```

- [ ] **Step 4: Add the icon files, privacy doc, and store listing copy**

Create these exact files before running the release build:

- `assets/icons/icon-16.png`
- `assets/icons/icon-32.png`
- `assets/icons/icon-48.png`
- `assets/icons/icon-128.png`

Design constraint:

- dark navy background
- pale moon or crescent accent
- crisp silhouette at 16px
- no FINN logo usage

```md
# docs/privacy.md

## Privacy

Nordic Night for FINN.no does not collect, transmit, sell, or share personal data.

The extension stores one local setting in Chrome extension storage:

- whether the dark theme is enabled for `finn.no`

That setting stays on the user's machine inside Chrome extension storage and is only used to remember whether the theme should be reapplied on supported FINN pages.
```

```md
# docs/store-listing.md

## Title

Nordic Night for FINN.no

## Short Description

Unofficial dark theme extension for finn.no.

## Detailed Description

Nordic Night for FINN.no adds a clean dark theme to `finn.no` with a simple popup toggle.

What it does:

- adds a dark theme to supported FINN pages
- remembers your on/off choice
- reapplies the theme on later FINN visits

What it does not do:

- it does not collect personal data
- it does not inject remote code
- it is not affiliated with or endorsed by FINN.no

## Publish Checklist

1. Capture four store screenshots in `assets/store/`
2. Confirm icon files exist at `assets/icons/icon-16.png`, `assets/icons/icon-32.png`, `assets/icons/icon-48.png`, and `assets/icons/icon-128.png`
3. Run `npm run check`
4. Run `npm run package`
5. Zip `dist/nordic-night-finn/` for upload
```

- [ ] **Step 5: Run the release checks**

Run: `node --test tests/smoke/build-release.test.js`
Expected: PASS with 1 passing test and 0 failures

Run: `npm run check`
Expected: All tests pass and `manifest ok` prints at the end

Run: `npm run package`
Expected: `release folder ready at dist/nordic-night-finn`

- [ ] **Step 6: Commit the release pipeline and publish docs**

```bash
git add manifest.json scripts/build-release.mjs docs/privacy.md docs/store-listing.md tests/smoke/build-release.test.js assets/icons
git commit -m "chore: add release packaging and store listing docs"
```

### Task 6: Generate Final Assets And Perform Manual Release QA

**Files:**
- Create: `assets/store/homepage-on.png`
- Create: `assets/store/search-results-on.png`
- Create: `assets/store/listing-on.png`
- Create: `assets/store/popup-toggle.png`

- [ ] **Step 1: Verify the icon files render correctly in Chrome**

Check these exact files:

- `assets/icons/icon-16.png`
- `assets/icons/icon-32.png`
- `assets/icons/icon-48.png`
- `assets/icons/icon-128.png`

Expected: all four icons render sharply in the Chrome extensions page and match the Nordic Night visual direction

- [ ] **Step 2: Load the unpacked extension in Chrome**

Run: `chrome://extensions`

Expected: the extension loads without manifest errors when selecting the project folder

- [ ] **Step 3: Execute the manual QA checklist**

Run through every route and check in `docs/manual-qa.md`

Expected: theme applies, persists, removes cleanly, and does not invert listing photos

- [ ] **Step 4: Capture store screenshots**

Capture these exact PNGs:

- `assets/store/homepage-on.png`
- `assets/store/search-results-on.png`
- `assets/store/listing-on.png`
- `assets/store/popup-toggle.png`

- [ ] **Step 5: Build the release folder one final time**

Run: `npm run package`

Expected: `release folder ready at dist/nordic-night-finn`

- [ ] **Step 6: Commit the final assets**

```bash
git add assets/icons assets/store docs/manual-qa.md
git commit -m "docs: add release assets and QA captures"
```

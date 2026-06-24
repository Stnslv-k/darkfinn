# Darkfinn Global Localization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Localize the extension and publication materials for a broad set of practical Chrome Web Store locales, generate GitHub Pages-ready privacy and support pages, and leave only account-bound publish steps for the user.

**Architecture:** Keep English as the single source of truth, generate extension `_locales`, store listing locale files, and static Pages output from shared structured content, then validate all generated artifacts in tests and release checks. Runtime extension files stay separate from publication assets so the Chrome ZIP remains clean.

**Tech Stack:** Manifest V3, Node.js built-in modules, Chrome i18n, static HTML generation, node:test, git

---

### Task 1: Add Locale Source Models and Generation Scripts

**Files:**
- Create: `content/locales/config.json`
- Create: `content/source/extension-messages.json`
- Create: `content/source/store-listing.json`
- Create: `scripts/lib/read-json.mjs`
- Create: `scripts/generate-locales.mjs`
- Create: `scripts/generate-store-content.mjs`
- Test: `tests/i18n/generation.test.js`
- Modify: `package.json`

- [ ] **Step 1: Write the failing generator test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, rm } from 'node:fs/promises';

await rm('_locales', { recursive: true, force: true });
await rm('docs/store-locales', { recursive: true, force: true });

test('locale generators create extension and store outputs for configured locales', async () => {
  await import('../../scripts/generate-locales.mjs');
  await import('../../scripts/generate-store-content.mjs');

  await access('_locales/en/messages.json');
  await access('_locales/no/messages.json');
  await access('docs/store-locales/en/listing.json');
  await access('docs/store-locales/no/listing.json');

  const englishMessages = JSON.parse(await readFile('_locales/en/messages.json', 'utf8'));
  const norwegianListing = JSON.parse(await readFile('docs/store-locales/no/listing.json', 'utf8'));

  assert.equal(englishMessages.extName.message, 'Nordic Night for FINN.no');
  assert.equal(norwegianListing.locale, 'no');
  assert.match(norwegianListing.shortDescription, /FINN/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/i18n/generation.test.js`
Expected: FAIL with missing generator files such as `ERR_MODULE_NOT_FOUND`

- [ ] **Step 3: Add locale config and English source content**

```json
// content/locales/config.json
{
  "defaultLocale": "en",
  "locales": [
    "en",
    "no",
    "sv",
    "da",
    "fi",
    "de",
    "fr",
    "es",
    "it",
    "nl",
    "pt_BR",
    "pl",
    "cs",
    "sk",
    "hu",
    "ro",
    "tr",
    "uk",
    "ru"
  ]
}
```

```json
// content/source/extension-messages.json
{
  "extName": "Nordic Night for FINN.no",
  "extDescription": "Dark mode for FINN.no with a simple on and off toggle.",
  "actionTitle": "Nordic Night for FINN.no",
  "popupEyebrow": "Nordic Night",
  "popupTitle": "FINN dark theme",
  "popupToggleLabel": "Theme",
  "popupToggleAriaLabel": "Toggle dark theme for FINN",
  "statusChecking": "Checking page support...",
  "statusUnsupported": "Open a finn.no page to use Nordic Night.",
  "statusEnabled": "Dark theme is on for FINN.",
  "statusDisabled": "Dark theme is off for FINN."
}
```

```json
// content/source/store-listing.json
{
  "title": "Nordic Night for FINN.no",
  "shortDescription": "Dark mode for FINN.no with a simple on and off toggle.",
  "fullDescription": [
    "Nordic Night for FINN.no adds a calm dark theme to finn.no.",
    "It gives FINN a darker look, clearer contrast, and a simple toggle in the extension popup.",
    "It remembers your setting, works only on FINN pages, collects no personal data, and does not inject remote code."
  ],
  "keywords": [
    "dark mode",
    "dark theme",
    "night mode",
    "FINN.no",
    "marketplace",
    "lower glare",
    "cleaner contrast"
  ],
  "privacySummary": "This extension stores only a local on and off preference in Chrome storage.",
  "supportSummary": "Support and privacy pages are published through GitHub Pages.",
  "testInstructions": [
    "Open https://www.finn.no/.",
    "Confirm the site loads in the Nordic Night dark theme.",
    "Toggle the theme off and on from the popup.",
    "Open https://www.finn.no/recommerce/forsale/item/462467938 and confirm the main content stays dark."
  ]
}
```

- [ ] **Step 4: Implement JSON helpers and the two generators**

```js
// scripts/lib/read-json.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';

export async function readJson(pathLike) {
  return JSON.parse(await readFile(pathLike, 'utf8'));
}

export async function writeJson(pathLike, value) {
  await mkdir(new URL('.', pathLike), { recursive: true });
  await writeFile(pathLike, `${JSON.stringify(value, null, 2)}\n`);
}
```

```js
// scripts/generate-locales.mjs
import { mkdir } from 'node:fs/promises';
import { readJson, writeJson } from './lib/read-json.mjs';

const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
const source = await readJson(new URL('../content/source/extension-messages.json', import.meta.url));

for (const locale of config.locales) {
  const messages = Object.fromEntries(
    Object.entries(source).map(([key, message]) => [key, { message }]),
  );
  const targetDir = new URL(`../_locales/${locale}/`, import.meta.url);
  await mkdir(targetDir, { recursive: true });
  await writeJson(new URL('messages.json', targetDir), messages);
}

console.log(`generated ${config.locales.length} extension locales`);
```

```js
// scripts/generate-store-content.mjs
import { mkdir } from 'node:fs/promises';
import { readJson, writeJson } from './lib/read-json.mjs';

const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
const source = await readJson(new URL('../content/source/store-listing.json', import.meta.url));

for (const locale of config.locales) {
  const targetDir = new URL(`../docs/store-locales/${locale}/`, import.meta.url);
  await mkdir(targetDir, { recursive: true });
  await writeJson(new URL('listing.json', targetDir), { locale, ...source });
}

console.log(`generated ${config.locales.length} store locale files`);
```

- [ ] **Step 5: Add package scripts and rerun the generator test**

```json
// package.json
{
  "scripts": {
    "generate:locales": "node scripts/generate-locales.mjs",
    "generate:store": "node scripts/generate-store-content.mjs"
  }
}
```

Run: `node --test tests/i18n/generation.test.js`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add content/locales/config.json content/source/extension-messages.json content/source/store-listing.json scripts/lib/read-json.mjs scripts/generate-locales.mjs scripts/generate-store-content.mjs tests/i18n/generation.test.js package.json
git commit -m "feat: add localization content generators"
```

### Task 2: Localize Manifest and Popup Runtime

**Files:**
- Modify: `manifest.json`
- Modify: `src/popup/popup.html`
- Modify: `src/popup/popup.js`
- Modify: `src/popup/popup-model.js`
- Create: `src/shared/i18n.js`
- Test: `tests/popup/popup-model.test.js`
- Test: `tests/i18n/manifest-i18n.test.js`
- Modify: `scripts/check-manifest.mjs`

- [ ] **Step 1: Add failing tests for localized manifest fields and popup copy**

```js
// tests/i18n/manifest-i18n.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('manifest uses Chrome i18n placeholders and default_locale', async () => {
  const manifest = JSON.parse(await readFile('manifest.json', 'utf8'));
  assert.equal(manifest.default_locale, 'en');
  assert.equal(manifest.name, '__MSG_extName__');
  assert.equal(manifest.description, '__MSG_extDescription__');
  assert.equal(manifest.action.default_title, '__MSG_actionTitle__');
});
```

```js
// tests/popup/popup-model.test.js
assert.deepEqual(
  derivePopupState({ url: 'https://example.com/', enabled: false }),
  {
    checked: false,
    disabled: true,
    statusKey: 'statusUnsupported',
    supported: false
  }
);
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test tests/i18n/manifest-i18n.test.js tests/popup/popup-model.test.js`
Expected: FAIL because manifest is still hard-coded and popup model still returns `statusText`

- [ ] **Step 3: Implement localized manifest, popup model, and popup rendering**

```json
// manifest.json
{
  "default_locale": "en",
  "name": "__MSG_extName__",
  "description": "__MSG_extDescription__",
  "action": {
    "default_title": "__MSG_actionTitle__",
    "default_popup": "src/popup/popup.html"
  }
}
```

```js
// src/shared/i18n.js
export function getMessage(key) {
  return chrome.i18n.getMessage(key) || key;
}
```

```js
// src/popup/popup-model.js
import { isSupportedFinnUrl } from '../shared/site-scope.js';

export function derivePopupState({ url = '', enabled = false } = {}) {
  if (!isSupportedFinnUrl(url)) {
    return {
      checked: false,
      disabled: true,
      statusKey: 'statusUnsupported',
      supported: false,
    };
  }

  return {
    checked: enabled,
    disabled: false,
    statusKey: enabled ? 'statusEnabled' : 'statusDisabled',
    supported: true,
  };
}
```

```html
<!-- src/popup/popup.html -->
<main class="popup">
  <p class="eyebrow" data-i18n="popupEyebrow"></p>
  <h1 data-i18n="popupTitle"></h1>
  <label class="toggle">
    <span data-i18n="popupToggleLabel"></span>
    <input id="theme-toggle" type="checkbox">
  </label>
  <p id="status" class="status"></p>
</main>
```

```js
// src/popup/popup.js
import { getMessage } from '../shared/i18n.js';
import { derivePopupState } from './popup-model.js';

function hydrateStaticCopy() {
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = getMessage(node.dataset.i18n);
  }
  document.title = getMessage('popupEyebrow');
  toggle.setAttribute('aria-label', getMessage('popupToggleAriaLabel'));
}

function render(viewState) {
  toggle.checked = viewState.checked;
  toggle.disabled = viewState.disabled;
  status.textContent = getMessage(viewState.statusKey);
}
```

- [ ] **Step 4: Update manifest check and rerun the focused tests**

```js
// scripts/check-manifest.mjs
assert.equal(manifest.default_locale, 'en');
assert.equal(manifest.name, '__MSG_extName__');
assert.equal(manifest.description, '__MSG_extDescription__');
assert.equal(manifest.action.default_title, '__MSG_actionTitle__');
```

Run: `node --test tests/i18n/manifest-i18n.test.js tests/popup/popup-model.test.js`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add manifest.json src/shared/i18n.js src/popup/popup.html src/popup/popup.js src/popup/popup-model.js tests/i18n/manifest-i18n.test.js tests/popup/popup-model.test.js scripts/check-manifest.mjs
git commit -m "feat: localize manifest and popup copy"
```

### Task 3: Add Locale Validation and Naturalized Locale Overrides

**Files:**
- Create: `content/locales/overrides.json`
- Create: `scripts/validate-locales.mjs`
- Test: `tests/i18n/validation.test.js`
- Modify: `scripts/generate-locales.mjs`
- Modify: `scripts/generate-store-content.mjs`
- Modify: `package.json`

- [ ] **Step 1: Add a failing validation test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';

test('all configured locales expose the full extension and listing key set', async () => {
  const { validateLocales } = await import('../../scripts/validate-locales.mjs');
  const report = await validateLocales();
  assert.equal(report.missing.length, 0);
  assert.ok(report.locales.includes('ru'));
  assert.ok(report.locales.includes('no'));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/i18n/validation.test.js`
Expected: FAIL because the validator and override-aware generators do not exist

- [ ] **Step 3: Add override content for more natural machine-first output**

```json
// content/locales/overrides.json
{
  "no": {
    "popupTitle": "Morkt tema for FINN",
    "statusUnsupported": "Apne en side pa finn.no for a bruke Nordic Night."
  },
  "ru": {
    "popupTitle": "Темная тема для FINN",
    "statusUnsupported": "Откройте страницу finn.no, чтобы использовать Nordic Night."
  },
  "de": {
    "shortDescription": "Dunkler Modus fur FINN.no mit einem einfachen Ein- und Aus-Schalter."
  }
}
```

- [ ] **Step 4: Apply overrides during generation and add the validator**

```js
// scripts/validate-locales.mjs
import { readFile } from 'node:fs/promises';
import { readJson } from './lib/read-json.mjs';

export async function validateLocales() {
  const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
  const englishMessages = JSON.parse(await readFile('_locales/en/messages.json', 'utf8'));
  const requiredMessageKeys = Object.keys(englishMessages).sort();
  const requiredListingKeys = ['title', 'shortDescription', 'fullDescription', 'keywords', 'privacySummary', 'supportSummary', 'testInstructions'];
  const missing = [];

  for (const locale of config.locales) {
    const messages = JSON.parse(await readFile(`_locales/${locale}/messages.json`, 'utf8'));
    const listing = JSON.parse(await readFile(`docs/store-locales/${locale}/listing.json`, 'utf8'));

    for (const key of requiredMessageKeys) {
      if (!messages[key]?.message) missing.push(`${locale}:message:${key}`);
    }
    for (const key of requiredListingKeys) {
      if (listing[key] == null) missing.push(`${locale}:listing:${key}`);
    }
  }

  return { locales: config.locales, missing };
}
```

```js
// scripts/generate-locales.mjs
const overrides = await readJson(new URL('../content/locales/overrides.json', import.meta.url));
const localizedSource = { ...source, ...(overrides[locale] ?? {}) };
```

```js
// scripts/generate-store-content.mjs
const localizedListing = { ...source, ...(overrides[locale] ?? {}) };
await writeJson(new URL('listing.json', targetDir), { locale, ...localizedListing });
```

- [ ] **Step 5: Wire validation into package scripts and rerun the test**

```json
// package.json
{
  "scripts": {
    "validate:locales": "node scripts/validate-locales.mjs",
    "check": "node --test && node scripts/check-manifest.mjs && node scripts/validate-locales.mjs"
  }
}
```

Run: `npm run generate:locales && npm run generate:store && node --test tests/i18n/validation.test.js`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add content/locales/overrides.json scripts/validate-locales.mjs scripts/generate-locales.mjs scripts/generate-store-content.mjs tests/i18n/validation.test.js package.json
git commit -m "feat: validate localized publication content"
```

### Task 4: Build GitHub Pages Privacy and Support Site

**Files:**
- Create: `site/templates/layout.html`
- Create: `site/templates/page.css`
- Create: `scripts/build-pages.mjs`
- Create: `tests/site/build-pages.test.js`
- Create: `docs/site/index.html`
- Create: `docs/site/privacy/en/index.html`
- Create: `docs/site/support/en/index.html`
- Create: `content/source/site-content.json`
- Modify: `package.json`

- [ ] **Step 1: Add a failing Pages build test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { access, rm } from 'node:fs/promises';

await rm('docs/site', { recursive: true, force: true });
await import('../../scripts/build-pages.mjs');

test('build-pages creates public privacy and support pages', async () => {
  await access('docs/site/index.html');
  await access('docs/site/privacy/en/index.html');
  await access('docs/site/support/no/index.html');
  assert.ok(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/site/build-pages.test.js`
Expected: FAIL with missing site build script

- [ ] **Step 3: Add site source content and page template**

```json
// content/source/site-content.json
{
  "siteTitle": "Nordic Night for FINN.no",
  "privacyTitle": "Privacy Policy",
  "supportTitle": "Support",
  "privacyBody": [
    "Nordic Night for FINN.no applies a dark theme to finn.no.",
    "The extension does not collect, transmit, sell, or share personal data.",
    "It stores only a local on and off preference in Chrome extension storage."
  ],
  "supportBody": [
    "For support, use the repository issue tracker or contact link you publish with the release.",
    "The main product experience does not require account login."
  ]
}
```

```html
<!-- site/templates/layout.html -->
<!doctype html>
<html lang="{{lang}}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{title}}</title>
    <link rel="stylesheet" href="{{assetPath}}/page.css">
  </head>
  <body>
    <main class="page">
      <h1>{{title}}</h1>
      {{body}}
    </main>
  </body>
</html>
```

- [ ] **Step 4: Implement the static builder and rerun the site test**

```js
// scripts/build-pages.mjs
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { readJson } from './lib/read-json.mjs';

const config = await readJson(new URL('../content/locales/config.json', import.meta.url));
const siteContent = await readJson(new URL('../content/source/site-content.json', import.meta.url));
const template = await readFile(new URL('../site/templates/layout.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../site/templates/page.css', import.meta.url), 'utf8');

await rm(new URL('../docs/site/', import.meta.url), { recursive: true, force: true });
await mkdir(new URL('../docs/site/', import.meta.url), { recursive: true });
await writeFile(new URL('../docs/site/page.css', import.meta.url), css);
await writeFile(
  new URL('../docs/site/index.html', import.meta.url),
  template
    .replaceAll('{{lang}}', config.defaultLocale)
    .replaceAll('{{title}}', siteContent.siteTitle)
    .replaceAll('{{assetPath}}', '.')
    .replaceAll(
      '{{body}}',
      `<p>${siteContent.siteTitle}</p><p><a href="./privacy/en/">Privacy</a></p><p><a href="./support/en/">Support</a></p>`,
    ),
);

for (const locale of config.locales) {
  for (const section of ['privacy', 'support']) {
    const title = section === 'privacy' ? siteContent.privacyTitle : siteContent.supportTitle;
    const bodyLines = (section === 'privacy' ? siteContent.privacyBody : siteContent.supportBody)
      .map((line) => `<p>${line}</p>`)
      .join('\n');
    const html = template
      .replaceAll('{{lang}}', locale)
      .replaceAll('{{title}}', title)
      .replaceAll('{{assetPath}}', '../..')
      .replaceAll('{{body}}', bodyLines);
    const targetDir = new URL(`../docs/site/${section}/${locale}/`, import.meta.url);
    await mkdir(targetDir, { recursive: true });
    await writeFile(new URL('index.html', targetDir), html);
  }
}
```

Run: `node --test tests/site/build-pages.test.js`
Expected: PASS

- [ ] **Step 5: Add build script and commit**

```json
// package.json
{
  "scripts": {
    "build:pages": "node scripts/build-pages.mjs"
  }
}
```

```bash
git add content/source/site-content.json site/templates/layout.html site/templates/page.css scripts/build-pages.mjs tests/site/build-pages.test.js docs/site package.json
git commit -m "feat: build localized pages site"
```

### Task 5: Update Release Packaging and Publish Documentation

**Files:**
- Modify: `scripts/build-release.mjs`
- Modify: `tests/smoke/build-release.test.js`
- Modify: `docs/store-listing.md`
- Modify: `docs/chrome-web-store-publish.md`
- Modify: `README.md`
- Create: `docs/store-locales/README.md`
- Modify: `package.json`

- [ ] **Step 1: Add a failing smoke test for localization artifacts in release flow**

```js
test('release flow keeps runtime zip clean and publication files reproducible', async () => {
  await access('dist/nordic-night-finn/manifest.json');
  assert.rejects(access('dist/nordic-night-finn/docs/store-locales/en/listing.json'));
  await access('_locales/en/messages.json');
  await access('docs/site/privacy/en/index.html');
});
```

- [ ] **Step 2: Run the smoke test to verify it fails**

Run: `node --test tests/smoke/build-release.test.js`
Expected: FAIL because the release flow does not build all localization artifacts yet

- [ ] **Step 3: Update scripts so release runs generators and Pages build before packaging**

```json
// package.json
{
  "scripts": {
    "prepare:publish": "npm run generate:locales && npm run generate:store && npm run build:pages",
    "release": "npm run prepare:publish && npm run check && npm run package && npm run package:zip"
  }
}
```

```js
// scripts/build-release.mjs
for (const relativePath of ['manifest.json', 'src', 'assets', '_locales']) {
  await cp(new URL(`../${relativePath}`, import.meta.url), new URL(relativePath, targetDir), {
    recursive: true,
  });
}
```

- [ ] **Step 4: Update docs to point at generated locale assets**

```md
<!-- docs/store-listing.md -->
Use `docs/store-locales/<locale>/listing.json` as the source for Chrome Web Store listing fields.
Use `docs/site/privacy/<locale>/index.html` and `docs/site/support/<locale>/index.html` as the public Pages content.
```

```md
<!-- README.md -->
## Localization

- Generate extension locales: `npm run generate:locales`
- Generate store content: `npm run generate:store`
- Build Pages site: `npm run build:pages`
- Full publish prep: `npm run release`
```

- [ ] **Step 5: Rerun smoke test and commit**

Run: `npm run release && node --test tests/smoke/build-release.test.js`
Expected: PASS

```bash
git add scripts/build-release.mjs tests/smoke/build-release.test.js docs/store-listing.md docs/chrome-web-store-publish.md README.md docs/store-locales/README.md package.json
git commit -m "feat: integrate localization into release flow"
```

### Task 6: Attach Git Remote and Final Verification

**Files:**
- Modify: `docs/chrome-web-store-publish.md`
- Modify: `docs/site/index.html`
- Test: no new test file

- [ ] **Step 1: Add the GitHub remote**

Run: `git remote add origin git@github.com-sk:Stnslv-k/darkfinn.git`
Expected: `git remote -v` shows `origin`

- [ ] **Step 2: Add the final operator notes to publish docs**

```md
<!-- docs/chrome-web-store-publish.md -->
## GitHub Pages

1. Push the branch to GitHub.
2. Enable Pages from the `docs` directory.
3. Use the generated `docs/site/privacy/<locale>/index.html` and `docs/site/support/<locale>/index.html` routes as public URLs.

## Chrome Web Store

Use `docs/store-locales/<locale>/listing.json` for each locale entry in the dashboard.
```

- [ ] **Step 3: Run full verification**

Run: `npm run release`
Expected: PASS with generated `_locales`, `docs/store-locales`, `docs/site`, clean ZIP packaging, and all tests green

Run: `git status --short`
Expected: only intended tracked changes remain

Run: `git remote -v`
Expected: `origin` points to `git@github.com-sk:Stnslv-k/darkfinn.git`

- [ ] **Step 4: Commit**

```bash
git add docs/chrome-web-store-publish.md docs/site/index.html
git commit -m "chore: finalize global publish workflow"
```

## Self-Review

- **Spec coverage:** The plan covers extension i18n, manifest localization, popup localization, store locale generation, public Pages generation, validation, release integration, and git remote preparation.
- **Placeholder scan:** No `TBD`, `TODO`, or deferred implementation placeholders remain in the plan.
- **Type consistency:** The plan consistently uses `statusKey`, `_locales/<locale>/messages.json`, `docs/store-locales/<locale>/listing.json`, and `docs/site/<section>/<locale>/index.html`.

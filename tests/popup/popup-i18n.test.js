import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

function createNode(name) {
  return {
    checked: false,
    dataset: { i18n: name },
    disabled: false,
    listeners: {},
    setAttribute(key, value) {
      this[key] = value;
    },
    addEventListener(type, handler) {
      this.listeners[type] = handler;
    },
    textContent: '',
  };
}

test('popup js hydrates static copy and renders localized status text', async () => {
  const html = await readFile(new URL('../../src/popup/popup.html', import.meta.url), 'utf8');

  assert.match(html, /id="theme-toggle"/);
  assert.match(html, /id="status"/);
  for (const key of ['popupEyebrow', 'popupTitle', 'popupToggleLabel', 'statusChecking']) {
    assert.match(html, new RegExp(`data-i18n="${key}"`));
  }

  const previousDocument = globalThis.document;
  const previousChrome = globalThis.chrome;

  const nodes = {
    eyebrow: createNode('popupEyebrow'),
    status: createNode('statusChecking'),
    title: createNode('popupTitle'),
    toggleLabel: createNode('popupToggleLabel'),
  };
  const toggle = createNode(null);
  const calls = [];

  globalThis.document = {
    querySelector(selector) {
      if (selector === '#theme-toggle') return toggle;
      if (selector === '#status') return nodes.status;
      return null;
    },
    querySelectorAll(selector) {
      if (selector === '[data-i18n]') {
        return [nodes.eyebrow, nodes.title, nodes.toggleLabel, nodes.status];
      }
      return [];
    },
    title: '',
  };
  globalThis.chrome = {
    i18n: {
      getMessage(key) {
        return `i18n:${key}`;
      },
    },
    runtime: {
      async sendMessage(message) {
        calls.push(message);
        return { url: 'https://www.finn.no/', enabled: false };
      },
    },
  };

  try {
    const popupModuleUrl = new URL('../../src/popup/popup.js', import.meta.url);
    popupModuleUrl.search = `t=${Date.now()}`;
    await import(popupModuleUrl);

    assert.equal(nodes.eyebrow.textContent, 'i18n:popupEyebrow');
    assert.equal(nodes.title.textContent, 'i18n:popupTitle');
    assert.equal(nodes.toggleLabel.textContent, 'i18n:popupToggleLabel');
    assert.equal(nodes.status.textContent, 'i18n:statusDisabled');
    assert.equal(globalThis.document.title, 'i18n:popupEyebrow');
    assert.equal(toggle['aria-label'], 'i18n:popupToggleAriaLabel');
    assert.deepEqual(calls, [{ type: 'popup:get-state' }]);
  } finally {
    globalThis.document = previousDocument;
    globalThis.chrome = previousChrome;
  }
});

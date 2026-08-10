import { getDbaScopeKey, isSupportedDbaUrl } from '../shared/site-scope.js';
import { STORAGE_KEY, readScopeEnabled, writeScopeEnabled } from '../shared/storage.js';
import {
  registerThemeContentScripts,
  syncThemeForTab,
  unregisterThemeContentScripts,
} from './theme-controller.js';

async function getStoredEnabled() {
  const snapshot = await chrome.storage.local.get(STORAGE_KEY);
  return readScopeEnabled(snapshot, getDbaScopeKey());
}

async function setStoredEnabled(enabled) {
  const snapshot = await chrome.storage.local.get(STORAGE_KEY);
  const nextState = writeScopeEnabled(snapshot, getDbaScopeKey(), enabled);
  await chrome.storage.local.set(nextState);
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });

  return tab ?? null;
}

async function getOpenDbaTabs() {
  const tabs = await chrome.tabs.query({});
  return tabs.filter((tab) => isSupportedDbaUrl(tab.url ?? tab.pendingUrl ?? ''));
}

async function syncDeclarativeThemeRegistration(enabled) {
  if (enabled) {
    await registerThemeContentScripts();
    return;
  }

  await unregisterThemeContentScripts();
}

async function syncOpenDbaTabs(enabled) {
  const tabs = await getOpenDbaTabs();
  await Promise.all(tabs.map((tab) => syncThemeForTab(tab, enabled)));
}

async function buildPopupState() {
  const tab = await getActiveTab();
  const url = tab?.url ?? tab?.pendingUrl ?? '';
  const enabled = await getStoredEnabled();

  return {
    enabled,
    supported: isSupportedDbaUrl(url),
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
      const enabled = Boolean(message.enabled);
      await setStoredEnabled(enabled);
      await syncDeclarativeThemeRegistration(enabled);
      await syncOpenDbaTabs(enabled);
      sendResponse(await buildPopupState());
    }
  })();

  return true;
});

async function restoreThemeRegistration() {
  await syncDeclarativeThemeRegistration(await getStoredEnabled());
}

chrome.runtime.onInstalled.addListener(() => {
  void restoreThemeRegistration();
});

chrome.runtime.onStartup.addListener(() => {
  void restoreThemeRegistration();
});

void restoreThemeRegistration();

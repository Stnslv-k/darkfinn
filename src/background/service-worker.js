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

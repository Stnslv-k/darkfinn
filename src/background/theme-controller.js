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

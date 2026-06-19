import { isSupportedFinnUrl } from '../shared/site-scope.js';

export const THEME_CSS_FILES = [
  'src/theme/tokens.css',
  'src/theme/base.css',
  'src/theme/overrides.css',
];

export const APPLY_ROOT_FILE = 'src/content/apply-theme-root.js';
export const REMOVE_ROOT_FILE = 'src/content/remove-theme-root.js';

async function applyThemeToTarget(target, scripting = chrome.scripting) {
  await scripting.removeCSS({
    target,
    files: THEME_CSS_FILES,
  }).catch(() => {});

  await scripting.insertCSS({
    target,
    files: THEME_CSS_FILES,
  });

  await scripting.executeScript({
    target,
    files: [APPLY_ROOT_FILE],
  });
}

async function removeThemeFromTarget(target, scripting = chrome.scripting) {
  await scripting.removeCSS({
    target,
    files: THEME_CSS_FILES,
  }).catch(() => {});

  await scripting.executeScript({
    target,
    files: [REMOVE_ROOT_FILE],
  });
}

export async function applyTheme(tabId, scripting = chrome.scripting) {
  await applyThemeToTarget({ tabId, allFrames: true }, scripting);
}

export async function applyThemeToFrame(tabId, frameId, scripting = chrome.scripting) {
  await applyThemeToTarget({ tabId, frameIds: [frameId] }, scripting);
}

export async function removeTheme(tabId, scripting = chrome.scripting) {
  await removeThemeFromTarget({ tabId, allFrames: true }, scripting);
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

export function getMessage(key) {
  return chrome.i18n.getMessage(key) || key;
}

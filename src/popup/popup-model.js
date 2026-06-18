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

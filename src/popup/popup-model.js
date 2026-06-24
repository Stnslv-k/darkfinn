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

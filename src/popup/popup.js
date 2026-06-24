import { getMessage } from '../shared/i18n.js';
import { derivePopupState } from './popup-model.js';

const toggle = document.querySelector('#theme-toggle');
const status = document.querySelector('#status');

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

async function requestState() {
  return chrome.runtime.sendMessage({ type: 'popup:get-state' });
}

async function updateState(enabled) {
  return chrome.runtime.sendMessage({ type: 'popup:set-enabled', enabled });
}

hydrateStaticCopy();
const initial = await requestState();
render(derivePopupState(initial));

toggle.addEventListener('change', async () => {
  const next = await updateState(toggle.checked);
  render(derivePopupState(next));
});

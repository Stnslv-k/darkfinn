import { derivePopupState } from './popup-model.js';

const toggle = document.querySelector('#theme-toggle');
const status = document.querySelector('#status');

function render(viewState) {
  toggle.checked = viewState.checked;
  toggle.disabled = viewState.disabled;
  status.textContent = viewState.statusText;
}

async function requestState() {
  return chrome.runtime.sendMessage({ type: 'popup:get-state' });
}

async function updateState(enabled) {
  return chrome.runtime.sendMessage({ type: 'popup:set-enabled', enabled });
}

const initial = await requestState();
render(derivePopupState(initial));

toggle.addEventListener('change', async () => {
  const next = await updateState(toggle.checked);
  render(derivePopupState(next));
});

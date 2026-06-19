const HOST_MARKER = 'data-nordic-night-host';
const OBSERVER_KEY = '__nordicNightShadowObserver';
const VARIABLE_PREFIXES = ['--nn-', '--w-'];

window[OBSERVER_KEY]?.disconnect();
delete window[OBSERVER_KEY];

for (const host of document.querySelectorAll(`[${HOST_MARKER}]`)) {
  for (const propertyName of [...host.style]) {
    if (VARIABLE_PREFIXES.some((prefix) => propertyName.startsWith(prefix))) {
      host.style.removeProperty(propertyName);
    }
  }

  host.style.removeProperty('color-scheme');
  host.removeAttribute(HOST_MARKER);
}

document.documentElement.removeAttribute('data-nordic-night');

const HOST_MARKER = 'data-nordic-night-host';
const OBSERVER_KEY = '__nordicNightShadowObserver';
const MIRRORED_VARIABLE_NAMES = [
  '--nn-accent',
  '--nn-accent-strong',
  '--nn-border',
  '--nn-border-strong',
  '--nn-canvas',
  '--nn-focus',
  '--nn-info-bg',
  '--nn-info-border',
  '--nn-info-text',
  '--nn-negative-bg',
  '--nn-negative-border',
  '--nn-negative-text',
  '--nn-positive-bg',
  '--nn-positive-border',
  '--nn-positive-text',
  '--nn-shadow-l',
  '--nn-shadow-m',
  '--nn-shadow-s',
  '--nn-surface-0',
  '--nn-surface-1',
  '--nn-surface-2',
  '--nn-surface-3',
  '--nn-text',
  '--nn-text-muted',
  '--nn-text-soft',
  '--nn-warning-bg',
  '--nn-warning-border',
  '--nn-warning-text',
  '--w-color-avatar-background',
  '--w-color-avatar-icon',
  '--w-color-badge-info-background',
  '--w-color-badge-negative-background',
  '--w-color-badge-neutral-background',
  '--w-color-badge-positive-background',
  '--w-color-badge-sponsored-background',
  '--w-color-badge-warning-background',
  '--w-color-button-pill-background-active',
  '--w-color-button-pill-background-hover',
  '--w-color-buttongroup-utility-background-hover',
  '--w-color-buttongroup-utility-background-selected',
  '--w-color-buttongroup-utility-border',
  '--w-color-buttongroup-utility-border-selected',
  '--w-color-callout-background',
  '--w-color-callout-border',
  '--w-color-card-default-background',
  '--w-color-pill-suggestion-background',
  '--w-color-pill-suggestion-background-active',
  '--w-color-pill-suggestion-background-hover',
  '--w-color-switch-handle-background',
  '--w-color-switch-handle-background-hover',
  '--w-color-switch-track-background',
  '--w-color-switch-track-background-hover',
  '--w-color-switch-track-border',
  '--w-color-switch-track-border-hover',
  '--w-color-tooltip-background-static',
  '--w-s-color-background',
  '--w-s-color-background-active',
  '--w-s-color-background-disabled',
  '--w-s-color-background-disabled-subtle',
  '--w-s-color-background-hover',
  '--w-s-color-background-info-subtle',
  '--w-s-color-background-info-subtle-active',
  '--w-s-color-background-info-subtle-hover',
  '--w-s-color-background-inverted',
  '--w-s-color-background-negative-subtle',
  '--w-s-color-background-negative-subtle-active',
  '--w-s-color-background-negative-subtle-hover',
  '--w-s-color-background-positive-subtle',
  '--w-s-color-background-positive-subtle-active',
  '--w-s-color-background-positive-subtle-hover',
  '--w-s-color-background-primary',
  '--w-s-color-background-primary-active',
  '--w-s-color-background-primary-hover',
  '--w-s-color-background-secondary',
  '--w-s-color-background-secondary-active',
  '--w-s-color-background-secondary-hover',
  '--w-s-color-background-selected',
  '--w-s-color-background-selected-active',
  '--w-s-color-background-selected-hover',
  '--w-s-color-background-subtle',
  '--w-s-color-background-subtle-active',
  '--w-s-color-background-subtle-hover',
  '--w-s-color-background-warning-subtle',
  '--w-s-color-background-warning-subtle-active',
  '--w-s-color-background-warning-subtle-hover',
  '--w-s-color-border',
  '--w-s-color-border-active',
  '--w-s-color-border-disabled',
  '--w-s-color-border-focus',
  '--w-s-color-border-hover',
  '--w-s-color-border-info-subtle',
  '--w-s-color-border-info-subtle-active',
  '--w-s-color-border-info-subtle-hover',
  '--w-s-color-border-negative-subtle',
  '--w-s-color-border-negative-subtle-active',
  '--w-s-color-border-negative-subtle-hover',
  '--w-s-color-border-positive-subtle',
  '--w-s-color-border-positive-subtle-active',
  '--w-s-color-border-positive-subtle-hover',
  '--w-s-color-border-primary',
  '--w-s-color-border-primary-active',
  '--w-s-color-border-primary-hover',
  '--w-s-color-border-secondary',
  '--w-s-color-border-secondary-active',
  '--w-s-color-border-secondary-hover',
  '--w-s-color-border-selected',
  '--w-s-color-border-selected-active',
  '--w-s-color-border-selected-hover',
  '--w-s-color-border-strong',
  '--w-s-color-border-strong-hover',
  '--w-s-color-border-warning-subtle',
  '--w-s-color-border-warning-subtle-active',
  '--w-s-color-border-warning-subtle-hover',
  '--w-s-color-icon',
  '--w-s-color-icon-active',
  '--w-s-color-icon-disabled',
  '--w-s-color-icon-hover',
  '--w-s-color-icon-inverted',
  '--w-s-color-icon-inverted-active',
  '--w-s-color-icon-inverted-hover',
  '--w-s-color-icon-primary',
  '--w-s-color-icon-secondary',
  '--w-s-color-icon-selected',
  '--w-s-color-icon-selected-active',
  '--w-s-color-icon-selected-hover',
  '--w-s-color-icon-static',
  '--w-s-color-icon-subtle',
  '--w-s-color-icon-subtle-hover',
  '--w-s-color-surface-elevated-100',
  '--w-s-color-surface-elevated-100-active',
  '--w-s-color-surface-elevated-100-hover',
  '--w-s-color-surface-elevated-200',
  '--w-s-color-surface-elevated-200-active',
  '--w-s-color-surface-elevated-200-hover',
  '--w-s-color-surface-elevated-300',
  '--w-s-color-surface-elevated-300-active',
  '--w-s-color-surface-elevated-300-hover',
  '--w-s-color-surface-sunken',
  '--w-s-color-text',
  '--w-s-color-text-inverted',
  '--w-s-color-text-inverted-static',
  '--w-s-color-text-inverted-subtle',
  '--w-s-color-text-link',
  '--w-s-color-text-negative',
  '--w-s-color-text-placeholder',
  '--w-s-color-text-positive',
  '--w-s-color-text-static',
  '--w-s-color-text-subtle',
  '--w-s-shadow-surface-elevated-100',
  '--w-s-shadow-surface-elevated-100-active',
  '--w-s-shadow-surface-elevated-100-hover',
  '--w-s-shadow-surface-elevated-200',
  '--w-s-shadow-surface-elevated-200-active',
  '--w-s-shadow-surface-elevated-200-hover',
  '--w-s-shadow-surface-elevated-300',
  '--w-s-shadow-surface-elevated-300-active',
  '--w-s-shadow-surface-elevated-300-hover',
  '--w-shadow-l',
  '--w-shadow-m',
  '--w-shadow-s',
  '--w-shadow-slider',
  '--w-shadow-slider-handle-active',
  '--w-shadow-slider-handle-hover',
  '--w-shadow-xl',
];
const PRIORITY_SHADOW_HOSTS = new Set([
  'finn-topbar',
  'finn-footer',
  'podium-layout',
]);
const SHADOW_HOST_TAG_PATTERN = /^(FINN-|PODIUM-|RECOMMERCE-)/;

function shouldMirrorThemeToHost(node) {
  if (!(node instanceof HTMLElement) || !node.shadowRoot) {
    return false;
  }

  if (
    PRIORITY_SHADOW_HOSTS.has(node.tagName.toLowerCase()) ||
    SHADOW_HOST_TAG_PATTERN.test(node.tagName)
  ) {
    return true;
  }

  return Boolean(
    node.shadowRoot.querySelector(
      'link[href*="@warp-ds"], link[href*="assets.finn.no/pkg/"], link[href*="assets.dba.dk/pkg/"]',
    ),
  );
}

function syncThemeVariablesToHost(host) {
  const rootStyles = getComputedStyle(document.documentElement);

  for (const propertyName of MIRRORED_VARIABLE_NAMES) {
    host.style.setProperty(propertyName, rootStyles.getPropertyValue(propertyName));
  }

  host.style.setProperty('color-scheme', 'dark');
  host.setAttribute(HOST_MARKER, 'on');
}

function walkThemeableHosts(rootNode) {
  if (!(rootNode instanceof Element)) {
    return;
  }

  if (shouldMirrorThemeToHost(rootNode)) {
    syncThemeVariablesToHost(rootNode);
  }

  for (const node of rootNode.querySelectorAll('*')) {
    if (shouldMirrorThemeToHost(node)) {
      syncThemeVariablesToHost(node);
    }
  }
}

document.documentElement.setAttribute('data-nordic-night', 'on');
walkThemeableHosts(document.documentElement);

window[OBSERVER_KEY]?.disconnect();
window[OBSERVER_KEY] = new MutationObserver((mutations) => {
  for (const mutation of mutations) {
    for (const node of mutation.addedNodes) {
      walkThemeableHosts(node);
    }
  }
});

window[OBSERVER_KEY].observe(document.documentElement, {
  childList: true,
  subtree: true,
});

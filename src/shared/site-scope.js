const FINN_HOST_PATTERN = /(^|\.)finn\.no$/i;

export function normalizeUrl(rawUrl) {
  try {
    return new URL(rawUrl);
  } catch {
    return null;
  }
}

export function isSupportedFinnUrl(rawUrl) {
  const url = normalizeUrl(rawUrl);
  return Boolean(url && url.protocol === 'https:' && FINN_HOST_PATTERN.test(url.hostname));
}

export function getFinnScopeKey() {
  return 'finn.no';
}

const DBA_HOST_PATTERN = /(^|\.)dba\.dk$/i;

export function normalizeUrl(rawUrl) {
  try {
    return new URL(rawUrl);
  } catch {
    return null;
  }
}

export function isSupportedDbaUrl(rawUrl) {
  const url = normalizeUrl(rawUrl);
  return Boolean(url && url.protocol === 'https:' && DBA_HOST_PATTERN.test(url.hostname));
}

export function getDbaScopeKey() {
  return 'dba.dk';
}

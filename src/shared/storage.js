export const STORAGE_KEY = 'enabledByScope';

export function createDefaultStorageState() {
  return {
    [STORAGE_KEY]: {},
  };
}

export function readScopeEnabled(snapshot, scopeKey) {
  return Boolean(snapshot?.[STORAGE_KEY]?.[scopeKey]);
}

export function writeScopeEnabled(snapshot, scopeKey, enabled) {
  const current = snapshot?.[STORAGE_KEY] ?? {};

  return {
    [STORAGE_KEY]: {
      ...current,
      [scopeKey]: enabled,
    },
  };
}

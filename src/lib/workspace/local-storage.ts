export function scopedStorage(storage: Storage, scope: string | null): Storage {
  if (!scope) return storage;
  const prefix = `sauce.account.${scope}.`;
  const keys = () =>
    Array.from({ length: storage.length }, (_, i) => storage.key(i)!).filter(
      (k) => k?.startsWith(prefix),
    );
  return {
    get length() {
      return keys().length;
    },
    key: (i) => keys()[i]?.slice(prefix.length) ?? null,
    getItem: (key) => storage.getItem(prefix + key),
    setItem: (key, value) => storage.setItem(prefix + key, value),
    removeItem: (key) => storage.removeItem(prefix + key),
    clear: () => keys().forEach((k) => storage.removeItem(k)),
  };
}
let scope: string | null = null;
export const currentWorkspaceId = () => scope;
export function setWorkspaceId(id: string | null) {
  scope = id;
}

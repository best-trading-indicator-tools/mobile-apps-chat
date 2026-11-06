'use client';
import { useSyncExternalStore } from 'react';
import { AppProfileLibrary, EMPTY_APPS } from '@/lib/app-profile-library';
import { currentWorkspaceId, scopedStorage } from '@/lib/workspace/local-storage';
import { workspaceFetch } from '@/lib/workspace/client';
import { ProductSync } from '@/lib/workspace/product-sync';
let library: AppProfileLibrary | null = null;
let sync: ProductSync | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
export function getProductSync() { return sync; }
export function resetAppProfiles(notify: (message: string) => void) {
  if (sync) sync.closed = true;
  library = null; sync = null;
  const lib = getAppProfiles(), id = currentWorkspaceId();
  if (id) {
    try { sync = new ProductSync(lib, scopedStorage(window.localStorage, id), (url, init) => workspaceFetch(url, init, id), notify, async work => { if (navigator.locks) await navigator.locks.request(`sauce-products-${id}`, async () => { await work(); }); else await work(); }); void sync.refresh(); }
    catch { notify('Browser storage is unavailable. Your cloud products are not loaded.'); }
  }
  emit();
}
export function getAppProfiles() {
  if (!library) {
    let storage: Storage | null = null;
    try { storage = scopedStorage(window.localStorage, currentWorkspaceId()); } catch { /* library shows storage warning */ }
    library = new AppProfileLibrary(storage, (id, profile) => sync?.changed(id, profile)); library.subscribe(emit);
  }
  return library;
}
if (typeof window !== 'undefined') window.addEventListener('storage', e => {
  if (currentWorkspaceId()) { const prefix = `sauce.account.${currentWorkspaceId()}.`; if (e.key?.startsWith(prefix)) { const key = e.key.slice(prefix.length); library?.receive(key, e.newValue); if (key.startsWith('sauce.pending.')) void sync?.refresh(); } return; }
  library?.receive(e.key, e.newValue);
});
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const read = () => getAppProfiles().getSnapshot();
export function useAppProfiles() { return useSyncExternalStore(subscribe, read, () => EMPTY_APPS); }
export type OpenAppsOptions = { id?: string; quickSelect?: boolean; onSelect?: (id: string | null) => void };
export function openAppProfiles(options?: OpenAppsOptions) { window.dispatchEvent(new CustomEvent('sauce:open-apps', { detail: options })); }

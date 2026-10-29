'use client';
import { useSyncExternalStore } from 'react';
import { AppProfileLibrary, EMPTY_APPS } from '@/lib/app-profile-library';
let library: AppProfileLibrary | null = null;
export function getAppProfiles() {
  if (!library) {
    let storage: Storage | null = null;
    try { storage = window.localStorage; } catch { /* Explicit storage warning comes from the library. */ }
    library = new AppProfileLibrary(storage);
    window.addEventListener('storage', e => library?.receive(e.key, e.newValue));
  }
  return library;
}
const subscribe = (listener: () => void) => getAppProfiles().subscribe(listener);
const read = () => getAppProfiles().getSnapshot();
export function useAppProfiles() { return useSyncExternalStore(subscribe, read, () => EMPTY_APPS); }
export type OpenAppsOptions = { id?: string; quickSelect?: boolean; onSelect?: (id: string | null) => void };
export function openAppProfiles(options?: OpenAppsOptions) { window.dispatchEvent(new CustomEvent('sauce:open-apps', { detail: options })); }

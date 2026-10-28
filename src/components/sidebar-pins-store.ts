"use client";

import { useCallback, useSyncExternalStore } from 'react';
import { EMPTY_SIDEBAR_PINS, SidebarPins } from '@/lib/sidebar-pins';

let pins: SidebarPins | null = null;
export function getSidebarPins(slugs: string[]) {
  if (!pins) {
    let storage: Storage | null = null;
    try { storage = window.localStorage; } catch { /* Keep preferences in tab memory. */ }
    pins = new SidebarPins(storage, slugs);
    window.addEventListener('storage', event => {
      if (event.storageArea === storage) pins?.receive(event.key, event.newValue);
    });
  }
  return pins;
}

export function useSidebarPins(slugs: string[]) {
  const subscribe = useCallback((listener: () => void) => getSidebarPins(slugs).subscribe(listener), [slugs]);
  const read = useCallback(() => getSidebarPins(slugs).getSnapshot(), [slugs]);
  return useSyncExternalStore(subscribe, read, () => EMPTY_SIDEBAR_PINS);
}

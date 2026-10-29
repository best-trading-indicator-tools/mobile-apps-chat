"use client";

import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'sauce.dossier-expanded.v1';
const listeners = new Set<() => void>();
let expanded: boolean | null = null;

function read() {
  if (expanded !== null) return expanded;
  try { expanded = localStorage.getItem(STORAGE_KEY) !== 'false'; } catch { expanded = true; }
  return expanded;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) { expanded = null; listener(); }
  };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(listener); window.removeEventListener('storage', onStorage); };
}

function setExpanded(value: boolean) {
  expanded = value;
  try { localStorage.setItem(STORAGE_KEY, String(value)); } catch { /* The toggle still works in this tab. */ }
  listeners.forEach(listener => listener());
}

export function useDossierPanel() {
  return [useSyncExternalStore(subscribe, read, () => true), setExpanded] as const;
}

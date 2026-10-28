"use client";
import { useSyncExternalStore } from "react";
import { PersonaFilterState } from "@/lib/persona-filter-state";
import { DEFAULT_PERSONA_FILTERS } from "@/lib/persona-discovery";

let store: PersonaFilterState | null = null;
export function getPersonaFilters(): PersonaFilterState {
  if (!store) {
    let storage: Storage | null = null;
    try { storage = window.sessionStorage; } catch { /* Tab memory fallback. */ }
    store = new PersonaFilterState(storage);
  }
  return store;
}
const subscribe = (listener: () => void) => getPersonaFilters().subscribe(listener);
const read = () => getPersonaFilters().getSnapshot();
export function usePersonaFilters() {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_PERSONA_FILTERS);
}

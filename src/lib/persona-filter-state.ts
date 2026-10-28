import { DEFAULT_PERSONA_FILTERS, normalizePersonaFilters, type PersonaFilters } from "./persona-discovery";

type FilterStorage = Pick<Storage, "getItem" | "setItem">;
export const PERSONA_FILTER_KEY = "sauce.persona-filters.v1";
export class PersonaFilterState {
  private value: PersonaFilters = DEFAULT_PERSONA_FILTERS;
  private listeners = new Set<() => void>();
  constructor(private storage: FilterStorage | null) {
    try {
      const saved = JSON.parse(storage?.getItem(PERSONA_FILTER_KEY) || "{}");
      this.value = normalizePersonaFilters({ ...saved, q: "" });
    } catch { /* Invalid or blocked storage: keep the default filters. */ }
  }
  getSnapshot = () => this.value;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  update = (change: Partial<PersonaFilters>) => {
    this.value = normalizePersonaFilters({ ...this.value, ...change });
    try {
      const { topic, product, kind, sort } = this.value;
      // Keep history searches in tab memory only; save only filter preferences.
      this.storage?.setItem(PERSONA_FILTER_KEY, JSON.stringify({ topic, product, kind, sort }));
    } catch { /* Filters still work in memory if browser storage is unavailable. */ }
    this.listeners.forEach(listener => listener());
  };
  reset = () => this.update(DEFAULT_PERSONA_FILTERS);
}

import type { Conversation } from './chat-history';

export type SidebarPin = { kind: 'persona'; slug: string } | { kind: 'chat'; slug: string; id: string };
export type SidebarPinsSnapshot = { items: SidebarPin[]; ready: boolean; error: string | null };
type PinStorage = Pick<Storage, 'getItem' | 'setItem'>;
export const SIDEBAR_PINS_KEY = 'sauce.sidebar-pins.v1';
export const EMPTY_SIDEBAR_PINS: SidebarPinsSnapshot = { items: [], ready: false, error: null };
const SAVE_WARNING = 'Pins could not be saved in this browser. Your order will last only in this tab.';

export function sidebarPinKey(pin: SidebarPin): string {
  return pin.kind === 'persona' ? `persona:${pin.slug}` : `chat:${pin.slug}:${pin.id}`;
}

// Deleted chat pins remain stored so restoring a chat also restores its place.
// Titles and messages come from current history, never a stale copy in preferences.
export function availableSidebarPins(items: SidebarPin[], slugs: Set<string>, chats: Conversation[]) {
  return items.filter(pin => slugs.has(pin.slug) && (pin.kind === 'persona'
    || chats.some(chat => chat.slug === pin.slug && chat.id === pin.id && !chat.deletedAt)));
}

function parsePins(raw: string | null, slugs: Set<string>): SidebarPin[] {
  if (raw === null) return [];
  const value = JSON.parse(raw);
  if (value?.version !== 1 || !Array.isArray(value.items)) throw new Error('Invalid pins');
  const seen = new Set<string>();
  const items: SidebarPin[] = [];
  for (const item of value.items) {
    if (!item || !slugs.has(item.slug)) continue;
    let pin: SidebarPin;
    if (item.kind === 'persona') pin = { kind: 'persona', slug: item.slug };
    else if (item.kind === 'chat' && typeof item.id === 'string' && /^[\w-]{1,100}$/.test(item.id)) pin = { kind: 'chat', slug: item.slug, id: item.id };
    else continue;
    const key = sidebarPinKey(pin);
    if (!seen.has(key)) { seen.add(key); items.push(pin); }
  }
  return items;
}

/** Personal sidebar order is independent of history, titles and message recency. */
export class SidebarPins {
  private snapshot: SidebarPinsSnapshot;
  private slugs: Set<string>;
  private listeners = new Set<() => void>();
  private unsaved = false;

  constructor(private storage: PinStorage | null, slugs: string[]) {
    this.slugs = new Set(slugs);
    let items: SidebarPin[] = [];
    let error = storage ? null : SAVE_WARNING;
    try { items = parsePins(storage?.getItem(SIDEBAR_PINS_KEY) ?? null, this.slugs); }
    catch { error = 'Saved pins could not be read. Your chats are unaffected.'; }
    this.snapshot = { items, ready: true, error };
  }

  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private publish(items: SidebarPin[], error: string | null) {
    this.snapshot = { items, ready: true, error };
    this.listeners.forEach(listener => listener());
  }
  private latest() {
    // Pick up another tab's saved changes even before its storage event arrives.
    // After a failed write, keep local unsaved changes instead of reverting them.
    if (this.storage && !this.unsaved) {
      try { return parsePins(this.storage.getItem(SIDEBAR_PINS_KEY), this.slugs); } catch { /* Keep readable state. */ }
    }
    return this.snapshot.items;
  }
  private save(items: SidebarPin[]) {
    let error: string | null = null;
    try {
      if (!this.storage) throw new Error('Storage unavailable');
      this.storage.setItem(SIDEBAR_PINS_KEY, JSON.stringify({ version: 1, items }));
      this.unsaved = false;
    } catch { error = SAVE_WARNING; this.unsaved = true; }
    this.publish(items, error);
  }

  setPinned(pin: SidebarPin, pinned: boolean) {
    const clean = parsePins(JSON.stringify({ version: 1, items: [pin] }), this.slugs)[0];
    if (!clean) return;
    const items = this.latest();
    const key = sidebarPinKey(clean);
    const exists = items.some(item => sidebarPinKey(item) === key);
    if (pinned === exists) return;
    this.save(pinned ? [...items, clean] : items.filter(item => sidebarPinKey(item) !== key));
  }

  move(pin: SidebarPin, direction: -1 | 1, visibleKeys?: string[]) {
    const items = [...this.latest()];
    const keys = items.map(sidebarPinKey).filter(key => !visibleKeys || visibleKeys.includes(key));
    const key = sidebarPinKey(pin);
    const index = keys.indexOf(key);
    const target = keys[index + direction];
    if (index < 0 || !target) return;
    const from = items.findIndex(item => sidebarPinKey(item) === key);
    const to = items.findIndex(item => sidebarPinKey(item) === target);
    [items[from], items[to]] = [items[to], items[from]];
    this.save(items);
  }

  receive(key: string | null, raw: string | null) {
    if (key !== SIDEBAR_PINS_KEY && key !== null) return;
    if (this.unsaved) return;
    try { this.publish(parsePins(raw, this.slugs), null); } catch { /* Preserve readable pins on malformed external writes. */ }
  }
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { ChatHistory, type HistoryStorage } from '../src/lib/chat-history';
import { SidebarPins, SIDEBAR_PINS_KEY, availableSidebarPins, sidebarPinKey, type SidebarPin } from '../src/lib/sidebar-pins';

class MemoryStorage implements HistoryStorage {
  data = new Map<string, string>();
  failWrites = false;
  get length() { return this.data.size; }
  key(index: number) { return Array.from(this.data.keys())[index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { if (this.failWrites) throw new Error('Full'); this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}
const slugs = ['marc-louvion', 'julia-pintar', 'adapty'];
const marc: SidebarPin = { kind: 'persona', slug: 'marc-louvion' };
const julia: SidebarPin = { kind: 'persona', slug: 'julia-pintar' };
const adapty: SidebarPin = { kind: 'persona', slug: 'adapty' };

test('personal pins and order survive reload without changing messages, recency or drafts', () => {
  const storage = new MemoryStorage();
  const history = new ChatHistory(storage, slugs, () => 100, () => 'chat-one');
  const chat = history.create('marc-louvion', 'roast');
  history.update(chat.slug, chat.id, { mode: 'roast', messages: [{ role: 'user', content: 'My private app idea' }], draft: 'Next question' });
  const originalHistory = JSON.stringify(history.getSnapshot());
  const pin: SidebarPin = { kind: 'chat', slug: chat.slug, id: chat.id };
  const prefs = new SidebarPins(storage, slugs);
  prefs.setPinned(marc, true); prefs.setPinned(julia, true); prefs.setPinned(pin, true);
  prefs.move(pin, -1); prefs.move(pin, -1);
  const reloaded = new SidebarPins(storage, slugs);
  assert.deepEqual(reloaded.getSnapshot().items, [pin, marc, julia]);
  assert.equal(JSON.stringify(history.getSnapshot()), originalHistory);
  assert.ok(!storage.getItem(SIDEBAR_PINS_KEY)!.includes('private app idea'));
  reloaded.setPinned(marc, false);
  assert.deepEqual(reloaded.getSnapshot().items, [pin, julia]);
  assert.equal(new ChatHistory(storage, slugs).getSnapshot().conversations[0].draft, 'Next question');
});

test('deleted or missing chats are hidden; restoration preserves the pin position', () => {
  const storage = new MemoryStorage();
  const history = new ChatHistory(storage, slugs, () => 100, () => 'chat-one');
  const chat = history.create('marc-louvion', 'normal');
  const pin: SidebarPin = { kind: 'chat', slug: chat.slug, id: chat.id };
  const items: SidebarPin[] = [julia, pin, { kind: 'chat', slug: 'adapty', id: 'missing' }, marc];
  const visible = () => availableSidebarPins(items, new Set(slugs), history.getSnapshot().conversations);
  assert.deepEqual(visible(), [julia, pin, marc]);
  history.trash(chat.slug, chat.id);
  assert.deepEqual(visible(), [julia, marc]);
  history.restore(chat.slug, chat.id);
  history.rename(chat.slug, chat.id, 'New title');
  assert.deepEqual(visible(), [julia, pin, marc]);
  assert.equal(history.getSnapshot().conversations[0].title, 'New title');
});

test('another tab can add pins without losing existing ones, and storage events update the order', () => {
  const storage = new MemoryStorage();
  const first = new SidebarPins(storage, slugs);
  const second = new SidebarPins(storage, slugs);
  first.setPinned(marc, true);
  second.setPinned(julia, true);
  assert.deepEqual(second.getSnapshot().items, [marc, julia]);
  first.move(julia, -1);
  second.receive(SIDEBAR_PINS_KEY, storage.getItem(SIDEBAR_PINS_KEY));
  assert.deepEqual(second.getSnapshot().items, [julia, marc]);
  second.receive(SIDEBAR_PINS_KEY, '{invalid');
  assert.deepEqual(second.getSnapshot().items, [julia, marc]);
  second.receive(null, null);
  assert.deepEqual(second.getSnapshot().items, []);
});

test('filtered reorder skips hidden items and cannot move past visible boundaries', () => {
  const prefs = new SidebarPins(new MemoryStorage(), slugs);
  for (const pin of [marc, adapty, julia]) prefs.setPinned(pin, true);
  const visible = [sidebarPinKey(marc), sidebarPinKey(julia)];
  prefs.move(julia, -1, visible);
  assert.deepEqual(prefs.getSnapshot().items, [julia, adapty, marc]);
  prefs.move(julia, -1, visible);
  prefs.move(marc, 1, visible);
  assert.deepEqual(prefs.getSnapshot().items, [julia, adapty, marc]);
});

test('malformed records are sanitized and failed writes keep all local changes visible', () => {
  const storage = new MemoryStorage();
  storage.setItem(SIDEBAR_PINS_KEY, JSON.stringify({ version: 1, items: [marc, marc, null, { kind: 'persona', slug: 'unknown' }, { kind: 'chat', slug: 'adapty', id: '../bad' }, { ...julia, apiKey: 'never-copy-this' }] }));
  const prefs = new SidebarPins(storage, slugs);
  assert.deepEqual(prefs.getSnapshot().items, [marc, julia]);
  storage.failWrites = true;
  prefs.setPinned(adapty, true);
  prefs.move(adapty, -1);
  assert.deepEqual(prefs.getSnapshot().items, [marc, adapty, julia]);
  assert.ok(prefs.getSnapshot().error);
  storage.failWrites = false;
  prefs.move(adapty, -1);
  assert.deepEqual(new SidebarPins(storage, slugs).getSnapshot().items, [adapty, marc, julia]);
  assert.equal(prefs.getSnapshot().error, null);
  assert.ok(!storage.getItem(SIDEBAR_PINS_KEY)!.includes('apiKey'));
  storage.setItem(SIDEBAR_PINS_KEY, 'broken');
  assert.ok(new SidebarPins(storage, slugs).getSnapshot().error);
  assert.equal(storage.getItem(SIDEBAR_PINS_KEY), 'broken');
});

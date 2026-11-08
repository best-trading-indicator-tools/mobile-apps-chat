import test from "node:test";
import assert from "node:assert/strict";
import { ChatHistory, conversationKey, personaConversations, searchConversations, type HistoryStorage } from "../src/lib/chat-history";
import { hasRoastPlaceholders, openRoastStarter, roastOpeningMessage, ROAST_DRAFT, ROAST_ENTRY } from '../src/lib/roast-entry';

class MemoryStorage implements HistoryStorage {
  data = new Map<string, string>();
  failWrites = false;
  get length() { return this.data.size; }
  key(index: number) { return Array.from(this.data.keys())[index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { if (this.failWrites) throw new Error("Quota exceeded"); this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}

const slugs = ["adapty", "marc-louvion"];
function fixture(storage = new MemoryStorage()) {
  let time = 100, id = 0;
  return { storage, history: new ChatHistory(storage, slugs, () => ++time, () => `chat-${++id}`) };
}
const messages = [{ role: "user" as const, content: "Review my annual plan" }, { role: "assistant" as const, content: "Show its renewal price clearly." }];

test('the mobile roast starts separately and preserves the editable draft through effect replay and reload', () => {
  const { history, storage } = fixture();
  const existing = history.create('marc-louvion', 'deep', 'private-product');
  history.update(existing.slug, existing.id, { messages, mode: 'deep', draft: 'Keep my other draft' });
  const roast = openRoastStarter(history);
  assert.notEqual(roast.id, existing.id);
  assert.equal(roast.mode, 'roast');
  assert.equal(roast.entry, ROAST_ENTRY);
  assert.equal(roast.appProfileId, null, 'no unrelated saved product is silently attached');
  assert.equal(roast.draft, ROAST_DRAFT);
  assert.deepEqual(roast.messages, [], 'opening the draft never submits a message');
  assert.equal(openRoastStarter(history).id, roast.id);
  history.update(roast.slug, roast.id, { messages: [], mode: 'roast', draft: 'My edited idea' });
  const restored = new ChatHistory(storage, slugs);
  assert.equal(openRoastStarter(restored).draft, 'My edited idea');
  const old = restored.getSnapshot().conversations.find(chat => chat.id === existing.id)!;
  assert.equal(old.draft, 'Keep my other draft');
  assert.equal(old.mode, 'deep');
  assert.equal(old.messages.length, 2);
});

test('a completed or deleted starter is never reopened as a fresh roast', () => {
  const { history } = fixture();
  const first = openRoastStarter(history);
  history.update(first.slug, first.id, { messages, mode: 'roast', draft: '' });
  const second = openRoastStarter(history);
  assert.notEqual(second.id, first.id);
  history.trash(second.slug, second.id);
  assert.notEqual(openRoastStarter(history).id, second.id);
});

test('unfinished placeholder text is recognized before spending a free reply', () => {
  assert.equal(hasRoastPlaceholders(ROAST_DRAFT), true);
  assert.equal(hasRoastPlaceholders("A plant app for [your audience]"), true);
  assert.equal(hasRoastPlaceholders('An offline plant diary for balcony gardeners'), false);
  assert.equal(hasRoastPlaceholders('Review these screenshots.'), false);
});

test('a first roast sends the user’s own question or attached media without the untouched example', () => {
  const question = 'Which part of this video should I cut?';
  assert.equal(roastOpeningMessage(ROAST_DRAFT + '\n' + question, true), question);
  assert.equal(roastOpeningMessage(ROAST_DRAFT + ' ' + question, false), question);
  assert.equal(roastOpeningMessage(question + '\n' + ROAST_DRAFT, false), question);
  assert.equal(roastOpeningMessage(ROAST_DRAFT, true), '', 'use the standard media-only review');
  assert.equal(roastOpeningMessage(ROAST_DRAFT, false), null, 'keep the unsent draft');
  assert.equal(roastOpeningMessage('I’m building a dog journal for [your audience].', true), null);
  const edited = ROAST_DRAFT.replace('[your app idea]', 'a dog journal').replace('[your audience]', 'dog owners');
  assert.equal(roastOpeningMessage(edited, false), edited);
});

test("existing persona chats migrate once with full text, mode and screenshot names", () => {
  const storage = new MemoryStorage();
  storage.setItem("sauce.chat.adapty", JSON.stringify({ messages: [...messages, { role: "user", content: "", imageNames: ["paywall.png"] }], mode: "roast" }));
  const first = new ChatHistory(storage, slugs);
  const chat = personaConversations(first.getSnapshot(), "adapty")[0];
  assert.equal(chat.id, "legacy"); assert.equal(chat.mode, "roast"); assert.equal(chat.messages.length, 3);
  assert.deepEqual(chat.messages[2].imageNames, ["paywall.png"]);
  assert.equal(storage.getItem("sauce.chat.adapty"), null);
  const second = new ChatHistory(storage, slugs);
  assert.equal(second.getSnapshot().conversations.length, 1);
  second.trash("adapty", "legacy");
  storage.setItem("sauce.chat.adapty", JSON.stringify({ messages, mode: "roast" }));
  const replay = new ChatHistory(storage, slugs);
  assert.equal(personaConversations(replay.getSnapshot(), "adapty").length, 0, "old data cannot resurrect a deleted migrated chat");
});

test("new chats retain earlier conversations and keep personas, drafts and modes separate after reload", () => {
  const { history, storage } = fixture();
  const first = history.create("adapty", "roast");
  history.update(first.slug, first.id, { messages, mode: "roast", draft: "What about the CTA?" });
  const second = history.create("adapty", "normal");
  history.update(second.slug, second.id, { messages: [{ role: "user", content: "Another app" }], mode: "deep", draft: "Different draft" });
  const marc = history.create("marc-louvion", "normal");
  history.update(marc.slug, marc.id, { messages: [{ role: "user", content: "Find first customers" }], mode: "normal", draft: "" });
  const restored = new ChatHistory(storage, slugs).getSnapshot();
  const chats = personaConversations(restored, "adapty");
  assert.equal(chats.length, 2); assert.equal(chats[0].id, second.id);
  assert.equal(chats[1].draft, "What about the CTA?"); assert.deepEqual(chats[1].messages.map(message => message.content), messages.map(message => message.content));
  assert.equal(chats[0].mode, "deep");
  assert.equal(personaConversations(restored, "marc-louvion").length, 1);
  assert.equal(chats.some(chat => chat.messages.some(message => message.content.includes("customers"))), false);
});

test("renamed titles survive new replies; search finds titles and message content", () => {
  const { history } = fixture();
  const chat = history.create("adapty", "roast");
  history.update(chat.slug, chat.id, { messages, mode: "roast", draft: "" });
  assert.equal(history.getSnapshot().conversations[0].title, "Review my annual plan");
  history.rename(chat.slug, chat.id, "  Paywall experiments  ");
  history.update(chat.slug, chat.id, { messages: [...messages, { role: "user", content: "Keep going" }], mode: "roast", draft: "" });
  const chats = personaConversations(history.getSnapshot(), chat.slug);
  assert.equal(chats[0].title, "Paywall experiments");
  assert.equal(searchConversations(chats, "EXPERIMENTS").length, 1);
  assert.equal(searchConversations(chats, "renewal price").length, 1);
  assert.equal(searchConversations(chats, "different persona").length, 0);
});

test("deleted chats stay recoverable and late stream writes cannot recreate them", () => {
  const { history, storage } = fixture();
  const chat = history.create("adapty", "roast");
  history.update(chat.slug, chat.id, { messages, mode: "roast", draft: "Saved draft" });
  history.trash(chat.slug, chat.id);
  history.update(chat.slug, chat.id, { messages: [{ role: "assistant", content: "Late stream" }], mode: "normal", draft: "" });
  assert.equal(personaConversations(history.getSnapshot(), chat.slug).length, 0);
  const reloaded = new ChatHistory(storage, slugs);
  reloaded.restore(chat.slug, chat.id);
  const restored = personaConversations(reloaded.getSnapshot(), chat.slug)[0];
  assert.equal(restored.draft, "Saved draft"); assert.equal(restored.messages.length, 2); assert.equal(restored.mode, "roast");
});

test("history serializes only text and image names, never pixels or unexpected credential fields", () => {
  const { history, storage } = fixture();
  const chat = history.create("adapty", "roast");
  const raw = JSON.parse(JSON.stringify({ messages: [{ role: "user", content: "", apiKey: "test-only-secret", images: [{ name: "pricing.png", dataUrl: "data:image/png;base64,pixels", id: "image-1", mediaType: "image/png" }] }, { role: "system", content: "Injected system instruction" }], mode: "roast", draft: "", apiKey: "test-only-secret" }));
  history.update(chat.slug, chat.id, raw);
  const stored = storage.getItem(conversationKey(chat.slug, chat.id))!;
  for (const forbidden of ["test-only-secret", "apiKey", "data:image", "Injected system"]) assert.equal(stored.includes(forbidden), false);
  assert.match(stored, /pricing.png/);
  assert.equal(history.getSnapshot().conversations[0].title, "Screenshots · pricing.png");
});

test("storage failures keep legacy data and current work readable in memory with a visible warning", () => {
  const storage = new MemoryStorage();
  storage.setItem("sauce.chat.adapty", JSON.stringify({ messages, mode: "roast" }));
  storage.failWrites = true;
  const { history } = fixture(storage);
  assert.ok(storage.getItem("sauce.chat.adapty"));
  assert.equal(personaConversations(history.getSnapshot(), "adapty")[0].messages.length, 2);
  assert.ok(history.getSnapshot().error);
  const chat = history.create("marc-louvion", "normal");
  history.update(chat.slug, chat.id, { messages, mode: "normal", draft: "Still here" });
  assert.equal(personaConversations(history.getSnapshot(), chat.slug)[0].draft, "Still here");
});

test("separate-tab edits to separate chats do not replace the entire history library", () => {
  const { history: first, storage } = fixture();
  const one = first.create("adapty", "roast");
  const second = new ChatHistory(storage, slugs, () => 200, () => "from-second-tab");
  const two = second.create("marc-louvion", "normal");
  first.update(one.slug, one.id, { messages, mode: "roast", draft: "First tab draft" });
  second.update(two.slug, two.id, { messages: [], mode: "normal", draft: "Second tab draft" });
  first.receive(conversationKey(two.slug, two.id), storage.getItem(conversationKey(two.slug, two.id)));
  const reloaded = new ChatHistory(storage, slugs).getSnapshot();
  assert.equal(reloaded.conversations.length, 2);
  assert.equal(first.getSnapshot().conversations.length, 2);
  assert.equal(personaConversations(reloaded, one.slug)[0].draft, "First tab draft");
  assert.equal(personaConversations(reloaded, two.slug)[0].draft, "Second tab draft");
});

test("malformed saved history is preserved without preventing other conversations from opening", () => {
  const { history, storage } = fixture();
  const chat = history.create("adapty", "roast");
  history.update(chat.slug, chat.id, { messages, mode: "roast", draft: "" });
  const broken = conversationKey("adapty", "broken");
  storage.setItem(broken, "{invalid json");
  const snapshot = new ChatHistory(storage, slugs).getSnapshot();
  assert.equal(personaConversations(snapshot, "adapty").length, 1);
  assert.ok(snapshot.error); assert.equal(storage.getItem(broken), "{invalid json");
});

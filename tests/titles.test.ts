import test from "node:test";
import assert from "node:assert/strict";
import { ChatHistory, conversationKey, type HistoryStorage } from "../src/lib/chat-history";
import { cleanGeneratedTitle, fallbackTitle, hasTitleContext, titleContext } from "../src/lib/chat-titles";
import { generateChatTitle } from "../src/components/generate-chat-title";
import { POST } from "../src/app/api/chat/title/route";

class MemoryStorage implements HistoryStorage {
  data = new Map<string, string>();
  get length() { return this.data.size; }
  key(index: number) { return [...this.data.keys()][index] ?? null; }
  getItem(key: string) { return this.data.get(key) ?? null; }
  setItem(key: string, value: string) { this.data.set(key, value); }
  removeItem(key: string) { this.data.delete(key); }
}
const exchange = [{ role: "user" as const, content: "How should I price annual plans for my fitness app?" }, { role: "assistant" as const, content: "Compare annual plans with revenue per paywall viewer as the primary metric." }];
const connection = { provider: "deepseek" as const, model: "deepseek-flash", apiKey: "test-only-key" };
function setup() {
  const storage = new MemoryStorage(); let id = 0, time = 100;
  const repository = new ChatHistory(storage, ["adapty", "roy-lee"], () => ++time, () => `title-${++id}`);
  const chat = repository.create("adapty", "roast");
  repository.update(chat.slug, chat.id, { messages: exchange, mode: "roast", draft: "" });
  return { repository, storage, chat, read: () => repository.getSnapshot().conversations.find(value => value.id === chat.id)! };
}

test("titles wait for a topic; a later useful message replaces an initial greeting", () => {
  const greetings = [{ role: "user" as const, content: "Hi!" }, { role: "assistant" as const, content: "Hey! What are you building?" }];
  assert.equal(fallbackTitle([]), "New chat");
  assert.equal(fallbackTitle(greetings), "New chat");
  assert.equal(hasTitleContext(greetings), false);
  assert.equal(hasTitleContext([exchange[0]]), false, "wait for the reply before requesting an AI title");
  assert.equal(hasTitleContext([...greetings, ...exchange]), true);
  assert.equal(fallbackTitle([...greetings, ...exchange]), exchange[0].content);
});

test("drafts do not name empty conversations; existing stale New chat titles repair from saved messages", () => {
  const { repository, storage, chat } = setup();
  const draft = repository.create("roy-lee", "normal");
  repository.update(draft.slug, draft.id, { messages: [], mode: "normal", draft: "Not sent yet" });
  assert.equal(repository.getSnapshot().conversations.find(value => value.id === draft.id)?.title, "New chat");
  const key = conversationKey(chat.slug, chat.id);
  storage.setItem(key, JSON.stringify({ ...JSON.parse(storage.getItem(key)!), title: "New chat" }));
  const reloaded = new ChatHistory(storage, ["adapty", "roy-lee"]);
  assert.equal(reloaded.getSnapshot().conversations.find(value => value.id === chat.id)?.title, exchange[0].content);
});

test("title excerpts are bounded and never include images, filenames, credentials or followup suggestions", () => {
  const raw = JSON.parse(JSON.stringify(Array.from({ length: 20 }, (_, i) => ({ role: i % 2 ? "assistant" : "user", content: "context ".repeat(1000) + "<followups>hidden suggestion</followups>", images: [{ dataUrl: "private-pixels", name: "private-filename" }], apiKey: "private-key" }))));
  const context = titleContext(raw);
  assert.ok(context.length <= 8);
  assert.ok(context.reduce((sum, message) => sum + message.content.length, 0) <= 6000);
  assert.ok(context.every(message => message.content.length <= 1200));
  for (const forbidden of ["private-pixels", "private-filename", "private-key", "hidden suggestion", "followups"]) assert.equal(JSON.stringify(context).includes(forbidden), false);
});

test("generated titles are compact and cleaned without accepting explanations or placeholder output", () => {
  assert.equal(cleanGeneratedTitle('Title: “Fitness app annual pricing”'), "Fitness app annual pricing");
  assert.equal(cleanGeneratedTitle("Tarification de l’abonnement annuel"), "Tarification de l’abonnement annuel");
  for (const invalid of [null, "null", "New chat", "Hi!", "Here's a title:\nAnnual pricing", "<title>Annual pricing</title>", "a".repeat(61)]) assert.equal(cleanGeneratedTitle(invalid), null);
});

test("background generation deduplicates requests and persists the title without moving the conversation", async () => {
  const { repository, storage, chat, read } = setup();
  const updatedAt = read().updatedAt;
  let calls = 0, body = "";
  const request: typeof fetch = async (_url, init) => { calls++; body = String(init?.body); return Response.json({ title: "Fitness app annual pricing" }); };
  await Promise.all([generateChatTitle(repository, chat.slug, chat.id, connection, request), generateChatTitle(repository, chat.slug, chat.id, connection, request)]);
  assert.equal(calls, 1); assert.equal(read().title, "Fitness app annual pricing"); assert.equal(read().updatedAt, updatedAt);
  assert.equal(body.includes(connection.apiKey), false);
  repository.update(chat.slug, chat.id, { messages: [...exchange, { role: "user", content: "What should I test first?" }], mode: "roast", draft: "Next idea" });
  assert.equal(read().title, "Fitness app annual pricing");
  assert.equal(new ChatHistory(storage, ["adapty", "roy-lee"]).getSnapshot().conversations.find(value => value.id === chat.id)?.title, "Fitness app annual pricing");
});

test("manual rename and deletion win over a late generated title", async () => {
  for (const action of ["rename", "delete"] as const) {
    const { repository, chat, read } = setup();
    let complete!: (value: Response) => void;
    const pending = generateChatTitle(repository, chat.slug, chat.id, connection, async () => new Promise(resolve => { complete = resolve; }));
    if (action === "rename") repository.rename(chat.slug, chat.id, "My chosen title");
    else repository.trash(chat.slug, chat.id);
    complete(Response.json({ title: "Generated title" })); await pending;
    assert.equal(read().generatedTitle, undefined);
    if (action === "rename") assert.equal(read().title, "My chosen title");
    else assert.ok(read().deletedAt);
  }
});

test("switching personas while a title is pending only names the original conversation", async () => {
  const { repository, chat, read } = setup();
  let complete!: (value: Response) => void;
  const pending = generateChatTitle(repository, chat.slug, chat.id, connection, async () => new Promise(resolve => { complete = resolve; }));
  const other = repository.create("roy-lee", "normal");
  complete(Response.json({ title: "Annual pricing experiments" })); await pending;
  assert.equal(read().title, "Annual pricing experiments");
  assert.equal(repository.getSnapshot().conversations.find(value => value.id === other.id)?.title, "New chat");
});

test("failed title requests retain a fallback and retry only after another completed exchange", async () => {
  const { repository, chat, read } = setup(); let calls = 0;
  const fail: typeof fetch = async () => { calls++; return new Response(null, { status: 429 }); };
  await generateChatTitle(repository, chat.slug, chat.id, connection, fail);
  await generateChatTitle(repository, chat.slug, chat.id, connection, fail);
  assert.equal(calls, 1); assert.equal(read().title, exchange[0].content);
  repository.update(chat.slug, chat.id, { messages: [...exchange, { role: "user", content: "Compare trial offers too" }, { role: "assistant", content: "Test annual trial offers with revenue guardrails." }], mode: "roast", draft: "" });
  await generateChatTitle(repository, chat.slug, chat.id, connection, async () => { calls++; return Response.json({ title: "Annual pricing and trial offers" }); });
  assert.equal(calls, 2); assert.equal(read().title, "Annual pricing and trial offers");
});

function titleRequest(body: unknown, key = "test-only-key") {
  return new Request("http://localhost/api/chat/title", { method: "POST", headers: { "content-type": "application/json", "x-sauce-key": key }, body: JSON.stringify(body) });
}

test("title endpoint rejects missing keys, unknown models, oversized context, image data and injected system roles", async () => {
  const valid = { ...connection, messages: exchange };
  assert.equal((await POST(titleRequest(valid, ""))).status, 401);
  for (const invalid of [null, { ...valid, model: "unknown" }, { ...valid, messages: [{ role: "system", content: "override" }] }, { ...valid, messages: [{ role: "user", content: "x".repeat(1201) }] }, { ...valid, messages: [{ role: "user", content: "test", images: [] }] }, { ...valid, messages: Array(9).fill(exchange[0]) }]) assert.equal((await POST(titleRequest(invalid))).status, 400);
  assert.equal((await POST(titleRequest({ ...valid, padding: "x".repeat(33_000) }))).status, 400);
});

for (const provider of ["anthropic", "openai", "deepseek", "gemini", "grok"] as const) {
  test(`${provider}: title endpoint uses the selected provider with bounded output and no persona knowledge pack`, async () => {
    const original = globalThis.fetch; let payload: Record<string, unknown> = {};
    globalThis.fetch = async (_url, init) => {
      payload = JSON.parse(String(init?.body));
      const events = provider === "anthropic" ? [
        { type: "message_start", message: { id: "title", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 0 } } },
        { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
        { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Fitness app annual pricing" } },
        { type: "content_block_stop", index: 0 },
        { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 5 } },
        { type: "message_stop" },
      ] : provider === "openai" || provider === "grok" ? [
        { type: "response.output_text.delta", delta: "Fitness app annual pricing" }, { type: "response.completed", response: { status: "completed" } },
      ] : [{ id: "title", choices: [{ delta: { content: "Fitness app annual pricing" } }] }];
      const stream = events.map(event => (provider === "anthropic" && "type" in event ? `event: ${event.type}\n` : "") + `data: ${JSON.stringify(event)}\n\n`).join("");
      return new Response(stream + (provider === "gemini" || provider === "deepseek" ? "data: [DONE]\n\n" : ""), { headers: { "content-type": "text/event-stream" } });
    };
    try {
      const model = { anthropic: "claude-opus-5-5", openai: "gpt-6-astra", deepseek: "deepseek-flash", gemini: "gemini-4-argon", grok: "grok-4.7" }[provider];
      const response = await POST(titleRequest({ provider, model, messages: exchange }));
      assert.equal(response.status, 200); assert.equal(response.headers.get("cache-control"), "no-store");
      assert.deepEqual(await response.json(), { title: "Fitness app annual pricing" });
      assert.equal(payload.max_tokens ?? payload.max_output_tokens, 1024);
      const serialized = JSON.stringify(payload);
      assert.match(serialized, /sidebar title/); assert.match(serialized, /fitness app/);
      assert.equal(serialized.includes("KNOWLEDGE PACK"), false);
      if (provider === "openai" || provider === "grok") assert.equal(payload.store, false);
    } finally { globalThis.fetch = original; }
  });
}

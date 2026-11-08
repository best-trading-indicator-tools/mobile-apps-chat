import roster from "../../../content/roster.json";
import { parseConversation } from "../chat-history";
import type { Conversation, ChatHistory } from "../chat-history";
import { currentWorkspaceId, scopedStorage } from "./local-storage";
import { workspaceFetch } from "./client";

export type CloudRow = {
  id: string;
  slug: string;
  title: string;
  product: string | null;
  deleted: string | null;
  updated_at: string;
  version: number;
};
type Receipt = { version: number; hash: string };
export const cloudEvent = "sauce:cloud-chats";
const prefix = "sauce.sync-chat.v1.";
const key = (slug: string, id: string) => prefix + slug + "." + id;
const queues = new Map<string, Promise<unknown>>();
const storage = (account: string) =>
  scopedStorage(window.localStorage, account);
function assertAccount(account: string) {
  if (!account || currentWorkspaceId() !== account)
    throw new Error("Your account changed. Reopen Workspace.");
}
export function receipt(
  account: string,
  slug: string,
  id: string,
): Receipt | null {
  try {
    return JSON.parse(storage(account).getItem(key(slug, id)) || "null");
  } catch {
    return null;
  }
}
const mentorSlugs = new Set(roster.map((p) => p.slug));
export async function chatFingerprint(chat: Conversation) {
  const canonical = parseConversation(JSON.stringify(chat), mentorSlugs);
  if (!canonical) throw new Error("Could not read the saved chat.");
  const encoded = new TextEncoder().encode(
    JSON.stringify({ ...canonical, updatedAt: 0 }),
  );
  return Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", encoded)),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
}
function serial<T>(
  account: string,
  slug: string,
  id: string,
  operation: () => Promise<T>,
): Promise<T> {
  const lock = [account, slug, id].join(".");
  const previous = queues.get(lock) || Promise.resolve();
  const run = previous
    .catch(() => {})
    .then(async () =>
      navigator.locks
        ? await navigator.locks.request("sauce-sync-" + lock, operation)
        : await operation(),
    );
  queues.set(lock, run);
  void run
    .finally(() => {
      if (queues.get(lock) === run) queues.delete(lock);
    })
    .catch(() => {});
  return run;
}
class CloudRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
async function request(account: string, query: string, body?: unknown) {
  assertAccount(account);
  const res = await workspaceFetch(
    "/api/workspace/chats" + query,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
    account,
  );
  const data = await res.json();
  assertAccount(account);
  if (!res.ok)
    throw new CloudRequestError(
      res.status,
      data.error || "Could not reach your synced chats.",
    );
  return data;
}
async function detached(account: string, chat: Conversation, error: unknown) {
  if (!(error instanceof CloudRequestError) || error.status !== 409)
    return false;
  try {
    await request(
      account,
      "?" + new URLSearchParams({ id: chat.id, slug: chat.slug }),
    );
  } catch (check) {
    if (check instanceof CloudRequestError && check.status === 404) {
      storage(account).removeItem(key(chat.slug, chat.id));
      window.dispatchEvent(new Event(cloudEvent));
      return true;
    }
    throw check;
  }
  return false;
}
export async function cloudChats(account: string): Promise<CloudRow[]> {
  return (await request(account, "")).chats;
}
export function syncChat(account: string, chat: Conversation, start = false) {
  return serial(account, chat.slug, chat.id, async () => {
    assertAccount(account);
    const saved = receipt(account, chat.slug, chat.id);
    if (!saved && !start) return;
    const hash = await chatFingerprint(chat);
    if (saved?.hash === hash) return;
    const latest = storage(account).getItem(
      "sauce.history.v1." + chat.slug + "." + chat.id,
    );
    if (!latest || (await chatFingerprint(JSON.parse(latest))) !== hash) {
      if (start)
        throw new Error("The draft just changed. Try enabling sync again.");
      return;
    }
    const data = await request(account, "", {
      id: chat.id,
      slug: chat.slug,
      version: saved?.version || 0,
      conversation: chat,
    }).catch(async (error) => {
      if (saved && (await detached(account, chat, error)))
        throw new Error(
          "The cloud copy was removed on another device. This chat is now device-only.",
        );
      throw error;
    });
    storage(account).setItem(
      key(chat.slug, chat.id),
      JSON.stringify({ hash, version: data.version }),
    );
    window.dispatchEvent(new Event(cloudEvent));
  });
}
export function stopSync(account: string, chat: Conversation) {
  return serial(account, chat.slug, chat.id, async () => {
    const saved = receipt(account, chat.slug, chat.id);
    if (!saved) return;
    await request(account, "", {
      id: chat.id,
      slug: chat.slug,
      version: saved.version,
      remove: true,
    }).catch(async (error) => {
      if (!(await detached(account, chat, error))) throw error;
    });
    storage(account).removeItem(key(chat.slug, chat.id));
    window.dispatchEvent(new Event(cloudEvent));
  });
}
export function openCloud(
  account: string,
  row: Pick<CloudRow, "slug" | "id">,
  library: ChatHistory,
  keepBoth = false,
) {
  return serial(account, row.slug, row.id, async () => {
    const data = await request(
      account,
      "?" + new URLSearchParams({ id: row.id, slug: row.slug }),
    );
    const incoming = data.conversation as Conversation;
    const r = receipt(account, row.slug, row.id);
    const local = library
      .getSnapshot()
      .conversations.find((c) => c.id === row.id && c.slug === row.slug);
    const hash = await chatFingerprint(incoming);
    if (local) {
      const localHash = await chatFingerprint(local);
      if (localHash !== hash && localHash !== r?.hash) {
        if (!keepBoth)
          throw new Error(
            "Local edits are waiting. Choose Keep both copies to open the cloud chat and preserve this draft separately.",
          );
        assertAccount(account);
        library.importConversation({
          ...local,
          id: crypto.randomUUID(),
          title: local.title + " (device copy)",
          renamed: true,
        });
      }
    }
    assertAccount(account);
    if (
      library
        .getSnapshot()
        .conversations.find((c) => c.id === row.id && c.slug === row.slug) !==
      local
    )
      throw new Error(
        "The local conversation just changed. Try opening it again.",
      );
    const chat = library.importConversation(incoming);
    storage(account).setItem(
      key(row.slug, row.id),
      JSON.stringify({ hash, version: data.version }),
    );
    window.dispatchEvent(new Event(cloudEvent));
    return chat;
  });
}

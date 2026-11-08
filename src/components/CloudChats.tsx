"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import roster from "../../content/roster.json";
import { useAccount } from "./AccountState";
import { getChatHistory, useChatHistory } from "./chat-history-store";
import { ChatHistory, type Conversation } from "@/lib/chat-history";
import {
  cloudChats,
  cloudEvent,
  openCloud,
  receipt,
  stopSync,
  syncChat,
  type CloudRow,
} from "@/lib/workspace/chat-cloud";
const slugs = roster.map((p) => p.slug);
export function CloudHistoryPump({ account }: { account: string | null }) {
  useEffect(() => {
    if (!account) return;
    const library = getChatHistory(slugs);
    let timer = 0,
      closed = false;
    const last = new Map<string, object>();
    const flush = () => {
      for (const chat of library.getSnapshot().conversations) {
        const id = chat.slug + "." + chat.id;
        if (!receipt(account, chat.slug, chat.id) || last.get(id) === chat)
          continue;
        last.set(id, chat);
        void syncChat(account, chat).catch((error) => {
          last.delete(id);
          if (!closed)
            window.dispatchEvent(
              new CustomEvent("sauce:chat-sync-error", {
                detail: { account, id, message: error.message },
              }),
            );
        });
      }
    };
    const queue = () => {
      clearTimeout(timer);
      timer = window.setTimeout(flush, 650);
    };
    const unsub = library.subscribe(queue);
    queue();
    window.addEventListener("online", queue);
    window.addEventListener("focus", queue);
    return () => {
      closed = true;
      clearTimeout(timer);
      unsub();
      window.removeEventListener("online", queue);
      window.removeEventListener("focus", queue);
    };
  }, [account]);
  return null;
}
export function ChatSyncControl({ slug, id }: { slug: string; id: string }) {
  const account = useAccount().user?.id,
    history = useChatHistory(slugs);
  const chat = history.conversations.find(
    (c) => c.slug === slug && c.id === id,
  );
  const [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [, refresh] = useState(0);
  useEffect(() => {
    const changed = () => refresh((v) => v + 1);
    const failed = (event: Event) => {
      const d = (event as CustomEvent).detail;
      if (d.account === account && d.id === slug + "." + id)
        setNotice(d.message);
    };
    window.addEventListener(cloudEvent, changed);
    window.addEventListener("sauce:chat-sync-error", failed);
    return () => {
      window.removeEventListener(cloudEvent, changed);
      window.removeEventListener("sauce:chat-sync-error", failed);
    };
  }, [account, slug, id]);
  if (!chat || (!chat.messages.length && !chat.draft.trim())) return null;
  if (!account)
    return (
      <a
        className="mt-2 block py-2 text-xs text-muted underline"
        href="/workspace?signin=1#workspace-account"
      >
        Sign in to sync a conversation ↗
      </a>
    );
  const linked = receipt(account, slug, id);
  async function toggle() {
    if (!account || !chat || busy) return;
    setBusy(true);
    try {
      if (linked) await stopSync(account, chat);
      else await syncChat(account, chat, true);
      setNotice(
        linked
          ? "Cloud copy removed. The conversation stays on this device."
          : "Synced. Open this conversation in Workspace on your other device.",
      );
    } catch (error) {
      setNotice((error as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="mt-2 rounded-lg border border-line px-3 py-2 text-xs text-muted">
      <summary className="cursor-pointer">
        {linked ? "Chat sync enabled" : "Sync this chat across devices"}
      </summary>
      <p className="my-2">
        Save this conversation’s text, draft and call transcript to your Sauce
        account. Media files stay on this device.
      </p>
      <button
        type="button"
        className="min-h-9 text-text underline"
        onClick={toggle}
        disabled={busy}
      >
        {busy
          ? "Saving…"
          : linked
            ? "Stop sync and remove cloud copy"
            : "Enable sync for this chat"}
      </button>
      {notice && <p role="status">{notice}</p>}
    </details>
  );
}
export function SyncedChats({ account }: { account: string }) {
  const [rows, setRows] = useState<CloudRow[]>([]),
    [message, setMessage] = useState(""),
    [conflict, setConflict] = useState(""),
    [busy, setBusy] = useState(false);
  const [guests, setGuests] = useState<Conversation[] | null>(null);
  const router = useRouter();
  function showDeviceChats() {
    try {
      setGuests(
        new ChatHistory(localStorage, slugs)
          .getSnapshot()
          .conversations.filter(
            (chat) =>
              !chat.deletedAt && (chat.messages.length || chat.draft.trim()),
          ),
      );
    } catch {
      setMessage("Could not read chats on this device.");
    }
  }
  async function importGuest(guest: Conversation) {
    setBusy(true);
    try {
      const library = getChatHistory(slugs),
        id = "import-" + guest.id;
      if (
        library
          .getSnapshot()
          .conversations.some((c) => c.id === id && c.slug === guest.slug)
      )
        throw new Error(
          "A copy already exists. Open that chat to manage sync.",
        );
      const copy = library.importConversation({
        ...guest,
        id,
        appProfileId: null,
      });
      await syncChat(account, copy, true);
      setMessage("Copied to your account. The original stays on this device.");
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    let current = true;
    const refresh = () =>
      void cloudChats(account)
        .then((items) => {
          if (current) setRows(items.filter((row) => !row.deleted));
        })
        .catch((error) => {
          if (current) setMessage(error.message);
        });
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener(cloudEvent, refresh);
    return () => {
      current = false;
      window.removeEventListener("focus", refresh);
      window.removeEventListener(cloudEvent, refresh);
    };
  }, [account]);
  async function open(row: CloudRow) {
    setMessage("");
    setBusy(true);
    try {
      const chat = await openCloud(
        account,
        row,
        getChatHistory(slugs),
        conflict === row.slug + "/" + row.id,
      );
      router.push(
        "/chat/" + chat.slug + "?chat=" + encodeURIComponent(chat.id),
      );
    } catch (e) {
      setMessage((e as Error).message);
      if ((e as Error).message.startsWith("Local edits"))
        setConflict(row.slug + "/" + row.id);
    } finally {
      setBusy(false);
    }
  }
  return (
    <details className="ws-sync-panel ws-utility">
      <summary>
        Synced conversations{rows.length ? " · " + rows.length : ""}
      </summary>
      {rows.length === 0 && (
        <p>Enable sync inside a conversation to open it on another device.</p>
      )}
      {rows.map((row) => (
        <button
          className="ws-cloud-row"
          key={row.slug + row.id}
          disabled={busy}
          onClick={() => open(row)}
        >
          <span>{row.title}</span>
          <span>
            {conflict === row.slug + "/" + row.id
              ? "Keep both copies & open"
              : "Open chat ↗"}
          </span>
        </button>
      ))}
      <button className="ws-quiet" onClick={showDeviceChats}>
        Choose a guest chat from this device
      </button>
      {guests &&
        (guests.length ? (
          guests.map((g) => (
            <button
              key={g.slug + g.id}
              disabled={busy}
              className="ws-cloud-row"
              onClick={() => importGuest(g)}
            >
              {g.title}
              <small>Copy & sync ↗</small>
            </button>
          ))
        ) : (
          <p>No guest conversations on this device.</p>
        ))}
      {message && <p role="status">{message}</p>}
    </details>
  );
}

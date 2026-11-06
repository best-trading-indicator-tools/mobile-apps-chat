"use client";

import { useCallback, useSyncExternalStore } from "react";
import { currentWorkspaceId, scopedStorage } from "@/lib/workspace/local-storage";
import { ChatHistory, EMPTY_HISTORY } from "@/lib/chat-history";

let history: ChatHistory | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
if (typeof window !== "undefined") window.addEventListener("sauce:account-changed", () => { history = null; emit(); });

if (typeof window !== "undefined") window.addEventListener("storage", event => { const prefix = currentWorkspaceId() ? `sauce.account.${currentWorkspaceId()}.` : ""; if (event.key?.startsWith(prefix)) history?.receive(event.key.slice(prefix.length), event.newValue); });

export function getChatHistory(slugs: string[]) {
  if (!history) {
    let storage: Storage | null = null;
    try { storage = scopedStorage(window.localStorage, currentWorkspaceId()); } catch { /* Fall back to tab memory. */ }
    history = new ChatHistory(storage, slugs); history.subscribe(emit);

  }
  return history;
}

export function useChatHistory(slugs: string[]) {
  const subscribe = useCallback((listener: () => void) => (getChatHistory(slugs), listeners.add(listener), () => { listeners.delete(listener); }), [slugs]);
  const read = useCallback(() => getChatHistory(slugs).getSnapshot(), [slugs]);
  return useSyncExternalStore(subscribe, read, () => EMPTY_HISTORY);
}

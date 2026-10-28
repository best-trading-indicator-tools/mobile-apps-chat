"use client";

import { useCallback, useSyncExternalStore } from "react";
import { ChatHistory, EMPTY_HISTORY } from "@/lib/chat-history";

let history: ChatHistory | null = null;

export function getChatHistory(slugs: string[]) {
  if (!history) {
    let storage: Storage | null = null;
    try { storage = window.localStorage; } catch { /* Fall back to tab memory. */ }
    history = new ChatHistory(storage, slugs);
    window.addEventListener("storage", event => history?.receive(event.key, event.newValue));
  }
  return history;
}

export function useChatHistory(slugs: string[]) {
  const subscribe = useCallback((listener: () => void) => getChatHistory(slugs).subscribe(listener), [slugs]);
  const read = useCallback(() => getChatHistory(slugs).getSnapshot(), [slugs]);
  return useSyncExternalStore(subscribe, read, () => EMPTY_HISTORY);
}

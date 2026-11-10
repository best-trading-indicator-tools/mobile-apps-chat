"use client";
import { CloudHistoryPump } from "./CloudChats";
import { useEffect, useSyncExternalStore } from "react";
import {
  currentWorkspaceId,
  setWorkspaceId,
} from "@/lib/workspace/local-storage";
import { getProductSync, resetAppProfiles } from "./app-profile-store";
type State = {
  ready: boolean;
  user: { id: string; email: string; pendingEmail?: string } | null;
  sync: string;
};
const empty: State = { ready: false, user: null, sync: "" };
let state = empty;
const listeners = new Set<() => void>();
let refreshing: Promise<void> | null = null;
function update(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}
export function useAccount() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    () => state,
    () => empty,
  );
}
export async function refreshAccount(force = false) {
  if (refreshing) {
    await refreshing;
    if (!force) return;
  }
  refreshing = (async () => {
    try {
      const response = await fetch("/api/account/session");
      if (!response.ok) throw new Error("Account unavailable");
      const { user } = await response.json();
      const changed =
        !state.ready || (user?.id || null) !== currentWorkspaceId();
      if (changed) {
        setWorkspaceId(user?.id || null);
        update({
          user,
          ready: true,
          sync: user ? "Loading your products…" : "",
        });
        resetAppProfiles((message) => update({ sync: message }));
        window.dispatchEvent(new Event("sauce:account-changed"));
      } else {
        update({ user, ready: true });
        if (user) void getProductSync()?.refresh();
      }
    } catch {
      update({
        ready: true,
        sync: "Account connection unavailable. Try again.",
      });
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}
export function AccountBootstrap() {
  const { user } = useAccount();
  useEffect(() => {
    void refreshAccount();
    const refresh = () => {
      if (document.visibilityState === "visible") void refreshAccount();
    };
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
    };
  }, []);
  return <CloudHistoryPump key={user?.id || "guest"} account={user?.id || null} />;
}

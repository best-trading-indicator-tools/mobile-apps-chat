"use client";

import { useSyncExternalStore } from "react";

import type { ProviderId } from "@/lib/provider-catalog";
import { isSearchProvider, webMode, type SearchProvider, type WebMode } from '@/lib/web-lookup';
export { PROVIDERS as PROVIDER_INFO, type ProviderId } from "@/lib/provider-catalog";

export type Settings = {
  provider: ProviderId | null;
  keys: Partial<Record<ProviderId, string>>;
  models: Partial<Record<ProviderId, string[]>>;
  model: Partial<Record<ProviderId, string>>;
  webMode?: WebMode;
  searchProvider?: SearchProvider | 'auto';
  hybridSearch?: boolean;
  searchAccess?: Partial<Record<ProviderId, string>>;
};

const STORAGE_KEY = "sauce.settings.v1";
const EMPTY: Settings = { provider: null, keys: {}, models: {}, model: {} };

let cache: Settings | null = null;
const listeners = new Set<() => void>();

export function getSettings(): Settings {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const stored = raw ? JSON.parse(raw) : {};
    // Upgrade old settings without retaining previously persisted credentials.
    cache = { ...EMPTY, provider: stored.provider ?? null, models: stored.models ?? {}, model: stored.model ?? {}, keys: {},
      webMode: webMode(stored.webMode), searchProvider: isSearchProvider(stored.searchProvider) ? stored.searchProvider : 'auto', hybridSearch: stored.hybridSearch !== false };
    localStorage.setItem(STORAGE_KEY, preferences(cache));
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function preferences(settings: Settings): string {
  // An allowlist keeps any future credential-bearing state out of persisted preferences.
  return JSON.stringify({ provider: settings.provider, models: settings.models, model: settings.model,
    webMode: settings.webMode, searchProvider: settings.searchProvider, hybridSearch: settings.hybridSearch,
    keys: {}, searchAccess: {} });
}

export function writeSettings(next: Settings) {
  cache = next;
  try {
    localStorage.setItem(STORAGE_KEY, preferences(next));
  } catch {
    // Private mode or blocked storage: settings live for this tab only.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      // Keys are per-tab memory only; another tab cannot read or replace them.
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, () => EMPTY);
}

// The provider/key/model a chat request should use, or null if nothing is connected yet.
export function activeConnection(s: Settings) {
  const provider = s.provider;
  if (!provider) return null;
  const apiKey = s.keys[provider];
  const model = s.model[provider] ?? s.models[provider]?.[0];
  if (!apiKey || !model) return null;
  return { provider, apiKey, model, searchAccess: s.searchAccess?.[provider] };
}

// Fires an app-wide request to open the settings dialog (e.g. when chatting without a key).
export type OpenSettingsOptions = { provider?: ProviderId; startChat?: string; forSearch?: boolean };

export function openSettings(options?: OpenSettingsOptions) {
  window.dispatchEvent(new CustomEvent("sauce:open-settings", { detail: options }));
}

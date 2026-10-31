"use client";

import { useSyncExternalStore } from "react";

import { isProvider, type ProviderId } from "@/lib/provider-catalog";
import { isSearchProvider, webMode, type SearchProvider, type WebMode } from '@/lib/web-lookup';
import { isFishModel, isVoiceId, type FishModel, type MentorVoice } from '@/lib/voice';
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
  fishKey?: string;
  fishModel?: FishModel;
  callTranscription?: 'local' | 'fish';
  mentorVoices?: Record<string, MentorVoice>;
};

const STORAGE_KEY = "sauce.settings.v1";
// Credentials live in this tab's session storage: they survive a reload and clear when the tab closes.
const CREDENTIALS_KEY = "sauce.credentials.v1";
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
      webMode: webMode(stored.webMode), searchProvider: isSearchProvider(stored.searchProvider) ? stored.searchProvider : 'auto', hybridSearch: stored.hybridSearch !== false,
      callTranscription: stored.callTranscription === 'local' ? 'local' : 'fish',
      fishModel: isFishModel(stored.fishModel) ? stored.fishModel : 's2.1-pro-free', mentorVoices: cleanVoices(stored.mentorVoices) };
    localStorage.setItem(STORAGE_KEY, preferences(cache));
  } catch {
    cache = EMPTY;
  }
  cache = { ...cache!, ...readCredentials() };
  return cache!;
}

function credentialMap(raw: unknown): Partial<Record<ProviderId, string>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw).filter(([provider, value]) => isProvider(provider) && typeof value === 'string' && value.length > 0 && value.length <= 4096));
}

function readCredentials(): Pick<Settings, 'keys' | 'searchAccess' | 'fishKey'> {
  try {
    const stored = JSON.parse(sessionStorage.getItem(CREDENTIALS_KEY) || '{}');
    const fishKey = typeof stored.fishKey === 'string' && stored.fishKey.length <= 4096 ? stored.fishKey : undefined;
    return { keys: credentialMap(stored.keys), searchAccess: credentialMap(stored.searchAccess), ...(fishKey ? { fishKey } : {}) };
  } catch {
    return { keys: {}, searchAccess: {} };
  }
}

function writeCredentials(settings: Settings) {
  const keys = credentialMap(settings.keys), searchAccess = credentialMap(settings.searchAccess);
  const fishKey = typeof settings.fishKey === 'string' && settings.fishKey ? settings.fishKey : undefined;
  if (!Object.keys(keys).length && !fishKey) sessionStorage.removeItem(CREDENTIALS_KEY);
  else sessionStorage.setItem(CREDENTIALS_KEY, JSON.stringify({ keys, searchAccess, ...(fishKey ? { fishKey } : {}) }));
}

function cleanVoices(raw: unknown): Record<string, MentorVoice> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw).filter(([slug, voice]) => /^[a-z0-9-]{1,100}$/.test(slug) && voice && isVoiceId(voice.id) && typeof voice.title === 'string' && [undefined, 'model', 'prepared', 'generic'].includes(voice.kind))
    .slice(0, 100).map(([slug, voice]) => [slug, { id: voice.id, title: voice.title.slice(0, 120), ...(['prepared', 'generic'].includes(voice.kind) ? { kind: voice.kind as 'prepared' | 'generic' } : {}) }]));
}

function preferences(settings: Settings): string {
  // An allowlist keeps any future credential-bearing state out of persisted preferences.
  return JSON.stringify({ provider: settings.provider, models: settings.models, model: settings.model,
    webMode: settings.webMode, searchProvider: settings.searchProvider, hybridSearch: settings.hybridSearch,
    callTranscription: settings.callTranscription, fishModel: settings.fishModel, mentorVoices: cleanVoices(settings.mentorVoices), keys: {}, searchAccess: {} });
}

export function writeSettings(next: Settings) {
  cache = next;
  try {
    localStorage.setItem(STORAGE_KEY, preferences(next));
  } catch {
    // Private mode or blocked storage: settings live for this tab only.
  }
  try {
    writeCredentials(next);
  } catch {
    // Blocked session storage: keys stay in memory and clear on reload.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      // Keys are per-tab session storage; another tab cannot read or replace them.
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

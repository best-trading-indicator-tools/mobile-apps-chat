"use client";

import { validDevice, type DeviceConnection } from '@/lib/device-connection';
import { useSyncExternalStore } from "react";

import { PROVIDERS, type ProviderId, isProvider } from "@/lib/provider-catalog";
import { isMonidKey } from '@/lib/live-social';
import { isSearchProvider, webMode, type SearchProvider, type WebMode } from '@/lib/web-lookup';
import { isFishModel, isVoiceId, isVoiceSpeed, type FishModel, type MentorVoice } from '@/lib/voice';
export { PROVIDERS as PROVIDER_INFO, type ProviderId } from "@/lib/provider-catalog";

export type Settings = {
  device?: DeviceConnection;
  pendingDisconnect?: DeviceConnection;
  backupEnabled?: boolean;
  spareKeys?: Partial<Record<ProviderId, string>>;
  provider: ProviderId | null;
  keys: Partial<Record<ProviderId, string>>;
  models: Partial<Record<ProviderId, string[]>>;
  model: Partial<Record<ProviderId, string>>;
  webMode?: WebMode;
  searchProvider?: SearchProvider | 'auto';
  hybridSearch?: boolean;
  searchAccess?: Partial<Record<ProviderId, string>>;
  fishKey?: string;
  /** The visitor's own Monid key, for live TikTok/YouTube/X lookups once Sauce's free quota is used up. */
  monidKey?: string;
  fishModel?: FishModel;
  voiceSpeed?: number;
  callTranscription?: 'local' | 'fish';
  mentorVoices?: Record<string, MentorVoice>;
};

const STORAGE_KEY = "sauce.settings.v1";
// Credentials are saved in this browser, apart from preferences, until the user removes them.
const CREDENTIALS_KEY = "sauce.credentials.v1";
const EMPTY: Settings = { provider: null, keys: {}, models: {}, model: {} };

let cache: Settings | null = null;
const listeners = new Set<() => void>();

export function getSettings(): Settings {
  return cache ??= loadSettings();
}

/** Reads saved preferences and credentials, as a fresh page load does. */
export function loadSettings(): Settings {
  let loaded: Settings;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const stored = raw ? JSON.parse(raw) : {};
    // Upgrade old settings without retaining previously persisted credentials.
    loaded = { ...EMPTY, provider: stored.provider ?? null, backupEnabled: stored.backupEnabled === true, models: stored.models ?? {}, model: stored.model ?? {}, keys: {},
      webMode: webMode(stored.webMode), searchProvider: isSearchProvider(stored.searchProvider) ? stored.searchProvider : 'auto', hybridSearch: stored.hybridSearch !== false,
      callTranscription: stored.callTranscription === 'local' ? 'local' : 'fish',
      fishModel: isFishModel(stored.fishModel) ? stored.fishModel : 's2.1-pro-free', voiceSpeed: isVoiceSpeed(stored.voiceSpeed) ? stored.voiceSpeed : 1, mentorVoices: cleanVoices(stored.mentorVoices) };
    localStorage.setItem(STORAGE_KEY, preferences(loaded));
  } catch {
    loaded = EMPTY;
  }
  let device: DeviceConnection | undefined;
  try {
    const paired = JSON.parse(sessionStorage.getItem('sauce.computer.v1') || 'null');
    const remembered = JSON.parse(localStorage.getItem('sauce.mac.v1') || 'null');
    if (validDevice(paired) && paired.client !== 'mac') device = paired;
    else if (validDevice(remembered) && remembered.client === 'mac') device = remembered;
  } catch { /* This tab can still pair with storage blocked. */ }
  let pendingDisconnect: DeviceConnection | undefined;
  try {
    const pending = JSON.parse(localStorage.getItem('sauce.mac-disconnect.v1') || sessionStorage.getItem('sauce.cli-disconnect.v1') || 'null');
    if (validDevice(pending)) pendingDisconnect = pending;
  } catch { /* Storage may be unavailable. */ }
  if (device?.token === pendingDisconnect?.token) device = undefined;
  return { ...loaded, ...readCredentials(), device, pendingDisconnect };
}

function credentialMap(raw: unknown): Partial<Record<ProviderId, string>> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw).filter(([provider, value]) => isProvider(provider) && typeof value === 'string' && value.length > 0 && value.length <= 4096));
}

function readCredentials(): Pick<Settings, 'keys' | 'spareKeys' | 'searchAccess' | 'fishKey' | 'monidKey'> {
  try {
    let raw = localStorage.getItem(CREDENTIALS_KEY);
    if (raw === null) {
      // Keys saved by the earlier tab-only version move to this browser's storage.
      raw = sessionStorage.getItem(CREDENTIALS_KEY);
      if (raw !== null) { localStorage.setItem(CREDENTIALS_KEY, raw); sessionStorage.removeItem(CREDENTIALS_KEY); }
    }
    const stored = JSON.parse(raw || '{}');
    const fishKey = typeof stored.fishKey === 'string' && stored.fishKey.length <= 4096 ? stored.fishKey : undefined;
    const monidKey = isMonidKey(stored.monidKey) ? stored.monidKey : undefined;
    return { spareKeys: credentialMap(stored.spareKeys), keys: credentialMap(stored.keys), searchAccess: credentialMap(stored.searchAccess), fishKey, monidKey };
  } catch {
    return { keys: {}, searchAccess: {} };
  }
}

function writeCredentials(settings: Settings) {
  const keys = credentialMap(settings.keys), searchAccess = credentialMap(settings.searchAccess);
  const fishKey = typeof settings.fishKey === 'string' && settings.fishKey ? settings.fishKey : undefined;
  const monidKey = isMonidKey(settings.monidKey) ? settings.monidKey : undefined;
  if (!Object.keys(keys).length && !fishKey && !monidKey) localStorage.removeItem(CREDENTIALS_KEY);
  else localStorage.setItem(CREDENTIALS_KEY, JSON.stringify({ keys, ...(Object.keys(settings.spareKeys || {}).length ? {spareKeys:credentialMap(settings.spareKeys)} : {}), searchAccess, ...(fishKey ? { fishKey } : {}), ...(monidKey ? { monidKey } : {}) }));
  try { sessionStorage.removeItem(CREDENTIALS_KEY); } catch { /* Nothing to clean up. */ }
}

function cleanVoices(raw: unknown): Record<string, MentorVoice> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  return Object.fromEntries(Object.entries(raw).filter(([slug, voice]) => /^[a-z0-9-]{1,100}$/.test(slug) && voice && isVoiceId(voice.id) && typeof voice.title === 'string' && [undefined, 'model', 'prepared', 'generic'].includes(voice.kind))
    .slice(0, 100).map(([slug, voice]) => [slug, { id: voice.id, title: voice.title.slice(0, 120), ...(['prepared', 'generic'].includes(voice.kind) ? { kind: voice.kind as 'prepared' | 'generic' } : {}) }]));
}

function preferences(settings: Settings): string {
  // An allowlist keeps any future credential-bearing state out of persisted preferences.
  return JSON.stringify({ provider: settings.provider, backupEnabled: settings.backupEnabled === true, models: settings.models, model: settings.model,
    webMode: settings.webMode, searchProvider: settings.searchProvider, hybridSearch: settings.hybridSearch,
    callTranscription: settings.callTranscription, fishModel: settings.fishModel, voiceSpeed: settings.voiceSpeed, mentorVoices: cleanVoices(settings.mentorVoices), keys: {}, searchAccess: {} });
}

export function writeSettings(next: Settings) {
  cache = next;
  try {
    if (next.device?.client === 'mac') localStorage.setItem('sauce.mac.v1', JSON.stringify(next.device));
    else localStorage.removeItem('sauce.mac.v1');
    if (next.device) sessionStorage.setItem('sauce.computer.v1', JSON.stringify(next.device));
    else sessionStorage.removeItem('sauce.computer.v1');
  } catch { /* Pairing remains available in memory for this tab. */ }
  try {
    localStorage.setItem(STORAGE_KEY, preferences(next));
  } catch {
    // Private mode or blocked storage: settings live for this tab only.
  }
  try {
    writeCredentials(next);
  } catch {
    // Blocked storage: keys stay in memory and clear on reload.
  }
  listeners.forEach((l) => l());
}

// Store the pending token independently of other preferences. An unrelated settings
// write must never undo a disconnect that another tab has already requested.
export function setPendingDisconnect(device: DeviceConnection, pending: boolean) {
  const current = getSettings();
  if (!pending && current.pendingDisconnect?.token !== device.token) return;
  try {
    const store = device.client === 'mac' ? localStorage : sessionStorage;
    const key = device.client === 'mac' ? 'sauce.mac-disconnect.v1' : 'sauce.cli-disconnect.v1';
    if (pending) store.setItem(key, JSON.stringify(device));
    else if (JSON.parse(store.getItem(key) || 'null')?.token === device.token) store.removeItem(key);
  } catch { /* Keep the pending state in this tab. */ }
  if (pending && current.device?.token === device.token) {
    writeSettings({ ...current, device: undefined, pendingDisconnect: device });
  } else {
    cache = { ...current, pendingDisconnect: pending ? device : undefined };
    listeners.forEach(listener => listener());
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
    if (e.key === 'sauce.mac-disconnect.v1') {
      let pending: DeviceConnection | undefined;
      try { const item = JSON.parse(e.newValue || 'null'); if (validDevice(item) && item.client === 'mac') pending = item; } catch { /* Ignore invalid grants. */ }
      if (cache) cache = { ...cache, pendingDisconnect: pending, device: pending && cache.device?.token === pending.token ? undefined : cache.device };
      listener();
    }
    if (e.key === 'sauce.mac.v1') {
      let device: DeviceConnection | undefined;
      try { const item = JSON.parse(e.newValue || 'null'); if (validDevice(item) && item.client === 'mac') device = item; } catch { /* Ignore invalid grants. */ }
      if (cache && (device || cache.device?.client === 'mac')) cache = { ...cache, device };
      listener();
    }
    if (e.key === CREDENTIALS_KEY) {
      // A key added or removed in another tab applies here too.
      if (cache) cache = { ...cache, ...readCredentials() };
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
  if (s.device) return { provider: s.device.provider, apiKey: '', model: s.device.model, device: s.device, searchAccess: undefined };
  const provider = s.provider;
  if (!provider) return null;
  const apiKey = s.keys[provider];
  const model = s.model[provider] ?? s.models[provider]?.[0];
  if (!apiKey || !model) return null;
  return { provider, apiKey, model, searchAccess: s.searchAccess?.[provider] };
}

// Fires an app-wide request to open the settings dialog (e.g. when chatting without a key).
export type OpenSettingsOptions = { method?: 'computer' | 'api'; provider?: ProviderId; startChat?: string; forSearch?: boolean };

export function openSettings(options?: OpenSettingsOptions) {
  window.dispatchEvent(new CustomEvent("sauce:open-settings", { detail: options }));
}

export function backupConnections(settings: Settings) {
  if (!settings.backupEnabled || !settings.provider || settings.device) return [];
  const primary = settings.provider;
  const order: ProviderId[] = [...new Set<ProviderId>([primary, 'deepseek', 'openai', 'anthropic', 'gemini', 'grok'])];
  return order.flatMap(provider => {
    const model = settings.model[provider] || settings.models[provider]?.[0];
    if (!model || !PROVIDERS[provider].preferred.includes(model) || !settings.keys[provider]) return [];
    const verified = new Set(settings.models[provider] || []);
    const models = [model, ...PROVIDERS[provider].preferred.filter(m => m !== model && verified.has(m))];
    return [provider !== primary && settings.keys[provider], settings.spareKeys?.[provider]].flatMap(key =>
      key && key !== settings.keys[primary] ? models.map(model => ({ provider, model, apiKey: key })) : []);
  });
}

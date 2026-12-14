"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/Link";
import { useRouter } from "next/navigation";
import {
  PROVIDER_INFO,
  type ProviderId,
  type OpenSettingsOptions,
  useSettings,
  writeSettings,
  getSettings,
} from "@/components/settings-store";

import { PROVIDER_ORDER as ORDER } from "@/lib/provider-catalog";
import { ChoicePicker } from './ChoicePicker';
import { ConnectionMethodChoice, type ConnectionMethod } from './ConnectionMethod';
import { ComputerConnection } from './ComputerConnection';
import { openWelcome } from "./onboarding-store";
import { trapDialogFocus } from "./dialog-focus";
import { isSearchProvider } from '@/lib/web-lookup';
import { WebSearchSettings } from './WebLookup';
import { countUsage } from '@/lib/usage';

export function SettingsDialog() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const connectionCheck = useRef<AbortController | null>(null);
  const settings = useSettings();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<ProviderId>("anthropic");
  const [draft, setDraft] = useState("");
  const [spare, setSpare] = useState("");

  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startChat, setStartChat] = useState<string | null>(null);
  const [method, setMethod] = useState<ConnectionMethod>('computer');
  const [forSearch, setForSearch] = useState(false);

  useEffect(() => {
    const show = (event: Event) => {
      connectionCheck.current?.abort();
      connectionCheck.current = null;
      setBusy(false);
      const options = (event as CustomEvent<OpenSettingsOptions | undefined>).detail;
      setOpen(true);
      const current = getSettings();
      setMethod(options?.method ?? (options?.forSearch || options?.provider || (!current.device && current.provider && current.keys[current.provider]) ? 'api' : 'computer'));
      setError(null);
      setDraft(""); setSpare("");
      setReveal(false);
      setStartChat(options?.startChat && /^[a-z0-9-]+$/.test(options.startChat) ? options.startChat : null);
      setForSearch(options?.forSearch === true);
      setTab(options?.provider ?? settings.provider ?? "anthropic");
    };
    const hide = () => { connectionCheck.current?.abort(); connectionCheck.current = null; setBusy(false); dialog.current?.close(); setOpen(false); setDraft(""); setSpare(""); };
    window.addEventListener("sauce:open-settings", show);
    window.addEventListener("sauce:open-welcome", hide);
    return () => { window.removeEventListener("sauce:open-settings", show); window.removeEventListener("sauce:open-welcome", hide); };
  }, [settings.provider]);

  useEffect(() => () => { connectionCheck.current?.abort(); }, []);

  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const overflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = "hidden";
    return () => { element?.close(); document.body.style.overflow = overflow; };
  }, [open]);

  if (!open) return null;

  const info = PROVIDER_INFO[tab];
  const savedKey = settings.keys[tab];
  const models = settings.models[tab] ?? [];
  const model = settings.model[tab] ?? models[0];

  function close() {
    connectionCheck.current?.abort();
    connectionCheck.current = null;
    setBusy(false);
    dialog.current?.close();
    setOpen(false);
    setDraft(""); setSpare("");
    setReveal(false);
  }

  async function connect() {
    const key = draft.trim();
    if (!key || busy) return;
    const check = new AbortController();
    connectionCheck.current = check;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ provider: tab }),
        signal: check.signal,
      });
      const data = await res.json();
      if (check.signal.aborted || connectionCheck.current !== check) return;
      if (!res.ok) throw new Error(data.error || "Couldn't verify that key.");
      const current = getSettings();
      writeSettings({
        ...current,
        provider: forSearch ? current.provider : tab,
        device: forSearch ? current.device : undefined,
        ...(forSearch && isSearchProvider(tab) ? { searchProvider: tab } : {}),
        keys: { ...current.keys, [tab]: key },
        searchAccess: { ...current.searchAccess, [tab]: data.searchAccess },
        models: { ...current.models, [tab]: data.models },
        model: { ...current.model, [tab]: data.models[0] },
      });
      countUsage({ name: 'Key Connected', props: { provider: tab, purpose: forSearch ? 'search' : 'chat' } });
      setDraft(""); setSpare("");
    } catch (e) {
      if (!check.signal.aborted && connectionCheck.current === check) setError(e instanceof Error ? e.message : "Couldn't verify that key.");
    } finally {
      if (connectionCheck.current === check) { connectionCheck.current = null; setBusy(false); }
    }
  }

  function disconnect() {
    const keys = { ...settings.keys };
    const searchAccess = { ...settings.searchAccess };
    const spareKeys = { ...settings.spareKeys }; delete spareKeys[tab];
    delete keys[tab];
    delete searchAccess[tab];
    const nextProvider = settings.provider === tab ? (ORDER.find((p) => p !== tab && keys[p]) ?? null) : settings.provider;
    writeSettings({ ...settings, keys, spareKeys, searchAccess, provider: nextProvider });
  }

  return (
    <dialog
      ref={dialog}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none items-end justify-center border-0 bg-bg p-0 text-text sm:items-center sm:p-6 backdrop:bg-bg open:flex"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onKeyDown={trapDialogFocus}
      aria-label="Advanced model settings"
    >
      <div className="rise w-full sm:max-w-xl max-h-[calc(100dvh-24px)] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0e0e12] hairline p-6 sm:p-7 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-dim">Settings</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight">
              {forSearch ? 'Web search' : <>Connect your <span className="font-serif italic font-normal sauce-text">AI provider</span></>}
            </h2>
          </div>
          <button
            onClick={close}
            className="rounded-full p-2 text-muted hover:text-text hover:bg-panel-strong"
            aria-label="Close settings"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>

        {forSearch && <p className="mt-3 text-sm text-muted">Web research uses a connected OpenAI, Claude or Grok key. Your chat provider stays the same.</p>}

        {!forSearch && <ConnectionMethodChoice value={method} onChange={next => {
          connectionCheck.current?.abort(); connectionCheck.current = null; setBusy(false); setError(null); setReveal(false); setDraft(''); setMethod(next);
        }} />}
        {!forSearch && method === 'computer' && <div className="mt-4"><ComputerConnection mentor={startChat || undefined} onUseKey={() => setMethod('api')} onReady={() => { close(); if (startChat) router.push(`/chat/${startChat}`); }} /></div>}
        {(forSearch || method === 'api') && <>
        <div className="mt-5 grid grid-cols-3 sm:grid-cols-5 gap-1 rounded-2xl bg-panel p-1 hairline">
          {ORDER.filter(p => !forSearch || isSearchProvider(p)).map((p) => {
            const connected = !!settings.keys[p];
            return (
              <button
                key={p}
                aria-pressed={tab === p}
                disabled={busy}
                onClick={() => {
                  setTab(p);
                  setError(null);
                  setDraft(""); setSpare("");
                  setReveal(false);
                }}
                className={`relative rounded-xl px-2 py-2.5 text-sm font-medium transition disabled:opacity-50 ${
                  tab === p ? "bg-panel-strong text-text" : "text-muted hover:text-text"
                }`}
              >
                {PROVIDER_INFO[p].label}
                {connected && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-good" />}
              </button>
            );
          })}
        </div>

        <div className="mt-5 space-y-3">
          {savedKey ? (
            <>
              <div className="flex items-center justify-between rounded-2xl bg-panel hairline px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{info.label} API key saved</p>
                  <p className="font-mono text-xs text-dim truncate">
                    {savedKey.slice(0, 7)}••••••••{savedKey.slice(-4)}
                  </p>
                </div>
                <button onClick={disconnect} className="text-xs text-muted hover:text-text underline underline-offset-4">
                  Remove from this browser
                </button>
              </div>
              {model && <div className="mt-3"><p className="mb-1.5 text-xs text-muted">Model</p>
                <ChoicePicker field label="API model" value={model} options={(models.length ? models : [model]).map((id, i) => ({ id, label: id, detail: i === 0 ? 'Recommended' : undefined }))}
                  onChange={value => writeSettings({ ...getSettings(), model: { ...getSettings().model, [tab]: value } })} /></div>}
              {forSearch && isSearchProvider(tab) && <button onClick={() => { writeSettings({ ...settings, searchProvider: tab }); close(); }} className="w-full rounded-2xl sauce-bg px-4 py-3 text-sm font-semibold text-white">Use {info.label} for web search</button>}
              {!forSearch && (settings.device || settings.provider !== tab) && (
                <button
                  onClick={() => writeSettings({ ...settings, provider: tab, device: undefined })}
                  className="w-full rounded-2xl sauce-bg px-4 py-3 text-sm font-semibold text-white"
                >
                  Use {info.label} for chats
                </button>
              )}
              {!settings.device && settings.provider === tab && (
                <p className="text-xs text-good">Active: all chats use {info.label} · {model}</p>
              )}
            </>
          ) : (
            <>
              <p id="key-handling" className="text-xs leading-relaxed text-muted">For website chats, Sauce receives this key over HTTPS and forwards requests to {info.label}. The key is saved in this browser until you remove it and is never stored by Sauce. <a href="/security" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">Is my key safe? ↗</a></p>
              <div className="flex gap-2">
                <div className="relative min-w-0 flex-1">
                  <input
                    aria-label={`${info.label} API key`}
                    aria-describedby="key-handling"
                    type={reveal ? "text" : "password"}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && connect()}
                    placeholder={info.keyHint}
                    disabled={busy}
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-2xl bg-panel hairline px-4 py-3 pr-14 font-mono text-sm outline-none placeholder:text-dim focus:ring-2 focus:ring-sauce/40"
                  />
                  <button
                    onClick={() => setReveal((r) => !r)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-dim hover:text-text"
                    type="button"
                  >
                    {reveal ? "hide" : "show"}
                  </button>
                </div>
                <button
                  onClick={connect}
                  disabled={busy || !draft.trim()}
                  className="rounded-2xl sauce-bg px-5 text-sm font-semibold text-white disabled:opacity-40"
                >
                  {busy ? "Checking…" : "Connect"}
                </button>
              </div>
              <p className="text-xs text-dim">
                {info.note}. No key yet?{" "}
                <a href={info.keyUrl} target="_blank" rel="noreferrer" className="text-muted underline underline-offset-4 hover:text-text">
                  Get {info.label === "OpenAI" ? "an" : "a"} {info.label} key ↗
                </a>
              </p>
              <p className="text-xs text-muted">
                Use a dedicated key, separate from production. Restrict its permissions and configure an enforced spending limit where available. A spending alert alone does not stop charges.{" "}
                <a href="/trust#limits" target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-text">Provider controls ↗</a>
              </p>
            </>
          )}
          {error && <p role="alert" className="rounded-xl bg-[#361f24] px-3 py-2 text-xs text-red-300">{error}</p>}
        </div>

        <details className="mt-4 rounded-2xl border border-line bg-panel p-4">
          <summary className="cursor-pointer text-sm">Backup providers</summary>
          <label className="mt-3 flex items-center gap-3 text-sm"><input type="checkbox" checked={!!settings.backupEnabled} onChange={e=>writeSettings({...settings, backupEnabled:e.target.checked})}/> Switch when API credit runs out</label>
          <p className="mt-2 text-xs text-muted">A backup receives the conversation and bills your account. Sauce tries a second key for the same provider first, then a connected provider that supports the message.</p>
          {settings.keys[tab] && <label className="mt-4 block text-sm">Second {info.label} key<input type="password" autoComplete="off" maxLength={512} value={spare} placeholder={settings.spareKeys?.[tab] ? 'Saved on this device' : 'Optional backup key'} onChange={e=>setSpare(e.target.value)} className="my-2 block w-full rounded-lg border border-line bg-bg p-2"/><button type="button" disabled={!spare.trim() || spare.trim() === settings.keys[tab]} onClick={()=>{writeSettings({...settings,spareKeys:{...settings.spareKeys,[tab]:spare.trim()}});setSpare('');}}>Save backup key</button>{settings.spareKeys?.[tab] && <button type="button" className="ml-4" onClick={()=>{const keys={...settings.spareKeys};delete keys[tab];writeSettings({...settings,spareKeys:keys});}}>Remove backup</button>}</label>}
        </details>
        <details open={forSearch} className="mt-5 rounded-2xl border border-line bg-[#141419] p-4">
          <summary className="cursor-pointer text-sm text-muted">Advanced web settings</summary>
          <div className="mt-4"><WebSearchSettings settings={settings} disabled={busy} /></div>
        </details>

        <div className="mt-4 rounded-2xl border border-line bg-[#141419] p-4">
          <label className="flex items-center justify-between gap-4 text-sm text-text">
            Search mentor knowledge by meaning
            <input type="checkbox" disabled={busy} checked={settings.hybridSearch !== false}
              onChange={event => writeSettings({ ...settings, hybridSearch: event.target.checked })}
              className="h-4 w-4 accent-orange-500" />
          </label>
          <p className="mt-2 text-xs leading-relaxed text-muted">Sauce covers this search. A short excerpt of your current and recent questions goes to OpenAI to find relevant research, even if your replies use another provider. Uploads and your saved product profile are not included. Turn this off to use keyword search only.</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">Bot checks and daily counters using hashed identifiers protect the free search allowance. If a limit is reached, chat continues with keyword search.</p>
        </div>

        <div className="mt-6 rounded-2xl bg-panel hairline p-4 text-xs leading-relaxed text-muted">
          <p className="font-medium text-text">Saved in this browser. Used through our server.</p>
          <p className="mt-1.5">
            Your browser saves the key until you remove it here. Sauce uses it over HTTPS to contact {info.label} without storing it on the server. Each chat stays on this device until you enable private chat sync. Choosing Share saves a read-only copy of the message text for anyone with the link.{" "}
            <a href="/trust" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">See the key flow, checks and limits ↗</a>
          </p>
          <p className="mt-2">Removing a key here does not revoke it at {info.label}. Already-sent requests may finish. Revoke the key in your provider dashboard if you want to disable it there.</p>
        </div>
        {savedKey && <button onClick={() => {
          if (startChat && !forSearch && (settings.device || settings.provider !== tab)) writeSettings({ ...getSettings(), provider: tab, device: undefined });
          close();
          if (startChat) router.push(`/chat/${startChat}`);
        }} className="mt-5 w-full rounded-2xl sauce-bg px-4 py-3 text-sm font-semibold text-white">{startChat ? "Start chatting →" : "Done"}</button>}
        </>}
        {!forSearch && <nav aria-label="Other ways to use Sauce" className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-4"><Link href="/connect#ai-app" className="text-xs text-muted underline underline-offset-4">Use Sauce inside your AI app ↗</Link></nav>}
        <div className="mt-4 flex items-center justify-between gap-3 text-[11px] text-muted">
          <p>Sauce is free. Provider API charges may apply.</p>
          <button onClick={() => { close(); openWelcome(); }} className="shrink-0 underline underline-offset-4 hover:text-text">Getting started</button>
        </div>
      </div>
    </dialog>
  );
}

export function SettingsButton({ compact = false }: { compact?: boolean }) {
  const settings = useSettings();
  const connected = settings.device || (settings.provider && settings.keys[settings.provider]);
  const label = settings.device?.model ?? (connected ? PROVIDER_INFO[settings.provider!].label : "Connect AI");
  return (
    <button
      onClick={() => window.dispatchEvent(new Event("sauce:open-settings"))}
      aria-label="Advanced model settings"
      className="group inline-flex items-center gap-2 rounded-full bg-panel hairline px-3.5 py-2 text-sm text-muted transition hover:bg-panel-strong hover:text-text"
    >
      <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-good" : "bg-sauce animate-pulse"}`} />
      {compact && connected ? null : <span className={compact ? "hidden sm:inline" : ""}>{label}</span>}
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" className="opacity-60 group-hover:opacity-100">
        <path d="M10.5 2.5a3 3 0 0 0-2.83 4l-5.17 5.17V13.5h1.83l.67-.67V11.5h1.33l.67-.67V9.5h1.33l.84-.84a3 3 0 1 0 1.33-6.16Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

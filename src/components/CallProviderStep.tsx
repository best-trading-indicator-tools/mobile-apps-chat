"use client";

import { ComputerConnection } from './ComputerConnection';
import { useEffect, useRef, useState } from 'react';
import { activeConnection, getSettings, useSettings, writeSettings } from './settings-store';
import { PROVIDERS, PROVIDER_ORDER, type ProviderId } from '@/lib/provider-catalog';

const field = 'mt-2 w-full rounded-xl border border-line-strong bg-bg px-3 py-3 text-sm text-text outline-none focus:border-text';

/** Inline connection: keep the user inside the call's setup and never persist a key. */
export function CallProviderStep({ onContinue }: { onContinue: () => void }) {
  const settings = useSettings(), connection = activeConnection(settings);
  const [provider, setProvider] = useState<ProviderId>(connection?.provider || settings.provider || 'anthropic');
  const [key, setKey] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const check = useRef<AbortController | null>(null);
  useEffect(() => () => { check.current?.abort(); }, []);
  const info = PROVIDERS[provider], connected = connection?.provider === provider;
  async function connect() {
    if (busy || !key.trim()) return;
    const controller = new AbortController(); check.current = controller;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/models', { method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key.trim()}` }, body: JSON.stringify({ provider }) });
      const data = await response.json(); controller.signal.throwIfAborted();
      if (!response.ok) throw new Error(data.error || 'The provider could not verify this key.');
      if (!Array.isArray(data.models) || !data.models.length) throw new Error('This key has no supported chat models. Try another provider or check your API access.');
      const current = getSettings();
      writeSettings({ ...current, provider, keys: { ...current.keys, [provider]: key.trim() },
        searchAccess: { ...current.searchAccess, [provider]: data.searchAccess }, models: { ...current.models, [provider]: data.models }, model: { ...current.model, [provider]: data.models[0] } });
      setKey('');
    } catch (error) { if (!controller.signal.aborted) setError((error as Error).message); }
    finally { if (!controller.signal.aborted) setBusy(false); }
  }
  if (settings.device) return <div><ComputerConnection /><button type="button" onClick={onContinue} className="mt-4 w-full rounded-xl sauce-bg px-4 py-3 font-semibold text-white">Continue to Fish Audio →</button></div>;
  return <div>
    <ComputerConnection onReady={onContinue} />
    <details open={!!connection} className="mt-4"><summary className="cursor-pointer text-sm text-text">Advanced · use an API key</summary>
    <h3 className="text-2xl font-medium tracking-tight">First, the brain.</h3>
    <p className="mt-3 text-sm leading-relaxed text-muted">Your AI provider writes the mentor’s answers using the research and your chat. This is the LLM key. Fish Audio will handle the voice in the next step.</p>
    <label className="mt-6 block text-xs text-muted">AI provider<select aria-label="Call AI provider" value={provider} disabled={busy} className={field} onChange={event => {
      const next = event.target.value as ProviderId; setProvider(next); setKey(''); setError('');
      const current = getSettings(); if (current.keys[next] && current.model[next]) writeSettings({ ...current, provider: next });
    }}>{PROVIDER_ORDER.map(id => <option key={id} value={id}>{PROVIDERS[id].label}</option>)}</select></label>
    {connected ? <>
      <p role="status" className="mt-4 text-sm text-text">{info.label} is connected in this browser.</p>
      <label className="mt-4 block text-xs text-muted">Model<select aria-label="Call AI model" className={field} value={connection.model} onChange={event => { const current = getSettings(); writeSettings({ ...current, model: { ...current.model, [provider]: event.target.value } }); }}>
        {(settings.models[provider]?.length ? settings.models[provider]! : [connection.model]).map(model => <option key={model} value={model}>{model}</option>)}
      </select></label>
      <p className="mt-2 text-xs leading-relaxed text-dim">Model choice affects how quickly replies start. You can change it here.</p>
    </> : <form onSubmit={event => { event.preventDefault(); void connect(); }}>
      <label className="mt-4 block text-xs text-muted">Your {info.label} API key<input aria-label="Call AI API key" type="password" autoComplete="off" spellCheck={false} value={key} disabled={busy} onChange={event => setKey(event.target.value)} placeholder={info.keyHint} className={field} /></label>
      <a href={info.keyUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-text underline underline-offset-4">Get a {info.label} API key ↗</a>
      <button disabled={busy || !key.trim()} className="mt-5 w-full rounded-xl bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-900 disabled:opacity-40">{busy ? 'Checking your key…' : 'Connect AI provider'}</button>
    </form>}
    <p className="mt-4 text-xs leading-relaxed text-dim">Your provider bills its API usage separately. The key is saved in this browser until you remove it, and passes through Sauce to your provider.</p>
    {error && <p role="alert" className="mt-4 text-sm text-[#fda4af]">{error}</p>}
    {connected && <button onClick={onContinue} className="mt-6 w-full rounded-xl bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-900">Continue to Fish Audio →</button>}
  </details></div>;
}

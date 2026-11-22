'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { activeConnection, getSettings, useSettings, writeSettings } from './settings-store';
import { PROVIDERS, PROVIDER_ORDER, type ProviderId } from '@/lib/provider-catalog';
import { ChoicePicker } from './ChoicePicker';
import { ComputerConnection } from './ComputerConnection';
import { ConnectionMethodChoice, type ConnectionMethod } from './ConnectionMethod';

const field = 'mt-2 w-full rounded-xl border border-line-strong bg-bg px-3 py-3 text-sm text-text outline-none focus:border-text';
const primary = 'mt-5 w-full rounded-xl bg-zinc-100 px-4 py-3 text-sm font-medium text-zinc-900 disabled:opacity-40';

export function ProviderConnectionSetup({ onContinue, demo = true }: { onContinue?: () => void; demo?: boolean }) {
  const router = useRouter();
  const finish = onContinue ?? (() => router.push('/directory#mentors'));
  const nextLabel = onContinue ? 'Continue to Fish Audio →' : 'Choose a mentor →';
  const settings = useSettings(), connection = activeConnection(settings);
  const [method, setMethod] = useState<ConnectionMethod>(onContinue && connection?.apiKey ? 'api' : 'computer');
  const [provider, setProvider] = useState<ProviderId>(connection?.provider || settings.provider || 'anthropic');
  const [key, setKey] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const check = useRef<AbortController | null>(null);
  useEffect(() => () => { check.current?.abort(); }, []);
  const info = PROVIDERS[provider], saved = !!settings.keys[provider];
  const models = settings.models[provider] || [];
  const model = settings.model[provider] ?? models[0];
  function chooseMethod(next: ConnectionMethod) {
    check.current?.abort(); check.current = null; setBusy(false); setError(''); setKey(''); setMethod(next);
  }
  async function connect() {
    if (busy || !key.trim()) return;
    const controller = new AbortController(); check.current = controller;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/models', { method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key.trim() }, body: JSON.stringify({ provider }) });
      const data = await response.json(); controller.signal.throwIfAborted();
      if (!response.ok) throw new Error(data.error || 'The provider could not verify this key.');
      if (!Array.isArray(data.models) || !data.models.length) throw new Error('This key has no supported chat models. Try another provider or check your API access.');
      const current = getSettings();
      writeSettings({ ...current, provider, device: undefined, keys: { ...current.keys, [provider]: key.trim() },
        searchAccess: { ...current.searchAccess, [provider]: data.searchAccess }, models: { ...current.models, [provider]: data.models }, model: { ...current.model, [provider]: data.models[0] } });
      setKey('');
    } catch (err) { if (!controller.signal.aborted) setError((err as Error).message); }
    finally { if (!controller.signal.aborted) setBusy(false); }
  }
  return <div>
    <h3 className="text-2xl font-medium tracking-tight">{onContinue ? 'How should your mentor reply?' : 'Chat on Sauce'}</h3>
    <ConnectionMethodChoice value={method} onChange={chooseMethod} />
    {method === 'computer' ? <div className="mt-4">
      <ComputerConnection onReady={onContinue} onUseKey={() => chooseMethod('api')} demo={demo} />
      {settings.device && <button type="button" onClick={finish} className={primary}>{nextLabel}</button>}
    </div> : <div className="mt-5">
      <p className="mb-1.5 text-xs text-muted">API provider</p>
      <ChoicePicker field label="Call AI provider" title="Choose a provider" disabled={busy} value={provider} options={PROVIDER_ORDER.map(id => ({ id, label: PROVIDERS[id].label }))}
        onChange={id => { setProvider(id); setKey(''); setError(''); }} />
      {saved && model ? <>
        <p className="mt-3 text-sm text-muted">Use the {info.label} key saved in this browser.</p>
        <p className="mb-1.5 mt-4 text-xs text-muted">Model</p>
        <ChoicePicker field label="Call AI model" value={model} options={(models.length ? models : [model]).map(id => ({ id, label: id }))}
          onChange={value => { const current = getSettings(); writeSettings({ ...current, model: { ...current.model, [provider]: value } }); }} />
        <button type="button" className={primary} onClick={() => { writeSettings({ ...getSettings(), provider, device: undefined }); finish(); }}>{nextLabel}</button>
      </> : <form onSubmit={event => { event.preventDefault(); void connect(); }}>
        <label className="mt-4 block text-xs text-muted">Your {info.label} API key<input aria-label="Call AI API key" type="password" autoComplete="off" spellCheck={false} value={key} disabled={busy} onChange={event => setKey(event.target.value)} placeholder={info.keyHint} className={field} /></label>
        <a href={info.keyUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-xs text-text underline underline-offset-4">Get a {info.label} API key ↗</a>
        <button disabled={busy || !key.trim()} className={primary}>{busy ? 'Checking your key…' : 'Connect AI provider'}</button>
      </form>}
      <p className="mt-3 text-xs leading-relaxed text-muted">The key stays in this browser and passes through Sauce to {info.label}. Your provider bills API usage separately.</p>
      {error && <p role="alert" className="mt-3 text-sm text-[#fda4af]">{error}</p>}
    </div>}
  </div>;
}

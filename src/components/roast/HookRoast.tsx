'use client';

import { useState, type FormEvent } from 'react';
import type { RoastResult } from '@/lib/roast/types';
import { trackToolAction } from '@/lib/datafast-browser';
import { recordRoast, RoastProgress, RoastReport, type HistoryRow, type RoastMentor } from './RoastReport';

export type HookTile = { hook: string; brand: string; views: string; platform: string; url: string; image?: string };
const MAX = 280;
const EXAMPLES = [
  { label: 'A weak one', hook: 'Introducing FitPlan, the AI workout app that helps you reach your goals', category: 'health-fitness', app: 'FitPlan' },
  { label: 'A strong one', hook: 'WHAT is my husband’s alarm 😭', category: 'health-fitness', app: '' },
];

export function HookRoast({ roster, categories, tiles }: { roster: RoastMentor[]; categories: { id: string; label: string }[]; tiles: HookTile[] }) {
  const [hook, setHook] = useState('');
  const [category, setCategory] = useState('');
  const [app, setApp] = useState('');
  const [about, setAbout] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RoastResult | null>(null);
  const [previous, setPrevious] = useState<HistoryRow | null>(null);

  async function roast(event?: FormEvent, value = { hook, category, app, about }) {
    event?.preventDefault();
    if (value.hook.trim().split(/\s+/).length < 2) { setError('Paste the first line or two of your video, or a TikTok link.'); document.getElementById('roast-hook')?.focus(); return; }
    if (!value.category) { setError('Choose your app’s category so we compare you with the right hooks.'); document.getElementById('roast-niche')?.focus(); return; }
    setBusy(true); setError(''); setResult(null);
    trackToolAction('tool_interacted', 'hook-roast');
    try {
      const res = await fetch('/api/roast/hook', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });
      const data = await res.json().catch(() => ({ error: 'The roast failed this time. Try again in a minute.' }));
      if (!res.ok) throw new Error(data.error || 'The roast failed this time. Try again in a minute.');
      const r = data as RoastResult;
      setPrevious(recordRoast(r, `${value.category}:${(r.hook?.text ?? value.hook).trim().toLowerCase().slice(0, 80)}`));
      setResult(r);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  const preview = hook.trim() && !/^https?:\/\//i.test(hook.trim()) ? hook.trim() : '';
  return <>
    <div className="roast-hook-stage roast-aside" aria-hidden="true">
      <figure className="roast-hook-tile roast-hook-you">
        <span className="roast-hook-caption">{preview || 'Your hook goes here'}</span>
        <figcaption>You</figcaption>
      </figure>
      {tiles.slice(0, 3).map((t, i) => <figure key={t.url} className={`roast-hook-tile roast-phone-${i}`}>
        {t.image
          // eslint-disable-next-line @next/next/no-img-element -- stored first frame of the video
          ? <img className="roast-hook-frame" src={t.image} alt="" width={270} height={480} />
          : <span className="roast-hook-caption">{t.hook}</span>}
        <figcaption><span><b>{t.views}</b> views</span><small>{t.brand}</small></figcaption>
      </figure>)}
    </div>
    <form className="roast-form" onSubmit={roast} aria-busy={busy}>
      <label htmlFor="roast-hook">Your hook <span className="roast-count">{hook.length}/{MAX}</span></label>
      <textarea id="roast-hook" className="roast-hook-input" rows={3} maxLength={MAX} value={hook} disabled={busy}
        placeholder="The first line or two of your video, or a TikTok link" onChange={e => { setHook(e.target.value); setError(''); }} />
      <div className="roast-fields">
        <label><span>Category</span>
          <select id="roast-niche" value={category} onChange={e => { setCategory(e.target.value); setError(''); }} disabled={busy}>
            <option value="">Choose a category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select></label>
        <label><span>App name <em>optional</em></span><input value={app} maxLength={60} onChange={e => setApp(e.target.value)} placeholder="e.g. Cal AI" disabled={busy} /></label>
        <label className="roast-field-wide"><span>What does the app do? <em>optional</em></span><input value={about} maxLength={300} onChange={e => setAbout(e.target.value)} placeholder="e.g. counts calories from a photo of your plate" disabled={busy} /></label>
      </div>
      <div className="roast-submit-row">
        <button type="submit" className="roast-primary" disabled={busy}>{busy ? 'Roasting…' : 'Roast my hook'}</button>
        <div className="roast-examples"><span>Or try</span>{EXAMPLES.map(e => <button key={e.label} type="button" disabled={busy}
          onClick={() => { setHook(e.hook); setCategory(e.category); setApp(e.app); setAbout(''); void roast(undefined, { hook: e.hook, category: e.category, app: e.app, about: '' }); }}>{e.label}</button>)}</div>
      </div>
      {error && <p className="roast-error" role="alert">{error}</p>}
    </form>
    {busy && <RoastProgress kind="hook" />}
    {result && <RoastReport result={result} roster={roster} previous={previous} shots={[]}
      onAgain={() => { setResult(null); setHook(''); requestAnimationFrame(() => { document.getElementById('roast-hook')?.focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); }); }} />}
  </>;
}

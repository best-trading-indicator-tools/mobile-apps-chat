'use client';

import { useState, type FormEvent } from 'react';
import type { RoastResult } from '@/lib/roast/types';
import { trackToolAction } from '@/lib/datafast-browser';
import { recordRoast, RoastProgress, RoastReport, type HistoryRow, type RoastMentor } from './RoastReport';
import { defaultVia, OwnAiInvite, postRoast, type RoastVia } from './OwnAi';

const EXAMPLES = [
  { name: 'Cal AI', url: 'https://apps.apple.com/us/app/cal-ai-calorie-tracker/id6480417616' },
  { name: 'Umax', url: 'https://apps.apple.com/us/app/umax-become-hot/id6471026798' },
  { name: 'Duolingo', url: 'https://apps.apple.com/us/app/duolingo-learn-languages/id570060128' },
];
const appKey = (url: string) => /id(\d{5,15})/.exec(url)?.[1] ?? '';

export function AppStoreRoast({ roster }: { roster: RoastMentor[] }) {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RoastResult | null>(null);
  const [previous, setPrevious] = useState<HistoryRow | null>(null);
  // A roast runs on the visitor's own AI (OwnAi.tsx); with none connected yet, the page shows how to connect one.
  const [limit, setLimit] = useState(false);
  const [via, setVia] = useState<RoastVia | null>(null);

  async function roast(event?: FormEvent, value = url, how: RoastVia | null = via ?? defaultVia('images')) {
    event?.preventDefault();
    const link = value.trim();
    if (!/^https:\/\/apps\.apple\.com\/.+\/id\d{5,15}/i.test(link)) { setError('Paste a full App Store link, like https://apps.apple.com/us/app/…/id123456789'); return; }
    if (!how) { setError(''); setLimit(true); return; }
    setBusy(true); setError(''); setResult(null);
    trackToolAction('tool_interacted', 'app-store-roast');
    try {
      const { ok, data } = await postRoast('/api/roast/app-store', { url: link }, how);
      if (!ok) {
        if (data.code === 'own-ai') { setLimit(true); return; }
        throw new Error(typeof data.error === 'string' ? data.error : 'The roast failed this time. Try again in a minute.');
      }
      const r = data as unknown as RoastResult;
      setVia(how); setLimit(false);
      setPrevious(recordRoast(r, appKey(r.subject.url ?? '')));
      setResult(r);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return <>
    <form className="roast-form" onSubmit={roast} aria-busy={busy}>
      <label htmlFor="roast-url">Your App Store link</label>
      <div className="roast-input-row">
        <input id="roast-url" type="url" inputMode="url" autoComplete="off" spellCheck={false} placeholder="https://apps.apple.com/us/app/your-app/id123456789"
          value={url} onChange={e => { setUrl(e.target.value); setError(''); }} disabled={busy} />
        <button type="submit" className="roast-primary" disabled={busy}>{busy ? 'Roasting…' : 'Roast my listing'}</button>
      </div>
      <div className="roast-examples"><span>Or try</span>{EXAMPLES.map(e => <button key={e.name} type="button" disabled={busy} onClick={() => { setUrl(e.url); void roast(undefined, e.url); }}>{e.name}</button>)}</div>
      {error && <p className="roast-error" role="alert">{error}</p>}
    </form>
    {limit && !busy && <OwnAiInvite needs="images" busy={busy} onRun={how => void roast(undefined, url, how)} />}
    {busy && <RoastProgress kind="app-store" />}
    {result && <RoastReport result={result} roster={roster} previous={previous}
      shots={result.shots.map((src, i) => ({ src, label: `Screenshot ${i + 1}` }))}
      onAgain={() => { setResult(null); setUrl(''); requestAnimationFrame(() => { document.getElementById('roast-url')?.focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); }); }} />}
  </>;
}

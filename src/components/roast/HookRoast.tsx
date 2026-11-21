'use client';

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import type { RoastResult } from '@/lib/roast/types';
import { trackToolAction } from '@/lib/datafast-browser';
import { recordRoast, RoastProgress, RoastReport, type HistoryRow, type RoastMentor } from './RoastReport';
import { OwnAiInvite, postRoast, type RoastVia } from './OwnAi';

/** One stored viral hook: its first frame already shows the line. */
/** `post` is the original TikTok or Instagram post: cards never link to the library the views were read from. */
export type WallHook = { id: string; hook: string; views: number; viewsLabel: string; app: string; platform: string; post: string; image: string; category: string };
export type WallCategory = { id: string; label: string; count: number; image: string };
const MAX = 280;
const MONTH = 'month';
/** Fan slots left to right, with the rank shown in each: #1 sits in the middle. */
const FAN: [string, number][] = [['l2', 3], ['l1', 1], ['c', 0], ['r1', 2], ['r2', 4]];
const EXAMPLES = [
  { label: 'A weak one', hook: 'Introducing FitPlan, the AI workout app that helps you reach your goals', category: 'health-fitness', app: 'FitPlan' },
  { label: 'A strong one', hook: 'WHAT is my husband’s alarm 😭', category: 'health-fitness', app: '' },
];

function Frame({ h, className = '', eager = false }: { h: WallHook; className?: string; eager?: boolean }) {
  return <a className={`hk-card ${className}`} href={h.post} target="_blank" rel="noopener noreferrer" aria-label={`“${h.hook}”, ${h.viewsLabel} views, ${h.app} (opens the video on ${h.platform})`}>
    {/* eslint-disable-next-line @next/next/no-img-element -- stored first frame of the video */}
    <img src={h.image} alt="" width={270} height={480} loading={eager ? 'eager' : 'lazy'} />
    <span className="hk-views"><EyeIcon />{h.viewsLabel}</span>
    <span className="hk-app">{h.app}</span>
  </a>;
}
const EyeIcon = () => <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 3C4 3 1.5 8 1.5 8S4 13 8 13s6.5-5 6.5-5S12 3 8 3Zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" fill="currentColor" /></svg>;

export function HookRoast({ roster, categories, wall, month, intro }: { roster: RoastMentor[]; categories: WallCategory[]; wall: WallHook[]; month: string[]; intro: ReactNode }) {
  const [hook, setHook] = useState('');
  const [category, setCategory] = useState('');
  const [shown, setShown] = useState(MONTH);
  const [cycling, setCycling] = useState(true);
  const [all, setAll] = useState(false);
  const [app, setApp] = useState('');
  const [about, setAbout] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RoastResult | null>(null);
  const [previous, setPrevious] = useState<HistoryRow | null>(null);
  // Free roasts used up: the same roast on the visitor's own AI (OwnAi.tsx); later roasts keep that choice.
  const [limit, setLimit] = useState<'used' | 'paused' | null>(null);
  const [via, setVia] = useState<RoastVia>('free');

  const tabs = useMemo(() => [{ id: MONTH, label: '1M+ this month', count: month.length, image: wall.find(h => h.id === month[0])?.image ?? '' }, ...categories], [categories, month, wall]);
  const hooks = useMemo(() => shown === MONTH ? month.map(id => wall.find(h => h.id === id)!).filter(Boolean) : wall.filter(h => h.category === shown), [shown, month, wall]);
  // The fan: the five most-viewed hooks of the shown tab, #1 in the middle.
  const fan = hooks.slice(0, 5);

  // Like a channel guide: the tabs advance on their own until the visitor picks one.
  useEffect(() => {
    if (!cycling || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setShown(s => tabs[(tabs.findIndex(x => x.id === s) + 1) % tabs.length].id), 4200);
    return () => clearInterval(t);
  }, [cycling, tabs]);

  function pick(id: string) {
    setCycling(false); setShown(id); setAll(false);
    if (id !== MONTH) { setCategory(id); setError(''); }
  }

  async function roast(event?: FormEvent, value = { hook, category, app, about }, how: RoastVia = via) {
    event?.preventDefault();
    if (value.hook.trim().split(/\s+/).length < 2) { setError('Paste the first line or two of your video, or a TikTok link.'); document.getElementById('roast-hook')?.focus(); return; }
    if (!value.category) { setError('Choose your app’s category so we compare you with the right hooks.'); document.getElementById('roast-niche')?.focus(); return; }
    setBusy(true); setError(''); setResult(null); setCycling(false);
    trackToolAction('tool_interacted', 'hook-roast');
    try {
      const { ok, status, data } = await postRoast('/api/roast/hook', value, how);
      if (!ok) {
        if (data.code === 'free-limit') { setLimit(status === 429 ? 'used' : 'paused'); return; }
        throw new Error(typeof data.error === 'string' ? data.error : 'The roast failed this time. Try again in a minute.');
      }
      const r = data as unknown as RoastResult;
      setVia(how); setLimit(null);
      setPrevious(recordRoast(r, `${value.category}:${(r.hook?.text ?? value.hook).trim().toLowerCase().slice(0, 80)}`));
      setResult(r);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  const activeLabel = tabs.find(t => t.id === shown)?.label ?? '';
  return <>
    <section className="hk-hero">
      <div className="hk-hero-main">
        <div className="hk-copy">
          {intro}
          <form className="roast-form hk-form" onSubmit={roast} aria-busy={busy}>
            <label htmlFor="roast-hook">Your hook <span className="roast-count">{hook.length}/{MAX}</span></label>
            <textarea id="roast-hook" className="roast-hook-input" rows={2} maxLength={MAX} value={hook} disabled={busy}
              placeholder="The first line of your video, or a TikTok link" onChange={e => { setHook(e.target.value); setError(''); setCycling(false); }} />
            <div className="roast-fields">
              <label><span>Category</span>
                <select id="roast-niche" value={category} onChange={e => { setCategory(e.target.value); setError(''); if (e.target.value) pick(e.target.value); }} disabled={busy}>
                  <option value="">Choose a category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                </select></label>
              <label><span>App name <em>optional</em></span><input value={app} maxLength={60} onChange={e => setApp(e.target.value)} placeholder="e.g. Cal AI" disabled={busy} /></label>
              <label className="roast-field-wide"><span>What does the app do? <em>optional</em></span><input value={about} maxLength={300} onChange={e => setAbout(e.target.value)} placeholder="e.g. counts calories from a photo of your plate" disabled={busy} /></label>
            </div>
            <div className="roast-submit-row">
              <button type="submit" className="hk-primary" disabled={busy}>{busy ? 'Roasting…' : 'Roast my hook'}</button>
              <div className="roast-examples"><span>Or try</span>{EXAMPLES.map(e => <button key={e.label} type="button" disabled={busy}
                onClick={() => { setHook(e.hook); setCategory(e.category); pick(e.category); setApp(e.app); setAbout(''); void roast(undefined, { hook: e.hook, category: e.category, app: e.app, about: '' }); }}>{e.label}</button>)}</div>
            </div>
            {error && <p className="roast-error" role="alert">{error}</p>}
          </form>
        </div>
        <div className="hk-stage">
          <div className="hk-fan" key={shown}>
            {FAN.map(([slot, i]) => fan[i] && <Frame key={fan[i].id} h={fan[i]} className={`hk-fan-${slot}`} eager />)}
          </div>
          <p className="hk-fan-caption">{shown === MONTH
            ? <>The <b>most-viewed app hooks</b> of the last 30 days.</>
            : <>The <b>most-viewed {activeLabel} hooks</b>. Yours is scored against all {hooks.length}.</>}</p>
        </div>
      </div>
      <div className="hk-tabs" role="tablist" aria-label="Viral hooks by category">
        {tabs.map((t, i) => <button key={t.id} type="button" role="tab" aria-selected={shown === t.id} className={shown === t.id ? 'is-on' : ''} onClick={() => pick(t.id)}>
          <b>{i === 0 ? '★' : i}</b>
          {/* eslint-disable-next-line @next/next/no-img-element -- category's top hook frame */}
          {t.image && <img src={t.image} alt="" width={28} height={28} />}
          <span>{t.label}<small>{t.count} hooks</small></span>
        </button>)}
        <button type="button" className="hk-pause" onClick={() => setCycling(c => !c)} aria-label={cycling ? 'Stop cycling categories' : 'Cycle categories'}>{cycling ? 'Ⅱ' : '▶'}</button>
      </div>
    </section>

    {limit && !busy && <OwnAiInvite reason={limit} needs="text" busy={busy} onRun={how => void roast(undefined, { hook, category, app, about }, how)} />}
    {busy && <RoastProgress kind="hook" />}
    {result && <RoastReport result={result} roster={roster} previous={previous} shots={[]}
      onAgain={() => { setResult(null); setHook(''); requestAnimationFrame(() => { document.getElementById('roast-hook')?.focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); }); }} />}

    <section className="hk-browse" aria-label={`Top hooks: ${activeLabel}`}>
      <div className="hk-browse-head"><h2>{shown === MONTH ? 'App hooks over 1M views, last 30 days' : `Top ${activeLabel} hooks`}</h2><p>Measured views · tap to watch</p></div>
      <div className="hk-grid">{(all ? hooks : hooks.slice(0, 14)).map(h => <Frame key={h.id} h={h} />)}</div>
      {!all && hooks.length > 14 && <button type="button" className="hk-more" onClick={() => setAll(true)}>Show all {hooks.length}</button>}
    </section>
  </>;
}

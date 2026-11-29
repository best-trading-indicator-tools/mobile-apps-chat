'use client';

import { useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent } from 'react';
import type { ImageAttachment } from '@/lib/chat-types';
import type { RoastResult } from '@/lib/roast/types';
import { prepareImage } from '@/lib/images';
import { trackToolAction } from '@/lib/datafast-browser';
import { recordRoast, RoastProgress, RoastReport, type HistoryRow, type RoastMentor } from './RoastReport';
import { defaultVia, OwnAiInvite, postRoast, type RoastVia } from './OwnAi';

export type NicheTop = { app: string; image: string; width: number; height: number; revenue: string };
const MAX_STEPS = 5, MAX_LOCALE = 2, MAX_IMAGES = 6, TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export function PaywallRoast({ roster, niches, tops }: { roster: RoastMentor[]; niches: { id: string; label: string }[]; tops: Record<string, NicheTop[]> }) {
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [images2, setImages2] = useState<ImageAttachment[]>([]);
  const [appUrl, setAppUrl] = useState('');
  const [sent2, setSent2] = useState<ImageAttachment[]>([]);
  const localeInput = useRef<HTMLInputElement>(null);
  const [niche, setNiche] = useState('');
  const [app, setApp] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RoastResult | null>(null);
  const [sent, setSent] = useState<ImageAttachment[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);
  const [previous, setPrevious] = useState<HistoryRow | null>(null);
  // A roast runs on the visitor's own AI (OwnAi.tsx); with none connected yet, the page shows how to connect one.
  const [limit, setLimit] = useState(false);
  const [via, setVia] = useState<RoastVia | null>(null);
  const shown = tops[niche] ?? tops['health-fitness'] ?? [];

  async function add(files: File[]) {
    const pictures = files.filter(f => TYPES.includes(f.type));
    if (!pictures.length) { if (files.length) setError('Add PNG, JPEG or WebP screenshots.'); return; }
    const room = Math.min(MAX_STEPS - images.length, MAX_IMAGES - images.length - images2.length);
    if (room <= 0) { setError(`Up to ${MAX_STEPS} screenshots, one per step.`); return; }
    setPreparing(true); setError('');
    try {
      const ready = await Promise.all(pictures.slice(0, room).map(f => prepareImage(f, { maxBytes: 440_000 })));
      setImages(current => [...current, ...ready].slice(0, MAX_STEPS));
      if (pictures.length > room) setError(`Up to ${MAX_STEPS} screenshots: the extra ones were left out.`);
    } catch (e) { setError((e as Error).message); }
    finally { setPreparing(false); }
  }
  async function addLocale(files: File[]) {
    const pictures = files.filter(f => TYPES.includes(f.type));
    const room = Math.min(MAX_LOCALE - images2.length, MAX_IMAGES - images.length - images2.length);
    if (!pictures.length || room <= 0) { setError(room <= 0 ? `Up to ${MAX_IMAGES} screenshots in all.` : 'Add PNG, JPEG or WebP screenshots.'); return; }
    setPreparing(true); setError('');
    try {
      const ready = await Promise.all(pictures.slice(0, room).map(f => prepareImage(f, { maxBytes: 440_000 })));
      setImages2(current => [...current, ...ready.map((r, i) => ({ ...r, id: `locale-${Date.now()}-${i}` }))].slice(0, MAX_LOCALE));
    } catch (e) { setError((e as Error).message); }
    finally { setPreparing(false); }
  }
  const move = (i: number, by: number) => setImages(list => { const next = [...list]; const j = i + by; if (j < 0 || j >= next.length) return list; [next[i], next[j]] = [next[j], next[i]]; return next; });
  function drop(e: DragEvent) { e.preventDefault(); setDragging(false); void add([...e.dataTransfer.files]); }
  function paste(e: ClipboardEvent) { const files = [...e.clipboardData.files]; if (files.some(f => TYPES.includes(f.type))) { e.preventDefault(); void add(files); } }

  async function roast(event?: FormEvent, how: RoastVia | null = via ?? defaultVia('images')) {
    event?.preventDefault();
    if (!images.length) { setError('Add at least one paywall screenshot.'); return; }
    if (!niche) { setError('Choose your app’s category so we compare you with the right apps.'); document.getElementById('roast-niche')?.focus(); return; }
    if (appUrl.trim() && !/^https:\/\/apps\.apple\.com\/.+\/id\d{5,15}/i.test(appUrl.trim())) { setError('Paste a full App Store link, like https://apps.apple.com/us/app/…/id123456789, or leave it empty.'); return; }
    if (images.length + images2.length > MAX_IMAGES) { setError(`Up to ${MAX_IMAGES} screenshots in all. Remove a step or a second-country screen.`); return; }
    if (!how) { setError(''); setLimit(true); return; }
    setBusy(true); setError(''); setResult(null);
    trackToolAction('tool_interacted', 'paywall-roast');
    try {
      const { ok, data } = await postRoast('/api/roast/paywall', { images: images.map(({ mediaType, dataUrl }) => ({ mediaType, dataUrl })), images2: images2.map(({ mediaType, dataUrl }) => ({ mediaType, dataUrl })), niche, app, note, appUrl: appUrl.trim() }, how);
      if (!ok) {
        if (data.code === 'own-ai') { setLimit(true); return; }
        throw new Error(typeof data.error === 'string' ? data.error : 'The roast failed this time. Try again in a minute.');
      }
      const r = data as unknown as RoastResult;
      setVia(how); setLimit(false);
      setPrevious(recordRoast(r, `${niche}:${app.trim().toLowerCase() || 'paywall'}`));
      setSent(images); setSent2(images2); setResult(r);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return <>
    <div className="roast-paywall-stage roast-aside" aria-hidden="true">
      <figure className="roast-phone roast-phone-you">
        {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
        {images[0] ? <img src={images[0].dataUrl} alt="" /> : <span>Your paywall<br />goes here</span>}
        <figcaption>You</figcaption>
      </figure>
      {shown.slice(0, 3).map((p, i) => <figure key={p.app} className={`roast-phone roast-phone-${i}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- reference paywall */}
        <img src={p.image} alt="" width={p.width} height={p.height} /><figcaption>{p.app}<small>{p.revenue}</small></figcaption>
      </figure>)}
    </div>
    <form className="roast-form" onSubmit={roast} onPaste={paste} aria-busy={busy}>
      <div className={`roast-drop ${dragging ? 'is-dragging' : ''}`}
        onDragOver={e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) { e.preventDefault(); setDragging(true); } }}
        onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }} onDrop={drop}>
        <input ref={fileInput} id="roast-files" type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={e => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
        {images.length === 0
          ? <button type="button" className="roast-drop-empty" onClick={() => fileInput.current?.click()} disabled={busy}>
              <strong>Add your paywall screenshots</strong><span>Click, paste or drop · up to {MAX_STEPS}, one per step of a multi-step paywall</span></button>
          : <ol className="roast-steps">{images.map((img, i) => <li key={img.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
              <img src={img.dataUrl} alt={`Step ${i + 1}`} />
              <span className="roast-step-label">Step {i + 1}</span>
              <div className="roast-step-tools">
                <button type="button" aria-label={`Move step ${i + 1} earlier`} disabled={i === 0 || busy} onClick={() => move(i, -1)}>←</button>
                <button type="button" aria-label={`Remove step ${i + 1}`} disabled={busy} onClick={() => setImages(list => list.filter(x => x.id !== img.id))}>×</button>
                <button type="button" aria-label={`Move step ${i + 1} later`} disabled={i === images.length - 1 || busy} onClick={() => move(i, 1)}>→</button>
              </div>
            </li>)}
            {images.length < MAX_STEPS && <li><button type="button" className="roast-step-add" onClick={() => fileInput.current?.click()} disabled={busy}>+ Add step {images.length + 1}</button></li>}
          </ol>}
        {preparing && <p className="roast-hint">Preparing screenshots…</p>}
      </div>
      <details className="roast-locale" open={images2.length > 0 || undefined}>
        <summary>Sell in several countries? <span>Add the same paywall in a second country, or your App Store link, to check translation and local prices</span></summary>
        <div className="roast-locale-body">
          <input ref={localeInput} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={e => { void addLocale([...(e.target.files ?? [])]); e.target.value = ''; }} />
          <ol className="roast-steps roast-steps-small">{images2.map((img, i) => <li key={img.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
            <img src={img.dataUrl} alt={`Second country, screen ${i + 1}`} />
            <span className="roast-step-label">B{images2.length > 1 ? ` ${i + 1}` : ''}</span>
            <div className="roast-step-tools"><button type="button" aria-label={`Remove second-country screen ${i + 1}`} disabled={busy} onClick={() => setImages2(list => list.filter(x => x.id !== img.id))}>×</button></div>
          </li>)}
            {images2.length < MAX_LOCALE && <li><button type="button" className="roast-step-add" onClick={() => localeInput.current?.click()} disabled={busy}>+ Same paywall, another country</button></li>}
          </ol>
          <label className="roast-locale-url"><span>App Store link <em>optional · reads your in-app prices in 6 countries</em></span>
            <input type="url" inputMode="url" value={appUrl} maxLength={300} onChange={e => { setAppUrl(e.target.value); setError(''); }} placeholder="https://apps.apple.com/us/app/your-app/id123456789" disabled={busy} /></label>
        </div>
      </details>
      <div className="roast-fields">
        <label><span>Category</span>
          <select id="roast-niche" value={niche} onChange={e => { setNiche(e.target.value); setError(''); }} disabled={busy}>
            <option value="">Choose a category</option>{niches.map(n => <option key={n.id} value={n.id}>{n.label}</option>)}
          </select></label>
        <label><span>App name <em>optional</em></span><input value={app} maxLength={60} onChange={e => setApp(e.target.value)} placeholder="e.g. Cal AI" disabled={busy} /></label>
        <label className="roast-field-wide"><span>Anything we should know? <em>optional</em></span><input value={note} maxLength={400} onChange={e => setNote(e.target.value)} placeholder="e.g. shown after onboarding, 2% of viewers start a trial" disabled={busy} /></label>
      </div>
      <div className="roast-submit-row">
        <button type="submit" className="roast-primary" disabled={busy || preparing}>{busy ? 'Roasting…' : `Roast my paywall${images.length > 1 ? ` (${images.length} steps)` : ''}`}</button>
        <p>Your screenshots go to the AI model for this roast only. They are not stored.</p>
      </div>
      {error && <p className="roast-error" role="alert">{error}</p>}
    </form>
    {limit && !busy && <OwnAiInvite needs="images" busy={busy} onRun={how => void roast(undefined, how)} />}
    {busy && <RoastProgress kind="paywall" />}
    {result && <RoastReport result={result} roster={roster} previous={previous} images={sent}
      shots={[...sent.map((img, i) => ({ src: img.dataUrl, label: sent.length > 1 ? `Step ${i + 1}` : 'Your paywall' })), ...sent2.map((img, i) => ({ src: img.dataUrl, label: `Second country${sent2.length > 1 ? ` ${i + 1}` : ''}` }))]}
      onAgain={() => { setResult(null); setImages([]); setImages2([]); setAppUrl(''); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
  </>;
}

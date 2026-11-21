'use client';

import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent } from 'react';
import type { ImageAttachment } from '@/lib/chat-types';
import type { RoastResult } from '@/lib/roast/types';
import { prepareImage } from '@/lib/images';
import { trackToolAction } from '@/lib/datafast-browser';
import { videoScreens } from '@/lib/screen-frames';
import { videoTime } from '@/lib/video-types';
import { recordRoast, RoastProgress, RoastReport, type HistoryRow, type RoastMentor } from './RoastReport';
import { fitImages, OwnAiInvite, postRoast, type RoastVia } from './OwnAi';

export type FilmFrame = { image: string; screen: number; caption: string };
export type Film = { frames: FilmFrame[]; total: number; width: number; height: number; capturedAt: string; url: string };
const MAX = 24, TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const isVideo = (f: File) => f.type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(f.name);
/** Marks on the 13-screen rail: what each captured screen does. */
const MARK: Record<number, string> = { 4: 'q', 5: 'q', 6: 'q', 8: 'q', 9: 'ask', 13: 'value' };

export function OnboardingRoast({ roster, categories, film }: { roster: RoastMentor[]; categories: { id: string; label: string }[]; film: Film }) {
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [category, setCategory] = useState('');
  const [app, setApp] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RoastResult | null>(null);
  const [sent, setSent] = useState<ImageAttachment[]>([]);
  const [previous, setPrevious] = useState<HistoryRow | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  // Screens cut from a recording keep their time; the duration tells the roast they came from a video.
  const [times, setTimes] = useState<Record<string, number>>({});
  const [recording, setRecording] = useState<{ duration: number; checked: number; name: string } | null>(null);
  const [reading, setReading] = useState<number | null>(null);
  const [limit, setLimit] = useState<'used' | 'paused' | null>(null);
  const [via, setVia] = useState<RoastVia>('free');
  // The captured screens play once in order (under five seconds) and stop on the first lesson; a click takes over.
  const last = film.frames.length - 1;
  const [shown, setShown] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; };
  useEffect(() => {
    // Reduced motion: no playback, straight to the first lesson.
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer.current = setInterval(() => setShown(i => { if (reduced || i >= last) { stop(); return last; } return i + 1; }), reduced ? 0 : 900);
    return stop;
  }, [last]);
  const frame = film.frames[shown];

  async function add(files: File[]) {
    const video = files.find(isVideo);
    if (video) { await addVideo(video); return; }
    const pictures = files.filter(f => TYPES.includes(f.type));
    if (!pictures.length) { if (files.length) setError('Add PNG, JPEG or WebP screenshots, or an MP4 or MOV screen recording.'); return; }
    const room = MAX - images.length;
    if (room <= 0) { setError(`Up to ${MAX} screens. Keep the ones from launch to the paywall or first result.`); return; }
    setPreparing(true); setError('');
    try {
      const ready = await Promise.all(pictures.slice(0, room).map(f => prepareImage(f, { maxBytes: 340_000 })));
      setImages(current => [...current, ...ready].slice(0, MAX));
      if (pictures.length > room) setError(`Up to ${MAX} screens: the extra ones were left out.`);
    } catch (e) { setError((e as Error).message); }
    finally { setPreparing(false); }
  }
  /** A screen recording becomes its distinct screens, read frame by frame in this browser. */
  async function addVideo(file: File) {
    setPreparing(true); setError(''); setReading(0);
    try {
      const out = await videoScreens(file, AbortSignal.timeout(180_000), setReading, MAX);
      setImages(out.screens);
      setTimes(Object.fromEntries(out.screens.map((s, i) => [s.id, out.times[i]])));
      setRecording({ duration: out.duration, checked: out.checked, name: file.name });
    } catch (e) { setError((e as Error).name === 'TimeoutError' ? 'Reading this recording took too long. Trim it to the onboarding and try again.' : (e as Error).message); }
    finally { setPreparing(false); setReading(null); }
  }
  const move = (i: number, by: number) => setImages(list => { const next = [...list]; const j = i + by; if (j < 0 || j >= next.length) return list; [next[i], next[j]] = [next[j], next[i]]; return next; });
  function drop(e: DragEvent) { e.preventDefault(); setDragging(false); void add([...e.dataTransfer.files]); }
  function paste(e: ClipboardEvent) { const files = [...e.clipboardData.files]; if (files.some(f => TYPES.includes(f.type))) { e.preventDefault(); void add(files); } }

  async function roast(event?: FormEvent, how: RoastVia = via) {
    event?.preventDefault();
    if (!images.length) { setError('Add your onboarding screenshots or a screen recording, in the order users see them.'); return; }
    if (!category) { setError('Choose your app’s category so we compare you with the right apps.'); document.getElementById('roast-category')?.focus(); return; }
    setBusy(true); setError(''); setResult(null);
    trackToolAction('tool_interacted', 'onboarding-roast');
    try {
      const fitted = await fitImages(images);
      const fromVideo = recording && images.every(i => times[i.id] !== undefined) ? { duration: recording.duration, times: images.map(i => times[i.id]) } : undefined;
      const { ok, status, data } = await postRoast('/api/roast/onboarding', { images: fitted.map(({ mediaType, dataUrl }) => ({ mediaType, dataUrl })), category, app, note, ...(fromVideo ? { video: fromVideo } : {}) }, how);
      if (!ok) {
        if (data.code === 'free-limit') { setLimit(status === 429 ? 'used' : 'paused'); return; }
        throw new Error(typeof data.error === 'string' ? data.error : 'The roast failed this time. Try again in a minute.');
      }
      const r = data as unknown as RoastResult;
      setVia(how); setLimit(null);
      setPrevious(recordRoast(r, `${category}:${app.trim().toLowerCase() || 'onboarding'}`));
      setSent(images); setResult(r);
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  const captured = new Date(`${film.capturedAt}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  return <>
    <figure className="ob-stage roast-aside">
      <div className="ob-screen">
        {/* eslint-disable-next-line @next/next/no-img-element -- captured reference screen */}
        <img key={frame.image} src={frame.image} alt={`Duolingo screen ${frame.screen} of ${film.total}: ${frame.caption}`} width={film.width} height={film.height} />
        <span className={`ob-frame-tag${frame.screen === film.total ? ' is-value' : ''}`}><b>{frame.screen}</b>{frame.caption}</span>
      </div>
      <div className="ob-rail" role="group" aria-label={`Duolingo’s web onboarding: ${film.total} screens. Pick a captured screen.`}>
        {Array.from({ length: film.total }, (_, i) => {
          const at = film.frames.findIndex(f => f.screen === i + 1), mark = MARK[i + 1] ? `ob-${MARK[i + 1]}` : '';
          return at >= 0
            ? <button key={i} type="button" className={`ob-tick ob-pick ${mark}`} aria-pressed={at === shown} aria-label={`Screen ${i + 1}: ${film.frames[at].caption}`} onClick={() => { stop(); setShown(at); }}><span>{i + 1}</span></button>
            : <span key={i} className={`ob-tick ${mark}`} aria-hidden="true" />;
        })}
      </div>
      <p className="ob-legend" aria-hidden="true"><span className="ob-q">Question</span><span className="ob-ask">Permission ask</span><span className="ob-value">First value</span></p>
      <figcaption className="ob-stage-caption"><b>{film.total} screens to the first lesson. No account yet.</b><span>Duolingo’s real web onboarding, captured {captured}. Yours goes on the same rail.</span></figcaption>
    </figure>
    <form className="roast-form" onSubmit={roast} onPaste={paste} aria-busy={busy}>
      <div className={`roast-drop ${dragging ? 'is-dragging' : ''}`}
        onDragOver={e => { if ([...e.dataTransfer.items].some(i => i.kind === 'file')) { e.preventDefault(); setDragging(true); } }}
        onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false); }} onDrop={drop}>
        <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm,.mov,.m4v" multiple hidden onChange={e => { void add([...(e.target.files ?? [])]); e.target.value = ''; }} />
        {images.length === 0
          ? <button type="button" className="roast-drop-empty" onClick={() => fileInput.current?.click()} disabled={busy}>
              <strong>Add your first-session screens</strong><span>Screenshots in order (up to {MAX}), or one screen recording: we cut it into screens, frame by frame</span></button>
          : <ol className="roast-steps">{images.map((img, i) => <li key={img.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
              <img src={img.dataUrl} alt={`Screen ${i + 1}`} />
              <span className="roast-step-label">{times[img.id] !== undefined ? `${i + 1} · ${videoTime(times[img.id]).replace(/\.\d$/, '')}` : `Screen ${i + 1}`}</span>
              <div className="roast-step-tools">
                <button type="button" aria-label={`Move screen ${i + 1} earlier`} disabled={i === 0 || busy} onClick={() => move(i, -1)}>←</button>
                <button type="button" aria-label={`Remove screen ${i + 1}`} disabled={busy} onClick={() => { setImages(list => list.filter(x => x.id !== img.id)); if (images.length === 1) setRecording(null); }}>×</button>
                <button type="button" aria-label={`Move screen ${i + 1} later`} disabled={i === images.length - 1 || busy} onClick={() => move(i, 1)}>→</button>
              </div>
            </li>)}
            {images.length < MAX && <li><button type="button" className="roast-step-add" onClick={() => fileInput.current?.click()} disabled={busy}>+ Add screen {images.length + 1}</button></li>}
          </ol>}
        {preparing && <p className="roast-hint" role="status">{reading !== null ? `Reading your recording frame by frame… ${reading}%` : 'Preparing screenshots…'}</p>}
        {recording && !preparing && <p className="roast-hint">{images.length} screens found in {Math.round(recording.duration)} s of {recording.name} ({recording.checked} frames compared). Remove repeats or reorder before roasting.</p>}
      </div>
      <div className="roast-fields">
        <label><span>Category</span>
          <select id="roast-category" value={category} onChange={e => { setCategory(e.target.value); setError(''); }} disabled={busy}>
            <option value="">Choose a category</option>{categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select></label>
        <label><span>App name <em>optional</em></span><input value={app} maxLength={60} onChange={e => setApp(e.target.value)} placeholder="e.g. Cal AI" disabled={busy} /></label>
        <label className="roast-field-wide"><span>Anything we should know? <em>optional</em></span><input value={note} maxLength={400} onChange={e => setNote(e.target.value)} placeholder="e.g. 22 screens in total, 30% of new users open it again on day 2" disabled={busy} /></label>
      </div>
      <div className="roast-submit-row">
        <button type="submit" className="roast-primary" disabled={busy || preparing}>{busy ? 'Roasting…' : `Roast my onboarding${images.length > 1 ? ` (${images.length} screens)` : ''}`}</button>
        <p>Your screenshots go to the AI model for this roast only. They are not stored.</p>
      </div>
      {error && <p className="roast-error" role="alert">{error}</p>}
    </form>
    {limit && !busy && <OwnAiInvite reason={limit} needs="images" busy={busy} onRun={how => void roast(undefined, how)} />}
    {busy && <RoastProgress kind="onboarding" />}
    {result && <RoastReport result={result} roster={roster} previous={previous} images={sent}
      shots={sent.map((img, i) => ({ src: img.dataUrl, label: `Screen ${i + 1}` }))}
      onAgain={() => { setResult(null); setImages([]); setTimes({}); setRecording(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />}
  </>;
}

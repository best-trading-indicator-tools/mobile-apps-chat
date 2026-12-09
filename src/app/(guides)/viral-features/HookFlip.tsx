'use client';

import Image from 'next/image';
import { useState } from 'react';
import { HOOK_FLIP, captionTop, nicheLabel } from '@/lib/seo/viral-features';

/** Splits “You’re not X. You’re just Y.” into its two beats. */
const beats = (hook: string) => { const i = hook.indexOf('. '); return i < 0 ? [hook, ''] : [hook.slice(0, i + 1), hook.slice(i + 2)]; };

/** One hook across every niche: pick a niche, the frame shows its line and the shot that follows it. */
export function HookFlip() {
  const [pick, setPick] = useState(0);
  const [copied, setCopied] = useState(false);
  const row = HOOK_FLIP.rows[pick];
  const [first, second] = beats(row.hook);
  const copy = async () => {
    try { await navigator.clipboard.writeText(row.hook); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* the line stays selectable on screen */ }
  };
  return <div className="mt-7 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <div className="lg:sticky lg:top-24 lg:self-start">
      <figure aria-label={`${nicheLabel(row.niche)}: ${row.hook}`} className="mx-auto w-full max-w-[20rem] overflow-hidden rounded-[1.75rem] border border-line-strong bg-panel shadow-[0_24px_60px_rgba(0,0,0,0.55)]">
        <div className="relative aspect-[9/16] bg-[#141416]">
          {/* Sauce’s idea photo from the same niche, reused as the video’s background. */}
          <Image key={row.photo} src={row.photo} alt="" fill sizes="320px" className="preview-swap object-cover" />
          <div className="absolute inset-x-4 top-4 flex items-center justify-between text-[12px] font-semibold">
            <span className="rounded-full bg-[#0b0b0c] px-2.5 py-0.5 font-mono text-[#bdbcba]">0:01</span>
            <span className="rounded-full bg-[#0b0b0c] px-2.5 py-0.5 text-[#e8e7e5]">{nicheLabel(row.niche)}</span>
          </div>
          {/* The line sits above or below the face (captionTop), never on it, and below the top row. */}
          <div key={pick} className="preview-swap absolute inset-x-4 flex flex-col items-center gap-1.5 text-center" style={{ top: `max(${captionTop(row.photo, true)}%, 52px)` }}>
            <p className="rounded-lg bg-white px-2.5 py-1 text-xl font-extrabold leading-tight text-[#0b0b0c]">{first}</p>
            <p className="rounded-lg bg-sauce px-2.5 py-1 text-xl font-extrabold leading-tight text-bg">{second}</p>
          </div>
        </div>
        <figcaption className="border-t border-line px-5 py-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-dim">Next shot · in the app</p>
          <p key={pick} className="preview-swap mt-1 text-[0.95rem] leading-6 text-[#d8d7d5]">{row.then}</p>
        </figcaption>
      </figure>
      <div className="mx-auto mt-3 flex max-w-[20rem] justify-center">
        <button type="button" onClick={copy} className="inline-flex min-h-10 items-center rounded-full border border-line-strong bg-bg px-4 text-[13px] font-semibold text-text hover:border-text">
          {copied ? 'Copied ✓' : 'Copy this line'}
        </button>
      </div>
    </div>
    <div className="min-w-0">
      <ul className="grid gap-x-4 sm:grid-cols-2" aria-label="The hook in each niche">
        {HOOK_FLIP.rows.map((r, i) => <li key={r.niche}>
          <button type="button" onClick={() => setPick(i)} aria-pressed={i === pick}
            className={`w-full border-b py-2.5 text-left transition-colors duration-150 ${i === pick ? 'border-sauce' : 'border-line hover:border-line-strong'}`}>
            <span className={`block text-[12px] font-semibold uppercase tracking-[0.12em] ${i === pick ? 'text-sauce' : 'text-dim'}`}>{nicheLabel(r.niche)}</span>
            <span className={`mt-0.5 block text-[0.95rem] leading-6 ${i === pick ? 'text-text' : 'text-[#bdbcba]'}`}>{r.hook}</span>
          </button>
        </li>)}
      </ul>
    </div>
  </div>;
}

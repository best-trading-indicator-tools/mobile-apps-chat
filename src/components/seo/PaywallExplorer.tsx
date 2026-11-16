'use client';
import { useState } from 'react';
import type { GalleryCard, PaywallFilter } from '@/lib/seo/paywall-library';

// Filter a niche's real paywalls by what they show. Filters combine (all must match).
export function PaywallExplorer({ cards, filters, wide }: { cards: GalleryCard[]; filters: readonly { id: PaywallFilter; label: string }[]; wide?: boolean }) {
  const [on, setOn] = useState<PaywallFilter[]>([]);
  const toggle = (id: PaywallFilter) => setOn(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id]);
  const shown = cards.filter(c => on.every(f => c.tags.includes(f)));
  const count = (id: PaywallFilter) => cards.filter(c => [...on.filter(x => x !== id), id].every(f => c.tags.includes(f))).length;
  return <div className="mt-8">
    <div role="group" aria-label="Filter paywalls" className="flex flex-wrap gap-2">
      {filters.map(f => { const active = on.includes(f.id); const n = count(f.id); return <button key={f.id} type="button" aria-pressed={active} disabled={!n && !active} onClick={() => toggle(f.id)}
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce disabled:opacity-40 ${active ? 'border-text bg-text font-medium text-bg' : 'border-line text-muted hover:border-line-strong hover:text-text'}`}>
        {f.label}<span className={`tabular-nums ${active ? 'text-bg/70' : 'text-dim'}`}>{n}</span>
      </button>; })}
      {on.length > 0 && <button type="button" onClick={() => setOn([])} className="min-h-10 px-2 text-sm text-sauce underline underline-offset-4">Clear</button>}
    </div>
    <p className="mt-3 text-sm text-dim" aria-live="polite">{shown.length} of {cards.length} {wide ? 'pricing pages' : 'paywalls'}</p>
    {shown.length === 0 && <p className="mt-4 rounded-2xl border border-line p-5 text-muted">No paywall matches all of these. Remove a filter.</p>}
    <ul className={`mt-4 grid gap-3 ${wide ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'}`}>{shown.map(c => <li key={c.id} className="min-w-0">
      <figure className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-[#0f0f12]">
        <a href={c.image} target="_blank" rel="noopener" className="block bg-[#0b0b0d]" aria-label={`Open the ${c.app} screenshot`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- original screenshots keep their own aspect ratio */}
          <img src={c.image} alt={`${c.app} ${wide ? 'pricing page' : 'paywall screen'}`} width={c.width} height={c.height} loading="lazy" decoding="async" className={`w-full object-cover ${wide ? 'aspect-[16/9] object-left-top' : 'aspect-[9/16] object-top'}`} />
        </a>
        <figcaption className="flex flex-1 flex-col p-3">
          <span className="font-semibold text-text">{c.app}</span>
          <span className="text-xs text-dim">{c.revenue}</span>
          {c.headline && <span className="mt-2 line-clamp-2 text-sm leading-5 text-[#d8d7d5]">“{c.headline}”</span>}
          <span className="mt-2.5 flex flex-wrap gap-1">{c.facts.map(f => <span key={f} className="rounded-md bg-[#1c1c21] px-1.5 py-0.5 text-[12px] text-muted">{f}</span>)}</span>
          <a href={c.sourcePage} target="_blank" rel="noopener" className="mt-auto pt-2.5 text-xs text-dim underline underline-offset-2 hover:text-text">{wide ? 'Pricing page ↗' : 'via Adapty Paywall Library ↗'}</a>
        </figcaption>
      </figure>
    </li>)}</ul>
  </div>;
}

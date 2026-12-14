'use client';

import Image from 'next/image';
import Link from '@/components/Link';
import { useMemo, useState } from 'react';
import type { IdeaCard } from '@/lib/ideas';

const PROOF = [
  { id: 'all', label: 'All receipts' },
  { id: 'indie', label: 'Indie founders report revenue' },
  { id: 'incumbents', label: 'Store estimates only' },
] as const;
const SORT = [
  { id: 'picked', label: 'Our picks first' },
  { id: 'money', label: 'Most money' },
  { id: 'rank', label: 'Best chart rank' },
  { id: 'views', label: 'Most creator views' },
] as const;

const views = (v: string | null) => { const m = v?.match(/([\d.]+)([KMB]?)/); return m ? Number(m[1]) * ({ K: 1e3, M: 1e6, B: 1e9 }[m[2]] ?? 1) : 0; };

export function IdeaGrid({ cards, categories }: { cards: IdeaCard[]; categories: { id: string; label: string }[] }) {
  const [category, setCategory] = useState('all');
  const [proof, setProof] = useState<(typeof PROOF)[number]['id']>('all');
  const [sort, setSort] = useState<(typeof SORT)[number]['id']>('picked');
  const shown = useMemo(() => cards
    .filter(c => (category === 'all' || c.category === category) && (proof === 'all' || c.proof === proof))
    .sort((a, b) => sort === 'picked' ? 0 : sort === 'rank' ? (a.rank?.rank ?? 999) - (b.rank?.rank ?? 999) : sort === 'views' ? views(b.views) - views(a.views) : (b.receipt?.monthly ?? 0) - (a.receipt?.monthly ?? 0)),
  [cards, category, proof, sort]);
  const present = categories.filter(c => cards.some(card => card.category === c.id));
  const chip = 'min-h-10 rounded-full border px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce';
  return <section aria-label="Ideas" className="mt-10">
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ id: 'all', label: 'All' }, ...present].map(c => <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)}
          className={`${chip} shrink-0 ${category === c.id ? 'border-text bg-text text-bg' : 'border-line-strong bg-panel text-muted hover:text-text'}`}>{c.label}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="sr-only" htmlFor="idea-proof">Proof</label>
        <select id="idea-proof" value={proof} onChange={e => setProof(e.target.value as typeof proof)} className="min-h-10 rounded-full border border-line-strong bg-panel px-3 text-sm">
          {PROOF.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <label className="sr-only" htmlFor="idea-sort">Sort</label>
        <select id="idea-sort" value={sort} onChange={e => setSort(e.target.value as typeof sort)} className="min-h-10 rounded-full border border-line-strong bg-panel px-3 text-sm">
          {SORT.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <span aria-live="polite" className="text-sm text-dim">{shown.length} {shown.length === 1 ? 'idea' : 'ideas'}</span>
      </div>
    </div>
    <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map(card => <li key={card.slug} className="min-w-0"><IdeaCardView card={card} /></li>)}</ul>
  </section>;
}

export function IdeaCardView({ card }: { card: IdeaCard }) {
  return <Link href={`/ideas/${card.slug}`} className="group flex h-full flex-col rounded-2xl border border-line bg-panel p-5 transition-colors hover:border-line-strong hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce">
    <div className="flex items-center justify-between gap-3">
      <span className="flex -space-x-2.5">{card.icons.map(icon => <Image key={icon.src} src={icon.src} alt={icon.name} title={icon.name} width={40} height={40} className="rounded-[10px] border-2 border-panel group-hover:border-panel-strong" />)}</span>
      <span className="text-xs text-dim">{card.categoryLabel}</span>
    </div>
    <h3 className="mt-4 text-[17px] font-semibold leading-snug">{card.title}</h3>
    {card.receipt && <div className="mt-auto pt-5">
      <div className="border-t border-dashed border-line-strong pt-4">
        <p className="flex items-baseline gap-2"><span className="font-mono text-2xl font-semibold tabular-nums">{card.receipt.amount}</span><span className="text-sm text-dim">/ month</span>
          <span className={`ms-auto rounded-full px-2 py-0.5 text-xs ${card.receipt.kind === 'reported' ? 'bg-sauce-soft text-[#ffb38f]' : 'bg-[#1d1d23] text-muted'}`}>{card.receipt.kind === 'reported' ? 'founder-reported' : 'estimate'}</span></p>
        <p className="mt-1 truncate text-[13px] text-muted">{card.receipt.who} · {card.receipt.when}{card.receipt.historical ? ' · past figure' : ''}</p>
      </div>
      <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-[#d8d7d5]">
        {card.rank && <span><span className="font-semibold tabular-nums">#{card.rank.rank}</span> <span className="text-dim">Top Grossing · {card.rank.app}</span></span>}
        {card.views && <span><span className="font-semibold tabular-nums">{card.views}</span> <span className="text-dim">creator views</span></span>}
        {card.strength === 'thin' && <span className="text-[#ffb38f]">Thin receipts</span>}
      </p>
    </div>}
  </Link>;
}

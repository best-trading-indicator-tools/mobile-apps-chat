import type { Metadata } from 'next';
import Link from '@/components/Link';
import { Suspense } from 'react';
import { cacheLife } from 'next/cache';
import { readBoard, type Player } from '@/lib/growth-iq/board';
import { TRACKS, TRACK_IDS } from '@/lib/growth-iq/tracks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle } from '@/components/seo/PageParts';

const title = 'Growth IQ: Test Your App Growth Knowledge Against Real Benchmarks';
const description = 'Three free 10-question quizzes on paywalls, trials and retention, and paid acquisition, built from published app benchmarks. Post your score to the public board.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/growth-iq' }, openGraph: { title, description, url: '/growth-iq' } };

async function board(): Promise<Player[] | null> {
  'use cache';
  cacheLife('minutes');
  try { return await readBoard(); } catch { return null; }
}

async function Board() {
  const players = await board();
  if (!players) return <p className="mt-4 rounded-2xl border border-line p-5 text-muted">The board is unavailable right now. Your quiz still works.</p>;
  if (!players.length) return <div className="mt-4 rounded-2xl border border-line-strong bg-panel p-6">
    <p className="text-lg font-semibold">The board is empty.</p>
    <p className="mt-1 text-muted">The first handles on it own the screenshots. Pass a track and post yours.</p>
  </div>;
  return <ol className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line">{players.slice(0, 50).map((p, i) => <li key={p.player}>
    <Link href={'/growth-iq/p/' + p.player} className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 px-4 py-3 hover:bg-panel sm:grid-cols-[2.5rem_1fr_repeat(3,5.5rem)_4.5rem]">
      <span className={`tabular-nums font-semibold ${i < 3 ? 'text-sauce' : 'text-dim'}`}>#{i + 1}</span>
      <span className="truncate font-medium">@{p.handle}</span>
      {TRACK_IDS.map(t => <span key={t} className="hidden text-right text-sm tabular-nums text-muted sm:block">{p.tracks[t] ? `${p.tracks[t]!.score}/${p.tracks[t]!.total}` : '—'}</span>)}
      <span className="text-right font-semibold tabular-nums">{p.total}</span>
    </Link>
  </li>)}</ol>;
}

export default function GrowthIqPage() {
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Growth IQ', path: '/growth-iq' }]),
      { '@type': 'WebPage', '@id': ORIGIN + '/growth-iq', name: title, description, url: ORIGIN + '/growth-iq',
        hasPart: TRACK_IDS.map(t => ({ '@type': 'Quiz', name: `Growth IQ: ${TRACKS[t].name}`, url: `${ORIGIN}/growth-iq/${t}`, educationalLevel: TRACKS[t].level, isAccessibleForFree: true })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Growth IQ' }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Free challenge · 3 tracks · 70% to pass</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">What’s your <span className="font-serif font-normal italic sauce-text">Growth IQ?</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">Ten questions per track, each answer read from a published app benchmark. Learn the numbers behind paywalls, trials and ads, then put your @handle on the board.</p>
    </header>

    <ul className="mt-8 grid gap-4 md:grid-cols-3">{TRACK_IDS.map((t, i) => <li key={t} className="min-w-0">
      <Link href={'/growth-iq/' + t} className="group flex h-full flex-col rounded-3xl border border-line-strong bg-panel p-5 hover:border-[#5a6068] hover:bg-panel-strong">
        <span className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-dim"><span>Track 0{i + 1}</span><span>{TRACKS[t].level}</span></span>
        <span className="mt-6 text-2xl font-semibold group-hover:text-sauce">{TRACKS[t].name}</span>
        <span className="mt-2 text-muted">{TRACKS[t].blurb}</span>
        <span className="mt-auto pt-6 text-sm font-medium text-sauce">Start · 10 questions →</span>
      </Link>
    </li>)}</ul>

    <SectionTitle id="board">Leaderboard</SectionTitle>
    <div className="mt-2 hidden grid-cols-[2.5rem_1fr_repeat(3,5.5rem)_4.5rem] gap-3 px-4 text-xs uppercase tracking-[0.12em] text-dim sm:grid">
      <span /> <span>Player</span>{TRACK_IDS.map(t => <span key={t} className="text-right">{TRACKS[t].name.split(' ')[0]}</span>)}<span className="text-right">Total</span>
    </div>
    <Suspense fallback={<p role="status" className="mt-4 text-muted">Loading the board…</p>}><Board /></Suspense>
    <p className="mt-3 text-xs leading-5 text-dim">Best score per player and track; ties go to whoever got there first. Posting needs a free Sauce account and shows only your @handle. New scores appear within a few minutes.</p>

    <section className="mt-12 grid gap-4 sm:grid-cols-3">
      {[['Learn', 'Every answer explains the number and links to its benchmark page.'], ['Post', 'Pass a track, pick an @handle and post your best score.'], ['Share', 'Your score card has its own link and preview image for X.']].map(([h, p]) => <div key={h} className="rounded-2xl border border-line p-5">
        <h2 className="font-semibold">{h}</h2><p className="mt-1 text-sm leading-6 text-muted">{p}</p>
      </div>)}
    </section>
  </main>;
}

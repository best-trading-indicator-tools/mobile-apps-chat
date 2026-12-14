import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { cacheLife } from 'next/cache';
import { readPlayer } from '@/lib/growth-iq/board';
import { TRACKS, TRACK_IDS, rankTitle } from '@/lib/growth-iq/tracks';
import { Breadcrumb } from '@/components/seo/PageParts';
import { RemoveFromBoard } from '@/components/growth-iq/RemoveFromBoard';

async function player(id: string) {
  'use cache';
  cacheLife('minutes');
  try { return await readPlayer(id); } catch { return null; }
}

export async function generateMetadata({ params }: PageProps<'/growth-iq/p/[player]'>): Promise<Metadata> {
  const p = await player((await params).player);
  if (!p) return { robots: { index: false } };
  const title = `@${p.handle}: Growth IQ ${p.total}/${p.max}`;
  const description = `@${p.handle}'s Growth IQ score card on GimmeTheSauce. Think you know your app benchmarks better? Take a track.`;
  // Player cards are user-generated: shareable, never indexed.
  return { title, description, robots: { index: false, follow: true }, openGraph: { title, description, url: '/growth-iq/p/' + p.player } };
}

async function Card({ params }: { params: PageProps<'/growth-iq/p/[player]'>['params'] }) {
  const p = await player((await params).player);
  if (!p) notFound();
  return <>
    <section className="mt-6 overflow-hidden rounded-3xl border border-line-strong bg-panel">
      <div className="p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Growth IQ score card</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">@{p.handle}</h1>
        <p className="mt-2 text-lg text-muted"><span className="font-semibold tabular-nums text-text">{p.total}/{p.max}</span> across {Object.keys(p.tracks).length} of {TRACK_IDS.length} tracks</p>
      </div>
      <ul className="grid divide-y divide-line border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">{TRACK_IDS.map(t => { const s = p.tracks[t]; return <li key={t} className="p-5">
        <p className="text-xs uppercase tracking-[0.12em] text-dim">{TRACKS[t].level}</p>
        <p className="mt-1 font-medium">{TRACKS[t].name}</p>
        {s ? <p className="mt-3 text-3xl font-semibold tabular-nums">{s.score}<span className="text-dim">/{s.total}</span> <span className="block text-sm font-normal text-muted">{rankTitle(s.score, s.total)}</span></p>
          : <Link href={'/growth-iq/' + t} className="mt-3 inline-block text-sm text-sauce underline underline-offset-4">Not taken yet</Link>}
      </li>; })}</ul>
    </section>
    <div className="mt-6 flex flex-wrap gap-2">
      <Link href="/growth-iq" className="inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">Take the challenge ↗</Link>
      <Link href="/growth-iq#board" className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-sm font-medium hover:bg-panel-strong">Leaderboard</Link>
    </div>
    <RemoveFromBoard />
  </>;
}

export const instant = false;

// The player id is only known at request time, so read it inside the Suspense boundary.
export default function PlayerPage({ params }: PageProps<'/growth-iq/p/[player]'>) {
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Growth IQ', href: '/growth-iq' }, { name: 'Score card' }]} />
    <Suspense fallback={<p role="status" className="mt-6 text-muted">Loading the score card…</p>}><Card params={params} /></Suspense>
  </main>;
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { cacheLife } from 'next/cache';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { get } from '@vercel/blob';
import { z } from 'zod';
import { SauceLogo } from '@/components/SauceLogo';
import { PERSONA_ROSTER } from '@/lib/founders';
import { STATS_BLOB, type StatsSnapshot } from '@/lib/public-stats';
import baseline from '@/data/public-stats-baseline.json';
import { StatsDashboard } from './StatsDashboard';
import './stats.css';

const title = 'The Sauce Index';
const description = 'Daily, weekly and monthly chat starts and the AI mentors app builders message most on GimmeTheSauce.';
export const metadata: Metadata = {
  title: title + ' · Public stats', description, alternates: { canonical: '/stats' },
  openGraph: { title, description, url: '/stats', type: 'website' },
};

const count = z.number().int().nonnegative();
const breakdown = z.record(z.string(), count);
const snapshotSchema = z.object({
  version: z.literal(2), updatedAt: z.iso.datetime(), since: z.iso.date(),
  days: z.array(z.object({ date: z.iso.date(), starts: count, mentors: breakdown,
    modes: breakdown.optional(), sizes: breakdown.optional(), pairs: breakdown.optional(),
    cohorts: breakdown.optional(), sameDay: breakdown.optional(), nextDay: breakdown.optional() })),
});
const firstReport = snapshotSchema.parse(baseline);

async function readSnapshot(): Promise<StatsSnapshot> {
  'use cache';
  cacheLife('minutes');
  try {
    const file = await get(STATS_BLOB, { access: 'private', useCache: false, abortSignal: AbortSignal.timeout(4500) });
    if (file?.statusCode === 200) {
      const snapshot = snapshotSchema.parse(await new Response(file.stream).json());
      if (snapshot.since === firstReport.since && snapshot.updatedAt >= firstReport.updatedAt) return snapshot;
    }
  } catch { /* Keep the last bundled, dated report available during storage outages. */ }
  return firstReport;
}

function SignalPrint() {
  // Offset contours give the conversation mark the depth of a stack of printed sheets.
  const outline = 'M-80 -41 C-80 -53 -68 -59 -50 -59 H55 C73 -59 84 -47 84 -32 V23 C84 40 72 48 55 48 H-19 L-58 74 L-51 48 H-55 C-72 48 -80 37 -80 24 Z';
  return <svg className="index-print" viewBox="0 0 360 215" fill="none" aria-hidden="true">
    <g stroke="#38342f" strokeWidth="1"><path d="M16 22h14m-7-7v14M329 22h14m-7-7v14M16 188h14m-7-7v14M329 188h14m-7-7v14" /></g>
    <g transform="translate(180 107) rotate(-13) skewX(-13)">
      {Array.from({ length: 16 }, (_, index) => <path key={index} d={outline} transform={`translate(${35 - index * 4.1} ${13 - index * 1.9})`}
        fill="#171513" stroke={index < 5 ? '#976447' : '#ff9866'} strokeWidth="1.05" />)}
      <g transform="translate(-27 -16)" stroke="#ff9e71" strokeWidth="1.4">
        <path d="M-46 -27H49M-46 -20H49M-46 -13H49M-46 -6H49M-46 1H30M-46 8H30M-46 15H11" />
      </g>
    </g>
  </svg>;
}

async function reportAtRequestTime() {
  await connection();
  const snapshot = await readSnapshot();
  return { snapshot, delayed: Date.now() - Date.parse(snapshot.updatedAt) > 27 * 60 * 60 * 1000 };
}

async function Report() {
  const { snapshot, delayed } = await reportAtRequestTime();
  const mentors = PERSONA_ROSTER.map(({ slug, name, avatar }) => ({ slug, name, avatar }));
  return <StatsDashboard snapshot={snapshot} roster={mentors} delayed={delayed} />;
}

export default function StatsPage() {
  return <div className="index-page">
    <header className="index-top"><div className="index-wrap index-nav">
      <Link aria-label="GimmeTheSauce home" href="/"><SauceLogo compact /></Link>
      <nav aria-label="Stats navigation"><span className="index-nav-current">Public stats</span><Link href="/start">Find a mentor <span aria-hidden="true">↗</span></Link></nav>
    </div></header>
    <main className="index-wrap">
      <section className="index-masthead" aria-labelledby="index-title">
        <div><div className="index-kicker"><i /> Open dashboard</div>
          <h1 id="index-title">The Sauce <em>Index.</em></h1>
          <p>A field report on the conversations app builders start<br className="index-break" /> and the mentors they turn to.</p>
        </div>
        <div className="index-plate"><SignalPrint /><span>FIG. 01 <b>/</b> CONVERSATION SIGNAL</span></div>
      </section>
      <Suspense fallback={<p role="status" className="index-loading">Loading the latest activity…</p>}><Report /></Suspense>
    </main>
    <footer className="index-wrap index-footer"><span>GimmeTheSauce <b>/</b> Public stats</span><Link href="/">Back to Sauce ↗</Link></footer>
  </div>;
}

'use client';
import Link from '@/components/Link';
import { useId, useState } from 'react';
import { positionOf, type CheckerMetric } from '@/lib/seo/benchmark-position';

const BAND_TONE = { bottom: 'text-[#ff8f8f]', below: 'text-[#f5c26b]', above: 'text-[#9fe0b4]', top: 'text-[#6fe0a0]', top10: 'text-[#6fe0a0]' } as const;
const BAND_LABEL = { bottom: 'Weakest quarter', below: 'Below median', above: 'Above median', top: 'Best quarter', top10: 'Top 10%' } as const;
const field = 'mt-1.5 block min-h-11 w-full rounded-xl border border-line-strong bg-[#0f0f12] px-3 text-base text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce';

/** Type one of your rates and see where it sits among apps in your category. Nothing leaves the browser. */
export function BenchmarkChecker({ metrics, mentorNames }: { metrics: CheckerMetric[]; mentorNames: Record<string, string> }) {
  const id = useId();
  const [metricId, setMetricId] = useState(metrics[0].id);
  const metric = metrics.find(m => m.id === metricId)!;
  const segmentNames = Object.keys(metric.segments);
  const [segmentPick, setSegment] = useState('All categories');
  const segment = metric.segments[segmentPick] ? segmentPick : segmentNames[0];
  const regionNames = Object.keys(metric.segments[segment]);
  const [regionPick, setRegion] = useState('All regions');
  const region = metric.segments[segment][regionPick] ? regionPick : regionNames[0];
  const [raw, setRaw] = useState('');
  const q = metric.segments[segment][region];
  const value = Number(raw.replace(',', '.').replace(/[$%\s]/g, ''));
  const valid = raw.trim() !== '' && Number.isFinite(value) && value >= 0;
  const pos = valid ? positionOf(metric, q, value) : undefined;

  // Scale: 0 to a little past the larger of p90 (or p75) and the value. Lower-is-better metrics read right to left.
  const top = Math.max(q.p90 ?? q.p75 * 1.4, valid ? value : 0) * 1.12 || 1;
  const at = (v: number) => {
    const x = Math.min(v / top, 1) * 100;
    return metric.better === 'higher' ? x : 100 - x;
  };
  const fmt = (v: number) => metric.unit === '$' ? `$${v.toFixed(2)}` : `${+v.toFixed(2)}%`;
  const ticks = [
    { label: '25th', v: q.p25 }, { label: 'Median', v: q.median }, { label: '75th', v: q.p75 },
    ...(q.p90 !== undefined ? [{ label: '90th', v: q.p90 }] : []),
  ];
  const lo = Math.min(at(q.p25), at(q.p75)), hi = Math.max(at(q.p25), at(q.p75));

  return <div className="rounded-3xl border border-line-strong bg-panel p-5 sm:p-7">
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <label className="text-sm text-muted lg:col-span-2" htmlFor={id + 'm'}>Metric
        <select id={id + 'm'} value={metricId} onChange={e => setMetricId(e.target.value)} className={field}>
          <optgroup label="Paywall and trials">{metrics.filter(m => !m.id.startsWith('meta')).map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</optgroup>
          <optgroup label="Meta ads">{metrics.filter(m => m.id.startsWith('meta')).map(m => <option key={m.id} value={m.id}>{m.label}</option>)}</optgroup>
        </select>
      </label>
      <label className="text-sm text-muted" htmlFor={id + 's'}>Category
        <select id={id + 's'} value={segment} onChange={e => setSegment(e.target.value)} disabled={segmentNames.length < 2} className={field + ' disabled:opacity-60'}>
          {segmentNames.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </label>
      <label className="text-sm text-muted" htmlFor={id + 'r'}>Region
        <select id={id + 'r'} value={region} onChange={e => setRegion(e.target.value)} disabled={regionNames.length < 2} className={field + ' disabled:opacity-60'}>
          {regionNames.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
      </label>
    </div>
    <p className="mt-3 text-sm text-dim">{metric.measures}.</p>

    <label htmlFor={id + 'v'} className="mt-6 block text-sm font-medium text-text">Your number</label>
    <div className="mt-1.5 flex max-w-xs items-center rounded-xl border border-line-strong bg-[#0f0f12] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-sauce">
      {metric.unit === '$' && <span className="ps-3 text-lg text-dim">$</span>}
      <input id={id + 'v'} inputMode="decimal" autoComplete="off" value={raw} onChange={e => setRaw(e.target.value)}
        placeholder={String(q.median)} className="min-h-12 w-full bg-transparent px-3 text-2xl font-semibold tabular-nums text-text outline-none placeholder:text-[#4a4a52]" />
      {metric.unit === '%' && <span className="pe-3 text-lg text-dim">%</span>}
    </div>

    <figure className="mt-8" aria-hidden={!pos}>
      <div className="relative h-14">
        <div className="absolute inset-x-0 top-6 h-2 rounded-full bg-[#1c1c21]" />
        <div className="absolute top-6 h-2 rounded-full bg-[#3a3a44]" style={{ left: lo + '%', width: hi - lo + '%' }} />
        {ticks.map(t => <div key={t.label} className="absolute top-4 h-6 w-px bg-[#6b6b76]" style={{ left: at(t.v) + '%' }} />)}
        {pos && <div className="absolute top-[18px] size-5 -translate-x-1/2 rounded-full border-2 border-bg bg-sauce shadow-[0_0_0_2px_#ff6b2c] transition-[left] duration-500 ease-out motion-reduce:transition-none" style={{ left: at(value) + '%' }} />}
      </div>
      <div className="relative h-10 text-[12px] leading-4 text-muted">
        {ticks.map((t, i) => <span key={t.label} className={`absolute -translate-x-1/2 whitespace-nowrap text-center ${i % 2 ? 'top-5' : 'top-0'}`} style={{ left: at(t.v) + '%' }}>{t.label} <span className="tabular-nums text-text">{fmt(t.v)}</span></span>)}
      </div>
      <figcaption className="sr-only">Quartiles for {metric.label}, {segment}, {region}.</figcaption>
    </figure>
    <p className="mt-1 text-xs text-dim">{metric.better === 'higher' ? 'Higher is better' : 'Lower is better, so the scale runs right to left'}. Shaded: the middle half of apps.</p>

    <div aria-live="polite" className="mt-6 min-h-24 rounded-2xl border border-line bg-bg p-4">
      {pos ? <>
        <p className={`text-sm font-semibold uppercase tracking-[0.12em] ${BAND_TONE[pos.band]}`}>{BAND_LABEL[pos.band]}</p>
        <p className="mt-1.5 text-lg leading-7 text-text">{pos.sentence}</p>
        <p className="mt-1 text-sm text-muted">Compared with {segment === 'All apps' ? 'subscription apps advertising on Meta' : segment === 'All categories' ? 'all categories' : segment + ' apps'}, {region.toLowerCase() === 'all regions' ? 'all regions' : region}. Medians across apps, not targets.</p>
      </> : <p className="text-muted">Type your number to see where it sits. It stays in this browser.</p>}
    </div>

    <div className="mt-5 flex flex-wrap gap-2">
      <Link href={'/benchmarks/' + metric.benchmark} className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-panel-strong">Read the {metric.label.toLowerCase()} benchmark ↗</Link>
      <Link href={`/chat/${metric.mentor}`} className="inline-flex min-h-11 items-center rounded-full bg-sauce px-4 text-sm font-semibold text-bg hover:bg-[#ff824d]">Ask {mentorNames[metric.mentor] ?? 'the report mentor'} what to test ↗</Link>
    </div>
    <p className="mt-4 text-xs leading-5 text-dim">Source: <a href={metric.source.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-text">{metric.source.name}</a>, {metric.source.period}. Compare like with like: the same denominator, window and region as the report.</p>
  </div>;
}

'use client';
import Link from '@/components/Link';
import { useState } from 'react';

export type FunnelRegion = { region: string; trialStart: string; cancel24h: string; trialToPaid: string; viewToPaid: string };

const n = (v: string) => Number(v.replace(/[^0-9.]/g, ''));

function Segmented({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  return <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
    {options.map(option => <button key={option} type="button" role="radio" aria-checked={option === value} onClick={() => onChange(option)}
      className={`min-h-9 rounded-full border px-3 text-sm transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce ${option === value ? 'border-text bg-text font-medium text-bg' : 'border-line text-muted hover:border-line-strong hover:text-text'}`}>
      {option}
    </button>)}
  </div>;
}

/** The paywall funnel from one cohort table: view → trial → paid, with the day-one leak. */
export function BenchmarkFunnel({ regions, source }: { regions: FunnelRegion[]; source: { label: string; href: string } }) {
  const [name, setName] = useState(regions[0].region);
  const r = regions.find(x => x.region === name) ?? regions[0];
  const steps = [
    { label: 'Paywall viewers who start a trial', value: r.trialStart, scale: 12, note: 'Apps with trials' },
    { label: 'Trials cancelled within 24 hours', value: r.cancel24h, scale: 100, note: 'Auto-renew turned off', leak: true },
    { label: 'Trials that convert to paid', value: r.trialToPaid, scale: 100 },
    { label: 'Paywall viewers who pay within 30 days', value: r.viewToPaid, scale: 4, note: 'With or without a trial', focus: true },
  ];
  return <section aria-labelledby="funnel-title" className="rounded-3xl border border-line-strong bg-panel p-5 sm:p-7">
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">Median subscription app</p>
        <h2 id="funnel-title" className="mt-2 text-xl font-semibold">Where paywall viewers go</h2>
      </div>
      <Segmented label="Region" options={regions.map(x => x.region)} value={name} onChange={setName} />
    </div>
    <ol className="mt-6 space-y-4" aria-live="polite">
      {steps.map(step => <li key={step.label}>
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-[#d8d7d5]">{step.label}{step.note && <span className="text-dim"> · {step.note}</span>}</span>
          <span className={`shrink-0 font-semibold tabular-nums ${step.focus ? 'text-2xl text-sauce' : step.leak ? 'text-lg text-[#ffc3a5]' : 'text-lg text-text'}`}>{step.value}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-[#232329]" aria-hidden="true">
          <div className={`h-2 rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${step.focus ? 'bg-sauce' : step.leak ? 'bg-[#ffc3a5]' : 'bg-[#9fe0c7]'}`}
            style={{ width: `${Math.min(100, (n(step.value) / step.scale) * 100)}%` }} />
        </div>
      </li>)}
    </ol>
    <p className="mt-5 text-xs leading-5 text-dim">Bars use a different scale per row so small rates stay visible. Source: <a href={source.href} target="_blank" rel="noopener" className="underline underline-offset-4 hover:text-text">{source.label} ↗</a></p>
  </section>;
}

export type CategoryCard = { category: string; href: string; items: { label: string; value?: string; href: string }[] };

/** Pick an app category and see its medians across every benchmark that reports it. */
export function CategoryPicker({ categories }: { categories: CategoryCard[] }) {
  const [name, setName] = useState(categories.find(c => c.category === 'Health & Fitness')?.category ?? categories[0].category);
  const current = categories.find(c => c.category === name) ?? categories[0];
  return <div className="mt-6">
    <Segmented label="App category" options={categories.map(c => c.category)} value={name} onChange={setName} />
    <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-4">
      {current.items.filter(item => item.value).map(item => <div key={item.label} className="bg-bg p-4">
        <dt className="text-sm text-muted">{item.label}</dt>
        <dd className="mt-1.5 text-2xl font-semibold tabular-nums"><Link href={item.href} className="hover:text-sauce">{item.value}</Link></dd>
      </div>)}
    </dl>
    <Link href={current.href} className="mt-5 inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-panel-strong">All {current.category} benchmarks ↗</Link>
  </div>;
}

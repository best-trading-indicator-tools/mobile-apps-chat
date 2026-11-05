'use client';

import { useState } from 'react';
import type { StoreListing } from '@/lib/app-profile';
import { BENCHMARK_PERIOD, BENCHMARK_SOURCE, benchmarkCategory, benchmarkPosition, type TrialBenchmark, type InstallBenchmark, SUBSCRIPTIONS_SOURCE } from '@/lib/revenue-benchmarks';

export function BenchmarkPanel({ benchmarks, installBenchmarks, getScenario, applyMedian }: { benchmarks: TrialBenchmark[]; installBenchmarks: InstallBenchmark[]; getScenario: () => Record<string, number>; applyMedian: (value: number) => void }) {
  const categories = [...new Set(benchmarks.map(b => b.category))];
  const [url, setUrl] = useState('');
  const [listing, setListing] = useState<Pick<StoreListing, 'name' | 'category' | 'platform' | 'country'> | null>(null);
  const [category, setCategory] = useState('All categories');
  const [region, setRegion] = useState('All');
  const [plan, setPlan] = useState('All plans');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [comparison, setComparison] = useState<number | null>(null);
  const [referenceOnly, setReferenceOnly] = useState(false);
  const [observedInstallLtv, setObservedInstallLtv] = useState('');
  const installBenchmark = installBenchmarks.find(b => b.category === category);
  const measured = observedInstallLtv.trim() === '' ? null : Number(observedInstallLtv);
  const validMeasured = measured !== null && Number.isFinite(measured) && measured >= 0 && measured <= 100000;
  const benchmark = benchmarks.find(b => b.category === category && b.region === region && b.plan === plan);
  const android = listing?.platform === 'google';
  async function importApp(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setStatus('Reading the public store listing…'); setComparison(null); setObservedInstallLtv(''); setListing(null); setCategory('All categories'); setReferenceOnly(false);
    try {
      const response = await fetch('/api/app-profile/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'The listing could not be read.');
      const app = result.listing as StoreListing;
      setListing({ name: app.name, category: app.category, platform: app.platform, country: app.country });
      const matched = benchmarkCategory(app.category, categories);
      setCategory(matched || '');
      setStatus(matched ? `Suggested category: ${matched}. Confirm the category, customer region and plan below.` : `“${app.category || 'Unknown'}” has no direct match in this report. Choose a relevant reference category explicitly, or leave it unmatched.`);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'The import failed. You can select a category manually.'); }
    finally { setBusy(false); }
  }
  const selectClass = 'mt-1 w-full rounded-lg border border-line bg-[#17171b] px-3 py-2 text-sm text-text';
  const choose = (setter: (value: string) => void, value: string) => { setter(value); setComparison(null); };
  return <details className="mx-auto mt-6 max-w-[1200px] rounded-xl border border-line bg-panel px-5 py-4">
    <summary className="cursor-pointer font-semibold">Compare your app with category benchmarks</summary>
    <p className="mt-3 text-sm leading-6 text-muted">Paste an App Store or Google Play URL to suggest a category. The two Adapty reports below use different metrics and periods. A listing does not reveal your revenue, conversion or churn.</p>
    <form onSubmit={importApp} className="mt-4 flex flex-wrap gap-2"><label className="min-w-0 flex-1"><span className="sr-only">App Store or Google Play URL</span><input className={selectClass} value={url} onChange={event => setUrl(event.target.value)} placeholder="https://apps.apple.com/… or https://play.google.com/…" type="url" required maxLength={2000} disabled={busy} /></label><button disabled={busy} className="rounded-lg bg-sauce px-4 py-2 text-sm font-semibold text-black disabled:opacity-60">{busy ? 'Reading…' : 'Find category'}</button></form>
    {listing && <p className="mt-3 text-sm">{listing.name} · {listing.platform === 'apple' ? 'App Store' : 'Google Play'} · {listing.category || 'Category unavailable'}</p>}
    <p className="mt-2 text-sm text-muted" role="status">{status}</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-3">
      <label className="text-sm">Reference category<select value={category} onChange={e => choose(setCategory, e.target.value)} className={selectClass}><option value="">Choose a category</option>{categories.map(c => <option key={c}>{c}</option>)}</select></label>
      <label className="text-sm">Customer region<select value={region} onChange={e => choose(setRegion, e.target.value)} className={selectClass}>{['All', 'US', 'Europe', 'APAC', 'LATAM', 'MEA'].map(r => <option key={r} value={r}>{r === 'All' ? 'All regions' : r}</option>)}</select></label>
      <label className="text-sm">Subscription plan<select value={plan} onChange={e => choose(setPlan, e.target.value)} className={selectClass}>{['All plans', 'Weekly', 'Monthly', 'Annual'].map(p => <option key={p}>{p}</option>)}</select></label>
    </div>
    <p className="mt-2 text-xs leading-5 text-muted">Customer region is your paying audience, not the country in the listing URL. Region and plan filter the trial benchmarks only. The subscriptions-report figure is global, across plans.</p>
    {android && <div className="mt-4 rounded-lg border border-line p-3 text-sm"><p>These figures are not Google Play-specific benchmarks.</p><label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={referenceOnly} onChange={e => { setReferenceOnly(e.target.checked); setComparison(null); }} />Show the App Store references only</label></div>}
    {(!android || referenceOnly) && <section className="mt-5 rounded-lg border border-line p-4" aria-label="Subscriptions report comparison">
      <h3 className="font-semibold">12-month revenue per install</h3>
      <p className="mt-1 text-xs leading-5 text-muted"><a className="text-sauce underline" href={SUBSCRIPTIONS_SOURCE}>State of In-App Subscriptions 2026</a> · 2025 transactions · Global category median · Gross USD revenue · Mainly App Store data</p>
      {installBenchmark ? <>
        <p className="mt-3 text-2xl font-semibold">${installBenchmark.value.toFixed(2)} <span className="text-sm font-normal text-muted">per install · {category}</span></p>
        <p className="mt-2 text-sm leading-6 text-muted">The report combines install conversion with 12-month LTV and takes the category median. This is a 12-month gross revenue reference, not the simulator’s lifetime net value or a guaranteed return.</p>
        {!android && <label className="mt-3 block text-sm">Your 12-month gross revenue per install ($)<input type="number" min="0" max="100000" step="0.01" inputMode="decimal" value={observedInstallLtv} onChange={event => setObservedInstallLtv(event.target.value)} placeholder="Optional measured cohort value" className={selectClass} /></label>}
        {!android && validMeasured && <p className="mt-2 text-sm">Your entered ${measured.toFixed(2)} {measured === installBenchmark.value ? 'matches the category median' : `is ${Math.abs((measured / installBenchmark.value - 1) * 100).toFixed(1)}% ${measured > installBenchmark.value ? 'above' : 'below'} the category median`}. Compare the same 12-month horizon and gross revenue basis; category, market and acquisition mix still differ.</p>}
      </> : <p className="mt-3 text-sm text-muted">Choose a specific category to see its revenue-per-install reference.</p>}
    </section>}
    {(!android || referenceOnly) && benchmark && <div className="mt-5">
      <p className="text-sm font-medium">State of Paywalls: iOS trial → paid · {category} · {region === 'All' ? 'All regions' : region} · {plan}</p>
      <dl className="mt-3 grid grid-cols-3 gap-3"><div><dt className="text-xs text-muted">Median</dt><dd className="mt-1 text-2xl font-semibold">{benchmark.median}%</dd></div><div><dt className="text-xs text-muted">Middle 50% of apps</dt><dd className="mt-1 text-xl">{benchmark.p25}–{benchmark.p75}%</dd></div><div><dt className="text-xs text-muted">90th percentile</dt><dd className="mt-1 text-2xl">{benchmark.p90}%</dd></div></dl>
      {!android && <div className="mt-4 flex flex-wrap gap-3"><button className="rounded-lg border border-line px-3 py-2 text-sm" onClick={() => { const s = getScenario(); if (!s.trial) { setComparison(null); setStatus('Enable Free trial in the simulator before comparing trial-to-paid. Download-to-paid has a different denominator.'); return; } setComparison(s.tPaid); }}>Compare current trial assumption</button><button className="rounded-lg border border-line px-3 py-2 text-sm" onClick={() => { applyMedian(benchmark.median); setComparison(benchmark.median); setStatus('Loaded the segment median as a hypothetical trial-to-paid assumption. It is not a prediction for your app.'); }}>Try median in the forecast</button></div>}
      {comparison !== null && <p className="mt-3 text-sm">Compared scenario: {comparison}% · {benchmarkPosition(comparison, benchmark)}. This compares an assumption, not measured app performance. Recompare after editing the simulator.</p>}
    </div>}
    <p className="mt-4 text-xs leading-5 text-muted"><a className="text-sauce underline" href={BENCHMARK_SOURCE}>Adapty, State of Paywalls 2026, table C</a> · {BENCHMARK_PERIOD} · Per-app medians. No benchmark here for social-view → download, download → trial/paid, or monthly paid churn. Those remain your assumptions. Annual-plan comparisons change trial conversion only; the forecast still uses a monthly-equivalent revenue model.</p>
  </details>;
}

import type { Metadata } from 'next';
import Link from '@/components/Link';
import { BENCHMARKS, BENCHMARK_TABLES as T, CATEGORIES, REPORTS, categoryProfile, categorySlug, getTable } from '@/lib/seo/benchmarks';
import { breadcrumbs, DATASET_LICENSE, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle } from '@/components/seo/PageParts';
import { BenchmarkFunnel, CategoryPicker, type CategoryCard, type FunnelRegion } from '@/components/seo/BenchmarkWidgets';

const title = 'Subscription App Benchmarks 2026: Conversion, Pricing, LTV & Meta Ads';
const description = 'Median paywall conversion, trial-to-paid, prices, plan mix, LTV and Meta ads costs for subscription apps, by category and region. Every number links to its dated source.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/benchmarks' }, openGraph: { title, description, url: '/benchmarks' } };

const REGIONS: [string, string][] = [['All regions', 'All regions'], ['US', 'US'], ['Europe', 'Europe'], ['APAC', 'APAC'], ['LATAM', 'LATAM'], ['MEA', 'MEA']];

function funnel(): FunnelRegion[] {
  const t = getTable(T.drop);
  const col = (row: string, region: string) => t.rows.find(r => r[0] === row)![t.header.indexOf(region)];
  return REGIONS.map(([label, region]) => ({ region: label,
    trialStart: col('View → trial start (apps with trials)', region), cancel24h: col('Trials canceled within 24 hours', region),
    trialToPaid: col('Trial → paid', region), viewToPaid: col('View → paid (30 days, with or without trial)', region) }));
}

function categoryCards(): CategoryCard[] {
  return CATEGORIES.map(category => {
    const p = categoryProfile(category);
    const b = (slug: string) => '/benchmarks/' + slug;
    return { category, href: b(p.slug), items: [
      { label: 'Paywall view → paid', value: p.viewToPaid, href: b('paywall-conversion-rate') },
      { label: 'Trial → paid', value: p.trialToPaid, href: b('trial-to-paid-conversion') },
      { label: 'Trial start rate', value: p.trialStart, href: b('trial-start-rate') },
      { label: 'Trials cancelled, 24h', value: p.cancel24h, href: b('trial-cancellation-rate') },
      { label: 'Median weekly price', value: p.weekly, href: b('subscription-prices') },
      { label: 'Median annual price', value: p.annual, href: b('subscription-prices') },
      { label: 'Weekly plan revenue', value: p.revenueWeekly, href: b('subscription-plan-mix') },
      { label: 'Subscriber LTV, 12 mo', value: p.ltv12m?.replace(/^~/, '≈ '), href: b('subscription-ltv') },
    ] };
  });
}

export default function BenchmarksHub() {
  const groups = [
    { name: 'Paywalls and trials', items: BENCHMARKS.filter(b => b.reports.includes('adapty')) },
    { name: 'Lifetime value', items: BENCHMARKS.filter(b => b.reports.includes('adapty-subscriptions')) },
    { name: 'Paid acquisition', items: BENCHMARKS.filter(b => b.reports.includes('adapty-meta-ads')) },
  ];
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Benchmarks', path: '/benchmarks' }]),
      { '@type': 'Dataset', '@id': ORIGIN + '/benchmarks#dataset', name: 'Subscription app benchmarks 2026 (Sauce excerpt)', description, url: ORIGIN + '/benchmarks',
        creator: { '@id': ORIGIN + '/#organization' }, license: DATASET_LICENSE, temporalCoverage: '2025-01/2026-09', isBasedOn: Object.values(REPORTS).map(r => r.url),
        variableMeasured: BENCHMARKS.map(b => b.name),
        distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: ORIGIN + '/data/benchmarks.csv' }, { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: ORIGIN + '/data/benchmarks.json' }] },
      { '@type': 'CollectionPage', '@id': ORIGIN + '/benchmarks', name: title, description, hasPart: BENCHMARKS.map(b => ({ '@type': 'WebPage', name: b.title, url: `${ORIGIN}/benchmarks/${b.slug}` })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Benchmarks' }]} />

    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_26rem] lg:items-start">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Benchmarks</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Subscription app numbers, <span className="font-serif font-normal italic sauce-text">with the source</span> on every one.</h1>
        <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">Paywall conversion, trials, prices, plan mix, LTV and Meta ads costs, by category and region. Each figure is read from a dated public report and links back to it.</p>
        <p className="mt-4 text-sm leading-6 text-muted">Medians across apps, not targets. Use them to spot where your funnel is unusual, then test.</p>
        <Link href="/benchmarks/check" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">Check your own number ↗</Link>
      </header>
      <BenchmarkFunnel regions={funnel()} source={{ label: REPORTS.adapty.short, href: REPORTS.adapty.url }} />
    </div>

    <SectionTitle id="category">Your app category</SectionTitle>
    <p className="mt-2 text-sm leading-6 text-muted">Pick a category to see its medians across every report that covers it. Select a number to open the full table.</p>
    <CategoryPicker categories={categoryCards()} />

    {groups.map(group => <section key={group.name} aria-labelledby={'g-' + group.name}>
      <SectionTitle id={'g-' + group.name}>{group.name}</SectionTitle>
      <ul className="mt-4 divide-y divide-line border-y border-line">
        {group.items.map(b => { const lead = b.stats()[0]; return <li key={b.slug}>
          <Link href={'/benchmarks/' + b.slug} className="group grid grid-cols-[5.5rem_1fr_auto] items-center gap-4 py-4 sm:grid-cols-[7rem_1fr_auto]">
            <span className="text-2xl font-semibold tabular-nums text-text sm:text-3xl">{lead.value}</span>
            <span className="min-w-0"><span className="block font-medium group-hover:text-sauce">{b.name}</span><span className="block text-sm text-muted">{lead.label}{lead.detail ? ` · ${lead.detail}` : ''}</span></span>
            <span aria-hidden="true" className="text-muted group-hover:text-sauce">→</span>
          </Link>
        </li>; })}
      </ul>
    </section>)}

    <SectionTitle>By category</SectionTitle>
    <ul className="mt-4 flex flex-wrap gap-2">{CATEGORIES.map(c => <li key={c}><Link href={'/benchmarks/' + categorySlug(c)} className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm text-muted hover:border-line-strong hover:text-text">{c} apps</Link></li>)}</ul>

    <SectionTitle>Sources and downloads</SectionTitle>
    <div className="mt-4 grid gap-6 md:grid-cols-[1fr_auto]">
      <ul className="space-y-3 text-sm leading-6 text-muted">{Object.values(REPORTS).map(r => <li key={r.url}><a href={r.url} target="_blank" rel="noopener" className="text-text underline underline-offset-4">{r.name} ↗</a> · {r.period}</li>)}</ul>
      <div className="flex flex-wrap gap-2 md:flex-col">
        <a href="/data/benchmarks.csv" download className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-panel-strong">Download CSV ↓</a>
        <a href="/data/benchmarks.json" className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-panel-strong">JSON ↗</a>
      </div>
    </div>
    <p className="mt-4 text-sm leading-6 text-dim">Sauce republishes short excerpts with attribution so you can check a number quickly. Read each report for its full method. <Link href="/methodology" className="underline underline-offset-4 hover:text-text">How Sauce checks sources ↗</Link></p>
  </main>;
}

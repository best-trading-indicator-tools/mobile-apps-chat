import type { Metadata } from 'next';
import Link from '@/components/Link';
import { formatMoney } from '@/lib/founders';
import { CORRECTIONS, REVENUE_ROWS, revenueStats } from '@/lib/seo/revenue-index';
import { breadcrumbs, DATASET_LICENSE, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader, SectionTitle, displayDay } from '@/components/seo/PageParts';

const title = 'The Sauce Revenue Index: What App & SaaS Founders Publicly Report';
const description = 'Self-reported revenue from app and SaaS founders, normalized to a monthly figure, each linked to the original claim with its date and the corrections we made.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/revenue-index' }, openGraph: { title, description, url: '/revenue-index' } };

export default function RevenueIndex() {
  const stats = revenueStats();
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'Dataset', '@id': ORIGIN + '/revenue-index', name: 'The Sauce Revenue Index', description, url: ORIGIN + '/revenue-index',
        creator: { '@id': ORIGIN + '/#organization' }, license: DATASET_LICENSE, isAccessibleForFree: true, ...(stats.lastChecked ? { dateModified: stats.lastChecked } : {}),
        variableMeasured: ['Self-reported revenue normalized to monthly USD', 'Date of the claim', 'Source of the claim'],
        measurementTechnique: 'Public founder posts and interviews, normalized to monthly USD; see /methodology',
        distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: ORIGIN + '/data/revenue-index.csv' }, { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: ORIGIN + '/data/revenue-index.json' }] },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Revenue Index', path: '/revenue-index' }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Revenue Index' }]} />
    <PageHeader eyebrow="Public data" title="The Sauce Revenue Index" lede={<p>What {stats.count} app and SaaS founders behind our AI mentors say their products earn, normalized to a monthly figure. Every number links to the founder’s own claim with its date. These are self-reported, not audited.</p>} />

    <dl className="mt-8 grid grid-cols-3 gap-2 sm:gap-4">
      <div className="rounded-2xl border border-line bg-panel p-3 sm:p-5"><dt className="text-[11px] uppercase tracking-[0.12em] text-dim sm:text-xs sm:tracking-[0.16em]">Founders</dt><dd className="mt-2 text-2xl font-semibold sm:text-3xl">{stats.count}</dd></div>
      <div className="rounded-2xl border border-line bg-panel p-3 sm:p-5"><dt className="text-[11px] uppercase tracking-[0.12em] text-dim sm:text-xs sm:tracking-[0.16em]">Median, per month</dt><dd className="mt-2 text-2xl font-semibold sm:text-3xl">{formatMoney(Math.round(stats.median))}</dd></div>
      <div className="rounded-2xl border border-line bg-panel p-3 sm:p-5"><dt className="text-[11px] uppercase tracking-[0.12em] text-dim sm:text-xs sm:tracking-[0.16em]">At $100K+ a month</dt><dd className="mt-2 text-2xl font-semibold sm:text-3xl">{stats.over100k}</dd></div>
    </dl>
    <p className="mt-3 text-xs text-dim">The median describes this roster, which we chose because these founders publish about growth. It is not a benchmark for apps in general.</p>

    <SectionTitle>All reported figures</SectionTitle>
    <ul className="mt-5 divide-y divide-line border-y border-line sm:hidden">{REVENUE_ROWS.map(row => <li key={row.founder.slug} className="py-4">
      <div className="flex items-baseline justify-between gap-3"><Link href={'/chat/' + row.founder.slug} className="font-medium hover:text-sauce">{row.founder.name}</Link><span className="shrink-0 font-semibold">{formatMoney(row.monthly)}{row.monthlyUpper ? '–' + formatMoney(row.monthlyUpper) : ''}<span className="text-xs font-normal text-dim"> /mo</span></span></div>
      <p className="mt-1 text-sm leading-6 text-[#d8d7d5]">{row.label}{row.historical && <span className="ms-2 rounded-full border border-line px-2 py-0.5 text-xs text-dim">historical</span>}</p>
      <p className="mt-1 text-xs text-muted">{row.asOf}{row.source && <> · <a href={row.source} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">{row.captured ? 'Original post (captured)' : 'Original claim'} ↗</a></>}</p>
    </li>)}</ul>
    <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-line sm:block">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-line bg-panel text-dim"><th className="p-3 font-medium">Founder</th><th className="p-3 font-medium">Per month</th><th className="p-3 font-medium">What they reported</th><th className="p-3 font-medium">As of</th><th className="p-3 font-medium">Source</th></tr></thead>
        <tbody>{REVENUE_ROWS.map(row => <tr key={row.founder.slug} className="border-b border-line align-top last:border-0">
          <td className="p-3"><Link href={'/chat/' + row.founder.slug} className="font-medium hover:text-sauce">{row.founder.name}</Link></td>
          <td className="whitespace-nowrap p-3 font-semibold">{formatMoney(row.monthly)}{row.monthlyUpper ? '–' + formatMoney(row.monthlyUpper) : ''}</td>
          <td className="p-3 leading-6 text-[#d8d7d5]">{row.label}{row.historical && <span className="ms-2 rounded-full border border-line px-2 py-0.5 text-xs text-dim">historical</span>}</td>
          <td className="p-3 text-muted">{row.asOf}</td>
          <td className="p-3">{row.source ? <a href={row.source} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">{row.captured ? 'Original post (captured)' : 'Original claim'} ↗</a> : <span className="text-dim">Not linked</span>}</td>
        </tr>)}</tbody>
      </table>
    </div>

    {CORRECTIONS.length > 0 && <>
      <SectionTitle>Claims we corrected</SectionTitle>
      <p className="mt-2 text-sm leading-6 text-muted">Viral revenue numbers often travel without context. When the original post showed a figure belonged to someone else, we attributed it correctly.</p>
      <ul className="mt-4 space-y-3">{CORRECTIONS.map(c => <li key={c.url} className="rounded-2xl border border-line p-4 text-sm leading-6">
        <span className="font-medium">{c.founder?.name ?? c.slug}:</span> {c.note} <a href={c.url} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">See the post ↗</a>
      </li>)}</ul>
    </>}

    <SectionTitle>How to read this index</SectionTitle>
    <ul className="mt-4 list-disc space-y-2 ps-5 leading-7 text-[#d8d7d5]">
      <li>Annual figures are divided by 12; weekly or 30-day figures are shown as reported. A range keeps both ends.</li>
      <li>“Historical” means the figure describes an earlier period or a company before an exit.</li>
      <li>“Captured” means we saved the text of the original post, not only the link.</li>
      <li>Portfolio totals and company revenue are labeled as such. Revenue is not profit.</li>
    </ul>
    <p className="mt-6 text-sm text-muted">Full rules: <Link href="/methodology" className="text-sauce underline underline-offset-4">how we source and check claims</Link>{stats.lastChecked && <> · Research last checked {displayDay(stats.lastChecked)}</>}. Spotted an error? <a href="/directory/support" className="underline underline-offset-4">Tell us</a>.</p>
    <div className="mt-5 flex flex-wrap gap-2">
      <a href="/data/revenue-index.csv" download className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-panel-strong">Download CSV ↓</a>
      <a href="/data/revenue-index.json" className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-4 text-sm font-medium hover:bg-panel-strong">JSON ↗</a>
    </div>
  </main>;
}

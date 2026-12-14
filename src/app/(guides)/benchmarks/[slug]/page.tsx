import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { BENCHMARKS, CATEGORIES, REPORTS, REPORT_SCOPE, categoryProfile, categorySlug, getBenchmark, getCategory, getTable, type Benchmark, type Category } from '@/lib/seo/benchmarks';
import { QUESTIONS, questionPath } from '@/lib/seo/questions';
import { getPlaybook } from '@/lib/seo/playbooks';
import { getTerm, termLabel } from '@/lib/seo/glossary';
import { releasedLinks } from '@/lib/seo/links';
import { breadcrumbs, DATASET_LICENSE, faqPage, ORIGIN, organization } from '@/lib/seo/site';
import { getFounder, type Founder } from '@/lib/founders';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, FaqList, MentorAction, SectionTitle } from '@/components/seo/PageParts';
import { BenchmarkTable } from '@/components/seo/BenchmarkTable';
import { PaywallGallery } from '@/components/seo/PaywallGallery';
import { paywallGalleryData, paywallSource, paywallSummary } from '@/lib/seo/paywall-library';
import { NICHES } from '@/lib/seo/templates';

export function generateStaticParams() {
  return [...BENCHMARKS.map(b => ({ slug: b.slug })), ...CATEGORIES.map(c => ({ slug: categorySlug(c) }))];
}

const caption = (title: string, slice?: string) => title.replace(/^[A-Z]\. /, '') + (slice ? ` · ${slice}` : '');

export async function generateMetadata({ params }: PageProps<'/benchmarks/[slug]'>): Promise<Metadata> {
  const slug = (await params).slug;
  const b = getBenchmark(slug);
  if (b) return { title: b.title, description: b.description, alternates: { canonical: '/benchmarks/' + slug }, openGraph: { title: b.title, description: b.description, url: '/benchmarks/' + slug, type: 'article' } };
  const c = getCategory(slug);
  if (!c) return {};
  const title = `${c} App Benchmarks 2026: Conversion, Trials, Prices & LTV`;
  const description = `Median paywall conversion, trial-to-paid, trial cancellations, subscription prices, plan mix and LTV for ${c} subscription apps, from dated public reports.`;
  return { title, description, alternates: { canonical: '/benchmarks/' + slug }, openGraph: { title, description, url: '/benchmarks/' + slug, type: 'article' } };
}

export const instant = false;

function reportMentors(b: Benchmark): Founder[] {
  return b.reports.map(r => getFounder(REPORTS[r].mentor)).filter((f): f is Founder => Boolean(f));
}

function questionsFor(b: Benchmark, max = 5) {
  const words = b.name.toLowerCase().split(/\s+/).filter(w => w.length > 3);
  return QUESTIONS.filter(q => q.playbook.slug === b.playbook)
    .map(q => ({ q, score: words.filter(w => (q.question + ' ' + q.guidance).toLowerCase().includes(w)).length }))
    .sort((a, z) => z.score - a.score).slice(0, max).map(x => x.q);
}

function SourceLine({ b }: { b: Benchmark }) {
  return <p className="mt-3 text-sm text-muted">Source: {b.reports.map((r, i) => <span key={r}>{i > 0 && ', '}<a href={REPORTS[r].url} target="_blank" rel="noopener" className="text-text underline underline-offset-4">{REPORTS[r].name}</a> ({REPORTS[r].period})</span>)}</p>;
}

async function MetricPage({ b }: { b: Benchmark }) {
  const stats = b.stats();
  const faq = [{ question: b.question, answer: b.answer() }, ...b.faq()];
  const mentors = reportMentors(b);
  const { tools } = await releasedLinks(b.tools, []);
  const terms = b.terms.map(getTerm).filter(t => t !== undefined);
  const playbook = getPlaybook(b.playbook);
  const questions = questionsFor(b);
  const others = BENCHMARKS.filter(x => x.slug !== b.slug);
  const url = `${ORIGIN}/benchmarks/${b.slug}`;
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Benchmarks', path: '/benchmarks' }, { name: b.name, path: '/benchmarks/' + b.slug }]),
      { '@type': 'Dataset', '@id': url + '#dataset', name: b.title, description: b.description, url, creator: { '@id': ORIGIN + '/#organization' }, license: DATASET_LICENSE,
        isBasedOn: b.reports.map(r => REPORTS[r].url), variableMeasured: stats.map(s => s.label),
        distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: ORIGIN + '/data/benchmarks.csv' }] },
      faqPage(faq)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Benchmarks', href: '/benchmarks' }, { name: b.name }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Benchmark · 2026</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{b.name} benchmarks</h1>
    </header>

    <section aria-label="Short answer" className="mt-7 rounded-2xl border border-line-strong bg-panel p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-muted">{b.question}</h2>
      <p className="mt-2 max-w-3xl text-lg leading-8 text-text">{b.answer()}</p>
      <SourceLine b={b} />
    </section>

    <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
      {stats.map(s => <div key={s.label} className="bg-bg p-4">
        <dt className="text-sm text-muted">{s.label}</dt>
        <dd className="mt-1.5 text-3xl font-semibold tabular-nums">{s.value}</dd>
        {s.detail && <dd className="mt-1 text-xs text-dim">{s.detail}</dd>}
      </div>)}
    </dl>

    <MentorAction mentors={mentors} heading="Compare your own numbers" body="Paste your funnel numbers into the draft. The mentor answers from this report and says where it doesn’t apply to your app."
      label={`Check my numbers against ${b.name.toLowerCase()}`} title={`My ${b.name.toLowerCase()} vs benchmarks`}
      prompt={`Here are my numbers: [category, region, price, plan, your ${b.name.toLowerCase()} and the date range]. How do they compare with the ${b.name.toLowerCase()} benchmarks, what is the most likely reason for the gap, and what should I test first?`} />

    <SectionTitle>The tables</SectionTitle>
    {b.tables.map(ref => { const t = getTable(ref); return <BenchmarkTable key={ref.title + (ref.slice ?? '')} table={t} caption={caption(t.title, t.slice)} />; })}

    <SectionTitle>How to read these numbers</SectionTitle>
    <div className="mt-4 rounded-2xl border border-line p-5 text-sm leading-7 text-muted">
      <p className="text-[#d8d7d5]">{b.limits}</p>
      {b.reports.map(r => <p key={r} className="mt-3">{REPORT_SCOPE[r]}</p>)}
    </div>

    {questions.length > 0 && <>
      <SectionTitle>What mentors say about it</SectionTitle>
      <ul className="mt-4 divide-y divide-line border-y border-line">{questions.map(q => <li key={q.slug}>
        <Link href={questionPath(q)} className="block py-3.5 hover:text-sauce"><span className="block font-medium">{q.question}</span><span className="block text-sm text-dim">{q.founder.name}</span></Link>
      </li>)}</ul>
    </>}

    {(tools.length > 0 || playbook || terms.length > 0) && <>
      <SectionTitle>Go further</SectionTitle>
      <ul className="mt-4 space-y-3">
        {tools.map(tool => <li key={tool.slug}><Link href={'/tools/' + tool.slug} className="text-sauce underline underline-offset-4">{tool.name}</Link><span className="text-sm text-muted"> · {tool.short}</span></li>)}
        {playbook && <li><Link href={'/playbooks/' + playbook.slug} className="text-sauce underline underline-offset-4">{playbook.name} playbook</Link></li>}
        <li><Link href="/templates" className="text-sauce underline underline-offset-4">Templates for paywalls, onboarding and ads</Link></li>
      </ul>
      {terms.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{terms.map(t => <li key={t.slug}><Link href={'/glossary/' + t.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{termLabel(t)}</Link></li>)}</ul>}
    </>}

    <SectionTitle>FAQ</SectionTitle>
    <FaqList items={faq} />

    <SectionTitle>Other benchmarks</SectionTitle>
    <ul className="mt-4 flex flex-wrap gap-2">{others.map(o => <li key={o.slug}><Link href={'/benchmarks/' + o.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{o.name}</Link></li>)}</ul>
  </main>;
}

function CategoryPage({ category }: { category: Category }) {
  const p = categoryProfile(category);
  const rows: { label: string; value?: string; slug: string }[] = [
    { label: 'Paywall view → paid within 30 days', value: p.viewToPaid, slug: 'paywall-conversion-rate' },
    { label: 'Paywall view → paid, US', value: p.viewToPaidUS, slug: 'paywall-conversion-rate' },
    { label: 'Paywall view → trial start', value: p.trialStart, slug: 'trial-start-rate' },
    { label: 'Trial → paid', value: p.trialToPaid, slug: 'trial-to-paid-conversion' },
    { label: 'Trials cancelled within 24 hours', value: p.cancel24h, slug: 'trial-cancellation-rate' },
    { label: 'Trial starts on 1–3-day trials', value: p.shortTrials, slug: 'trial-length' },
    { label: 'Median weekly price', value: p.weekly, slug: 'subscription-prices' },
    { label: 'Median monthly price', value: p.monthly, slug: 'subscription-prices' },
    { label: 'Median annual price', value: p.annual, slug: 'subscription-prices' },
    { label: 'Median lifetime price', value: p.lifetime, slug: 'subscription-prices' },
    { label: 'Revenue from weekly plans', value: p.revenueWeekly, slug: 'subscription-plan-mix' },
    { label: 'Revenue from annual plans', value: p.revenueAnnual, slug: 'subscription-plan-mix' },
    { label: 'Paywalls pre-selecting annual', value: p.preselectedAnnual, slug: 'subscription-plan-mix' },
    { label: 'First payments sold at a discount', value: p.discountedFirstPayments, slug: 'subscription-discounts' },
    { label: '12-month LTV per subscriber', value: p.ltv12m?.replace(/^~/, '≈ '), slug: 'subscription-ltv' },
    { label: '12-month LTV per install', value: p.installLtv, slug: 'subscription-ltv' },
    { label: 'Meta ads CPM', value: p.metaCpm, slug: 'meta-ads' },
    { label: 'Meta ads D7 gross ROAS', value: p.metaRoas, slug: 'meta-ads-roas' },
    { label: 'Meta ads cost per paying user', value: p.metaCostPerPayer, slug: 'meta-ads-roas' },
  ];
  const shown = rows.filter(r => r.value);
  const answer = `The median ${category} app converts ${p.viewToPaid} of paywall viewers into payers within 30 days${p.trialToPaid ? ` and ${p.trialToPaid} of trials into paid subscriptions` : ''}. Its median prices are ${p.weekly} a week, ${p.monthly} a month and ${p.annual} a year${p.revenueAnnual && p.revenueWeekly ? `, and ${Number.parseFloat(p.revenueAnnual) > Number.parseFloat(p.revenueWeekly) ? `annual plans earn the most revenue (${p.revenueAnnual})` : `weekly plans earn the most revenue (${p.revenueWeekly})`}` : ''}.`;
  const question = `What are typical conversion rates and prices for ${category} apps?`;
  const mentors = [getFounder('adapty'), getFounder('adapty-subscriptions')].filter((f): f is Founder => Boolean(f));
  const url = `${ORIGIN}/benchmarks/${p.slug}`;
  return <main className="mx-auto max-w-4xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Benchmarks', path: '/benchmarks' }, { name: category, path: '/benchmarks/' + p.slug }]),
      { '@type': 'Dataset', '@id': url + '#dataset', name: `${category} app benchmarks 2026`, description: `2026 subscription benchmarks for apps in the App Store’s ${category} category: ${shown.map(r => r.label.charAt(0).toLowerCase() + r.label.slice(1)).join(', ')}. ${answer}`, url, creator: { '@id': ORIGIN + '/#organization' }, license: DATASET_LICENSE, isBasedOn: Object.values(REPORTS).map(r => r.url), variableMeasured: shown.map(r => r.label) },
      faqPage([{ question, answer }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Benchmarks', href: '/benchmarks' }, { name: category }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Category benchmarks · 2026</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{category} app benchmarks</h1>
    </header>
    <section aria-label="Short answer" className="mt-7 rounded-2xl border border-line-strong bg-panel p-5 sm:p-6">
      <h2 className="text-sm font-semibold text-muted">{question}</h2>
      <p className="mt-2 text-lg leading-8 text-text">{answer}</p>
      <p className="mt-3 text-sm text-muted">Medians across apps in the App Store’s {category} category. Sources: {Object.values(REPORTS).map((r, i) => <span key={r.url}>{i > 0 && ', '}<a href={r.url} target="_blank" rel="noopener" className="text-text underline underline-offset-4">{r.short}</a></span>)}.</p>
    </section>

    <SectionTitle>Every metric for {category}</SectionTitle>
    <dl className="mt-5 divide-y divide-line border-y border-line">{shown.map(r => <div key={r.label} className="flex items-baseline justify-between gap-4 py-3.5">
      <dt className="text-[#d8d7d5]"><Link href={'/benchmarks/' + r.slug} className="hover:text-sauce">{r.label}</Link></dt>
      <dd className="shrink-0 text-xl font-semibold tabular-nums">{r.value}</dd>
    </div>)}</dl>
    <p className="mt-3 text-sm leading-6 text-dim">“≈” marks a value the source gives as approximate. Missing metrics aren’t reported for this category. Each line opens the full table with regions and percentiles.</p>
    <p className="mt-4"><Link href={'/tools/subscription-pricing/' + p.slug} className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-panel px-5 text-sm font-semibold hover:border-sauce">Model your {category} prices in the pricing calculator ↗</Link></p>

    {(() => { const n = NICHES.find(x => x.category === category); return n ? <>
      <SectionTitle>Paywalls of top-earning {category} apps</SectionTitle>
      <PaywallGallery niche={category} cards={paywallGalleryData(n.id, 12)} summary={paywallSummary(n.id)} source={paywallSource(n.id)} />
      <p className="mt-3 text-sm"><Link href={'/paywalls/' + n.id} className="text-sauce underline underline-offset-4">All {category} paywalls, with filters ↗</Link> · <Link href={'/templates/paywall#niche=' + n.id} className="text-sauce underline underline-offset-4">Paywall template for {category} apps ↗</Link></p>
    </> : null; })()}

    <MentorAction mentors={mentors} heading={`Compare your ${category} app`} body="Paste your numbers into the draft. The mentors answer from these reports and say where they don’t fit your app."
      label="Compare my numbers" title={`My ${category} app vs benchmarks`}
      prompt={`My ${category} app: [price and plans, trial, region, paywall view → paid, trial → paid, date range]. How do these compare with ${category} benchmarks, and what should I test first?`} />

    <SectionTitle>Other categories</SectionTitle>
    <ul className="mt-4 flex flex-wrap gap-2">{CATEGORIES.filter(c => c !== category).map(c => <li key={c}><Link href={'/benchmarks/' + categorySlug(c)} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{c}</Link></li>)}</ul>
    <p className="mt-8 text-sm text-muted"><Link href="/templates" className="text-sauce underline underline-offset-4">Paywall, onboarding and ad templates for {category} apps ↗</Link></p>
  </main>;
}

export default async function BenchmarkPage({ params }: PageProps<'/benchmarks/[slug]'>) {
  await connection();
  const slug = (await params).slug;
  const b = getBenchmark(slug);
  if (b) return <MetricPage b={b} />;
  const category = getCategory(slug);
  if (!category) notFound();
  return <CategoryPage category={category} />;
}

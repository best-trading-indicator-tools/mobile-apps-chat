import type { Metadata } from 'next';
import Link from 'next/link';
import { APP_IDEAS, IDEA_SOURCES, IDEAS_CHECKED, headlineReceipt, ideaCard } from '@/lib/ideas';
import { IDEA_CATEGORIES } from '@/lib/ideas/catalog';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, displayDay } from '@/components/seo/PageParts';
import { IdeaGrid } from '@/components/ideas/IdeaGrid';
import './ideas.css';

const title = 'App Ideas With Receipts: Niches Where Apps Already Make Money';
const description = 'App ideas backed by revenue founders reported, Adapty estimates, today’s App Store charts, creator videos and what users complain about. Every number is dated and sourced.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/ideas' }, openGraph: { title, description, url: '/ideas' } };

export default function IdeasPage() {
  const cards = APP_IDEAS.map(ideaCard);
  const rows = APP_IDEAS.map(i => ({ idea: i, r: headlineReceipt(i) })).filter(x => x.r).sort((a, b) => b.r!.monthly - a.r!.monthly);
  // Log scale: the receipts span from tens of thousands to millions a month.
  const lo = Math.log10(10_000), hi = Math.log10(Math.max(...rows.map(x => x.r!.monthly)));
  const width = (n: number) => 8 + (Math.log10(n) - lo) / (hi - lo) * 92;
  const indie = APP_IDEAS.filter(i => i.proof === 'indie').length;
  return <main className="mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'App ideas', path: '/ideas' }]),
      { '@type': 'CollectionPage', '@id': ORIGIN + '/ideas', name: 'App ideas with receipts', description, url: ORIGIN + '/ideas', dateModified: IDEAS_CHECKED,
        mainEntity: { '@type': 'ItemList', numberOfItems: APP_IDEAS.length, itemListElement: APP_IDEAS.map((i, n) => ({ '@type': 'ListItem', position: n + 1, url: `${ORIGIN}/ideas/${i.slug}`, name: i.title })) } }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'App ideas' }]} />

    <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Ideas with receipts</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">App ideas where money<br className="hidden sm:block" /> <span className="font-serif font-normal italic sauce-text">is already being made.</span></h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-[#d8d7d5] sm:text-lg sm:leading-8">{APP_IDEAS.length} ideas. Each one shows who earns in that space, how its apps rank today and what their users complain about. Pick one, then get your angle roasted by the founders.</p>
        <p className="mt-4 text-sm text-dim">App Store data checked {displayDay(IDEAS_CHECKED)} · {indie} ideas have revenue reported by an indie founder · <a href="#method" className="underline underline-offset-4 hover:text-text">How we pick and check</a></p>
      </header>

      <figure className="rounded-2xl border border-line bg-panel p-4 sm:p-5" aria-labelledby="receipts-caption">
        <figcaption id="receipts-caption" className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-semibold">Lead receipt per idea, per month</span>
          <span className="flex items-center gap-3 text-xs text-dim"><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-sauce" />Founder-reported</span><span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-[#5b5b68]" />Adapty estimate</span></span>
        </figcaption>
        <ol className="mt-4 space-y-1.5">{rows.map(({ idea, r }, n) => <li key={idea.slug}>
          <Link href={`/ideas/${idea.slug}`} className="group grid grid-cols-[minmax(0,8.5rem)_1fr] items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-sauce sm:grid-cols-[minmax(0,10.5rem)_1fr]">
            <span className="truncate text-[13px] text-muted group-hover:text-text">{idea.short}</span>
            <span className="relative block h-6">
              <span className={`idea-bar absolute inset-y-0 left-0 rounded-[5px] ${r!.kind === 'reported' ? 'bg-sauce' : 'bg-[#5b5b68]'}`} style={{ width: width(r!.monthly) + '%', animationDelay: n * 45 + 'ms' }} />
              <span className="absolute inset-y-0 flex items-center ps-2 font-mono text-[12px] font-semibold tabular-nums text-bg" style={{ left: 0 }}>{r!.amount}</span>
            </span>
          </Link>
        </li>)}</ol>
        <p className="mt-4 text-xs leading-5 text-dim">Log scale. A founder’s own figure leads when there is one, else Adapty’s largest estimate. Founder figures come from the <Link href="/revenue-index" className="underline underline-offset-2">Sauce Revenue Index</Link> with their own dates; some are past figures or portfolio totals, labeled on each idea. Estimates: <a href={IDEA_SOURCES.adapty.url} target="_blank" rel="noopener" className="underline underline-offset-2">Adapty</a>, {displayDay(IDEA_SOURCES.adapty.checkedAt)}.</p>
      </figure>
    </div>

    <IdeaGrid cards={cards} categories={IDEA_CATEGORIES} />

    <section id="method" className="mt-16 grid gap-8 border-t border-line pt-10 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">How we pick and check</h2>
        <p className="mt-3 leading-7 text-[#d8d7d5]">An idea makes the list only if someone already earns in that space. Every number is read by code from a dated source; no number on these pages is written by hand or by a model.</p>
        <p className="mt-3 text-sm leading-6 text-muted">The angle on each idea is our suggestion, not data. Revenue is not profit, and an app that earns today can be acquired, banned or outspent tomorrow; we say so where we know it.</p>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        {[
          ['Who makes money', <>Founder-reported revenue from the <Link href="/revenue-index" className="underline underline-offset-2">Sauce Revenue Index</Link>, and Adapty’s revenue estimates for top apps ({displayDay(IDEA_SOURCES.adapty.checkedAt)}).</>],
          ['Demand today', <>Rank in Apple’s US Top Grossing and Top Free charts for each app’s category, and its ratings count ({displayDay(IDEAS_CHECKED)}).</>],
          ['Creator videos', <>Videos tracked by <a href={IDEA_SOURCES.viral.url} target="_blank" rel="noopener" className="underline underline-offset-2">DarkUGC</a> in the 90 days to {displayDay(IDEA_SOURCES.viral.checkedAt)}. Attention, not installs.</>],
          ['What users complain about', <>One- and two-star reviews Apple shows on each app’s page, grouped by keyword. A small selection, not a survey.</>],
        ].map(([k, v]) => <div key={String(k)} className="rounded-2xl border border-line p-4"><dt className="text-sm font-semibold">{k}</dt><dd className="mt-1.5 text-sm leading-6 text-muted">{v}</dd></div>)}
      </dl>
    </section>
  </main>;
}

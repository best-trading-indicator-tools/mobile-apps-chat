import type { Metadata } from 'next';
import Link from '@/components/Link';
import { trends, trendWeeks } from '@/lib/seo/trends';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle, displayDay } from '@/components/seo/PageParts';
import { TrendArchiveList, TrendsView } from '@/components/seo/TrendsView';

const t = trends();
const title = 'App Industry Trends This Week: What App & SaaS Builders Are Watching';
const description = `The themes app founders read about from ${displayDay(t.from)} to ${displayDay(t.to)}, counted from ${t.notesThisWeek} daily news and video notes, with the headlines and the mentors to discuss them with.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/trends' }, openGraph: { title, description, url: '/trends' } };

export default function TrendsPage() {
  const url = ORIGIN + '/trends';
  const weeks = trendWeeks().map(w => { const d = trends(w.to); return { ...w, notes: d.notesThisWeek, lead: d.top[0]?.label }; });
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Trends', path: '/trends' }]),
      { '@type': 'WebPage', '@id': url, name: title, description, url, dateModified: t.to,
        mainEntity: { '@type': 'ItemList', name: 'Most-covered themes this week', itemListElement: t.top.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: `${x.label}: ${x.now} notes` })) } }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Trends' }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Trends · week of {displayDay(t.from)} to {displayDay(t.to)}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">What app builders <span className="font-serif font-normal italic sauce-text">are watching.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{t.notesThisWeek} news items and video summaries this week, grouped by theme and compared with the four weeks before. Updated every weekday.</p>
      <p className="mt-3 text-sm text-muted">Looking for what to build? <Link href="/ideas" className="text-sauce underline underline-offset-4">App ideas with receipts</Link>: who already earns in each space and how its apps rank today.</p>
    </header>

    <TrendsView t={t} archived={false} />

    {weeks.length > 0 && <section aria-labelledby="past-weeks">
      <SectionTitle id="past-weeks">Past weeks</SectionTitle>
      <p className="mt-2 text-muted">Each complete week keeps its own page, so you can see when a theme picked up.</p>
      <TrendArchiveList weeks={weeks} />
    </section>}

    <section className="mt-12 rounded-3xl border border-line-strong bg-panel p-5 sm:p-7">
      <h2 className="text-xl font-semibold">Which mentors are people asking?</h2>
      <p className="mt-2 text-muted">The Sauce Index counts chat starts by mentor, team size and the duos invited together.</p>
      <Link href="/stats" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">Open the Sauce Index ↗</Link>
    </section>

    <p className="mt-8 max-w-3xl text-xs leading-5 text-dim">Headlines and summaries come from <a href={t.source.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-text">{t.source.name}</a>, a daily public newsletter, credited to the original speaker or publisher. {t.notesTotal} notes from {t.issuesTotal} issues are in the Sauce research library. Counts show what was covered, not what works.</p>
  </main>;
}

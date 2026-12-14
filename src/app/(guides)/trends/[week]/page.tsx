import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { getTrendWeek, trendWeeks, trends } from '@/lib/seo/trends';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle, displayDay } from '@/components/seo/PageParts';
import { TrendArchiveList, TrendsView } from '@/components/seo/TrendsView';

export function generateStaticParams() {
  return trendWeeks().map(w => ({ week: w.slug }));
}

const short = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export async function generateMetadata(props: PageProps<'/trends/[week]'>): Promise<Metadata> {
  const found = getTrendWeek((await props.params).week);
  if (!found) return {};
  const { week, data } = found;
  const themes = data.top.slice(0, 3).map(x => x.label).join(', ');
  const title = `App Industry Trends, ${short(week.from)}–${short(week.to)} ${week.from.slice(0, 4)}: ${themes}`;
  const description = `What app and SaaS builders read about from ${displayDay(week.from)} to ${displayDay(week.to)}: ${data.notesThisWeek} news and video notes by theme, compared with the four weeks before, plus that week’s headlines.`;
  const path = '/trends/' + week.slug;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

export default async function TrendWeekPage(props: PageProps<'/trends/[week]'>) {
  const found = getTrendWeek((await props.params).week);
  if (!found) notFound();
  const { week, previous, next, data } = found;
  const path = '/trends/' + week.slug;
  const url = ORIGIN + path;
  const neighbours = trendWeeks().map(w => { const d = trends(w.to); return { ...w, notes: d.notesThisWeek, lead: d.top[0]?.label }; });
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Trends', path: '/trends' }, { name: week.label, path }]),
      { '@type': 'WebPage', '@id': url, name: `App industry trends, ${week.label}`, url, datePublished: week.to, dateModified: week.to,
        temporalCoverage: `${week.from}/${week.to}`,
        mainEntity: { '@type': 'ItemList', name: `Most-covered themes, ${week.label}`, itemListElement: data.top.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: `${x.label}: ${x.now} notes` })) } }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Trends', href: '/trends' }, { name: week.label }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Trends archive · {week.label}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">What app builders watched, <span className="font-serif font-normal italic sauce-text">{short(week.from)}–{short(week.to)}.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{data.notesThisWeek} news items and video summaries from {displayDay(week.from)} to {displayDay(week.to)}, grouped by theme and compared with the four weeks before. This page doesn’t change; <Link href="/trends" className="text-sauce underline underline-offset-4">this week’s trends</Link> update every weekday.</p>
    </header>

    <TrendsView t={data} archived />

    <nav aria-label="Other weeks" className="mt-12 flex flex-wrap justify-between gap-3 border-t border-line pt-5 text-sm">
      {previous ? <Link href={'/trends/' + previous.slug} className="rounded-full border border-line-strong px-4 py-2 hover:bg-panel">← {previous.label}</Link> : <span />}
      {next ? <Link href={'/trends/' + next.slug} className="rounded-full border border-line-strong px-4 py-2 hover:bg-panel">{next.label} →</Link> : <Link href="/trends" className="rounded-full border border-line-strong px-4 py-2 hover:bg-panel">This week →</Link>}
    </nav>

    <SectionTitle id="all-weeks">All weeks</SectionTitle>
    <TrendArchiveList weeks={neighbours} current={week.slug} />

    <p className="mt-8 max-w-3xl text-xs leading-5 text-dim">Headlines and summaries come from <a href={data.source.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-text">{data.source.name}</a>, a daily public newsletter, credited to the original speaker or publisher. Counts show what was covered, not what works.</p>
  </main>;
}

import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import entries from '../../../../content/changelog.json';
import { publicGrowthTools } from '@/lib/growth-tools-server';
import { TOOL_RELEASES } from '@/lib/tool-calendar';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, displayDay } from '@/components/seo/PageParts';
import { ReleaseChart } from '@/components/seo/PageVisuals';

const title = 'GimmeTheSauce Changelog: New Mentors, Tools and Features';
const description = 'Everything new on GimmeTheSauce, newest first: mentors, calculators, research pages, integrations and product features.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/changelog' }, openGraph: { title, description, url: '/changelog' } };

export const instant = false;

type Entry = { date: string; kind: string; title: string; body?: string; href?: string };

export default async function Changelog() {
  await connection();
  // Calculators appear here on their release day, like everywhere else on the site.
  const tools: Entry[] = publicGrowthTools().filter(t => TOOL_RELEASES[t.slug] && TOOL_RELEASES[t.slug] > '2026-11-10')
    .map(t => ({ date: TOOL_RELEASES[t.slug], kind: 'Tool', title: /calculator$/i.test(t.name) ? t.name : `${t.name} calculator`, body: t.short, href: '/tools/' + t.slug }));
  const all = [...tools, ...(entries as Entry[])].sort((a, b) => b.date.localeCompare(a.date));
  const months = [...new Set(all.map(e => e.date.slice(0, 7)))];
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Changelog', path: '/changelog' }]),
      { '@type': 'Blog', '@id': ORIGIN + '/changelog', name: title, description, url: ORIGIN + '/changelog', dateModified: all[0]?.date,
        blogPost: all.slice(0, 30).map(e => ({ '@type': 'BlogPosting', headline: e.title, datePublished: e.date, ...(e.href ? { url: ORIGIN + e.href } : {}) })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Changelog' }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Changelog</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">What’s new</h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">New mentors, tools and features, newest first. Research updates land in the mentors every week and aren’t listed one by one.</p>
    </header>
    <ReleaseChart entries={all} />
    {months.map(month => <section key={month} aria-labelledby={'m' + month}>
      <h2 id={'m' + month} className="mt-12 text-sm font-semibold uppercase tracking-[0.16em] text-dim">{new Date(month + '-15T12:00:00Z').toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</h2>
      <ol className="mt-4 border-l border-line">{all.filter(e => e.date.startsWith(month)).map(e => <li key={e.date + e.title} className="relative pb-7 pl-6 last:pb-0">
        <span aria-hidden="true" className="absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full border-2 border-bg bg-sauce" />
        <p className="text-sm text-dim"><time dateTime={e.date}>{displayDay(e.date)}</time> · {e.kind}</p>
        <h3 className="mt-1 font-semibold leading-snug">{e.href ? <Link href={e.href} className="hover:text-sauce">{e.title}</Link> : e.title}</h3>
        {e.body && <p className="mt-1.5 text-[0.975rem] leading-7 text-muted">{e.body}</p>}
      </li>)}</ol>
    </section>)}
  </main>;
}

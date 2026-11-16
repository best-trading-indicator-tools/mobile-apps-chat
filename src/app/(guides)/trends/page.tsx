import type { Metadata } from 'next';
import Link from 'next/link';
import { trends } from '@/lib/seo/trends';
import { getPlaybook, playbookMentors } from '@/lib/seo/playbooks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle, displayDay } from '@/components/seo/PageParts';
import { Avatar } from '@/components/Avatar';

const t = trends();
const title = 'App Industry Trends This Week: What App & SaaS Builders Are Watching';
const description = `The themes app founders read about from ${displayDay(t.from)} to ${displayDay(t.to)}, counted from ${t.notesThisWeek} daily news and video notes, with the headlines and the mentors to discuss them with.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/trends' }, openGraph: { title, description, url: '/trends' } };

export default function TrendsPage() {
  const max = Math.max(...t.top.map(x => Math.max(x.now, x.avg)), 1);
  const url = ORIGIN + '/trends';
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Trends', path: '/trends' }]),
      { '@type': 'WebPage', '@id': url, name: title, description, url, dateModified: t.to,
        mainEntity: { '@type': 'ItemList', name: 'Most-covered themes this week', itemListElement: t.top.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: `${x.label}: ${x.now} notes` })) } }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Trends' }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Trends · week of {displayDay(t.from)} to {displayDay(t.to)}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">What app builders <span className="font-serif font-normal italic sauce-text">are watching.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{t.notesThisWeek} news items and video summaries this week, grouped by theme and compared with the four weeks before. Updated every weekday.</p>
    </header>

    {t.rising.length > 0 && <section aria-labelledby="rising" className="mt-8">
      <h2 id="rising" className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Busier than usual</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{t.rising.map(x => <li key={x.id} className="rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-sm">
        <span className="font-semibold">{x.label}</span> <span className="tabular-nums text-[#9fe0b4]">+{Math.round(x.change * 10) / 10}</span> <span className="text-dim">vs a usual week</span>
      </li>)}</ul>
    </section>}

    <SectionTitle id="themes">Themes this week</SectionTitle>
    <ul className="mt-5 space-y-3">{t.top.map(x => { const pb = x.playbook ? getPlaybook(x.playbook) : undefined; const mentors = pb ? playbookMentors(pb).slice(0, 3) : []; return <li key={x.id} className="grid gap-2 sm:grid-cols-[11rem_1fr_6rem] sm:items-center sm:gap-4">
      <span className="font-medium">{pb ? <Link href={'/playbooks/' + pb.slug} className="hover:text-sauce">{x.label}</Link> : x.label}</span>
      <span className="relative block h-7 rounded-lg bg-[#141418]" aria-label={`${x.now} notes this week, ${x.avg} in an average week`}>
        <span className="trend-bar absolute inset-y-0 left-0 rounded-lg bg-[#3b3b46]" style={{ width: x.now / max * 100 + '%' }} />
        <span className="absolute inset-y-0 w-0.5 bg-sauce" style={{ left: x.avg / max * 100 + '%' }} title="Average of the previous four weeks" />
        <span className="absolute inset-y-0 left-2 flex items-center text-sm font-semibold tabular-nums">{x.now}</span>
      </span>
      <span className="flex items-center gap-1">{mentors.map(m => <Link key={m.slug} href={'/chat/' + m.slug} title={`Ask ${m.name}`} aria-label={`Ask ${m.name} about ${x.label}`} className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce"><Avatar src={m.avatar} name={m.name} size={28} accent={m.accent} /></Link>)}</span>
    </li>; })}</ul>
    <p className="mt-3 text-xs text-dim">Bars: notes this week. <span className="text-sauce">Orange line</span>: average week over the previous four. A note can count toward several themes. Faces: mentors to discuss the theme with.</p>

    <div className="mt-12 grid gap-10 lg:grid-cols-2">
      <section aria-labelledby="headlines">
        <h2 id="headlines" className="text-2xl font-semibold tracking-tight">Headlines</h2>
        <ol className="mt-4 space-y-4">{t.issues.map(i => <li key={i.date} className="border-l border-line-strong pl-4">
          <p className="text-xs uppercase tracking-[0.12em] text-dim">{displayDay(i.date)}</p>
          <ul className="mt-1 space-y-1">{i.headlines.map(h => <li key={h}><a href={i.url} target="_blank" rel="noopener" className="leading-7 hover:text-sauce">{h} ↗</a></li>)}</ul>
        </li>)}</ol>
      </section>
      <section aria-labelledby="watch">
        <h2 id="watch" className="text-2xl font-semibold tracking-tight">Worth watching</h2>
        <ul className="mt-4 space-y-3">{t.watch.map(w => <li key={w.url}>
          <a href={w.url} target="_blank" rel="noopener" className="block rounded-2xl border border-line p-4 hover:border-line-strong hover:bg-panel">
            <span className="block leading-6">{w.title}</span><span className="mt-1 block text-xs text-dim">{displayDay(w.date)} ↗</span>
          </a>
        </li>)}</ul>
      </section>
    </div>

    <section className="mt-12 rounded-3xl border border-line-strong bg-panel p-5 sm:p-7">
      <h2 className="text-xl font-semibold">Which mentors are people asking?</h2>
      <p className="mt-2 text-muted">The Sauce Index counts chat starts by mentor, team size and the duos invited together.</p>
      <Link href="/stats" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">Open the Sauce Index ↗</Link>
    </section>

    <p className="mt-8 max-w-3xl text-xs leading-5 text-dim">Headlines and summaries come from <a href={t.source.url} target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-text">{t.source.name}</a>, a daily public newsletter, credited to the original speaker or publisher. {t.notesTotal} notes from {t.issuesTotal} issues are in the Sauce research library. Counts show what was covered, not what works.</p>
  </main>;
}

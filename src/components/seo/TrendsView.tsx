import Link from '@/components/Link';
import type { Trends, TrendWeek } from '@/lib/seo/trends';
import { getPlaybook, playbookMentors } from '@/lib/seo/playbooks';
import { SectionTitle, displayDay } from '@/components/seo/PageParts';
import { Avatar } from '@/components/Avatar';

/** Themes, headlines and videos for one week. Shared by /trends and its weekly archive pages. */
export function TrendsView({ t, archived }: { t: Trends; archived: boolean }) {
  const max = Math.max(...t.top.map(x => Math.max(x.now, x.avg)), 1);
  const week = archived ? 'that week' : 'this week';
  return <>
    {t.rising.length > 0 && <section aria-labelledby="rising" className="mt-8">
      <h2 id="rising" className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Busier than usual</h2>
      <ul className="mt-3 flex flex-wrap gap-2">{t.rising.map(x => <li key={x.id} className="rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-sm">
        <span className="font-semibold">{x.label}</span> <span className="tabular-nums text-[#9fe0b4]">+{Math.round(x.change * 10) / 10}</span> <span className="text-dim">vs a usual week</span>
      </li>)}</ul>
    </section>}

    <SectionTitle id="themes">{archived ? 'Themes that week' : 'Themes this week'}</SectionTitle>
    <ul className="mt-5 space-y-3">{t.top.map(x => { const pb = x.playbook ? getPlaybook(x.playbook) : undefined; const mentors = pb ? playbookMentors(pb).slice(0, 3) : []; return <li key={x.id} className="grid gap-2 sm:grid-cols-[11rem_1fr_6rem] sm:items-center sm:gap-4">
      <span className="font-medium">{pb ? <Link href={'/playbooks/' + pb.slug} className="hover:text-sauce">{x.label}</Link> : x.label}</span>
      <span className="relative block h-7 rounded-lg bg-[#141418]" aria-label={`${x.now} notes ${week}, ${x.avg} in an average week`}>
        <span className="trend-bar absolute inset-y-0 left-0 rounded-lg bg-[#3b3b46]" style={{ width: x.now / max * 100 + '%' }} />
        <span className="absolute inset-y-0 w-0.5 bg-sauce" style={{ left: x.avg / max * 100 + '%' }} title="Average of the previous four weeks" />
        <span className="absolute inset-y-0 left-2 flex items-center text-sm font-semibold tabular-nums">{x.now}</span>
      </span>
      <span className="flex items-center gap-1">{mentors.map(m => <Link key={m.slug} href={'/chat/' + m.slug} title={`Ask ${m.name}`} aria-label={`Ask ${m.name} about ${x.label}`} className="rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce"><Avatar src={m.avatar} name={m.name} size={28} accent={m.accent} /></Link>)}</span>
    </li>; })}</ul>
    <p className="mt-3 text-xs text-dim">Bars: notes {week}. <span className="text-sauce">Orange line</span>: average week over the previous four. A note can count toward several themes. Faces: mentors to discuss the theme with.</p>

    <div className="mt-12 grid gap-10 lg:grid-cols-2">
      <section aria-labelledby="headlines">
        <h2 id="headlines" className="text-2xl font-semibold tracking-tight">Headlines</h2>
        <ol className="mt-4 space-y-4">{t.issues.map(i => <li key={i.date} className="border-l border-line-strong pl-4">
          <p className="text-xs uppercase tracking-[0.12em] text-dim">{displayDay(i.date)}</p>
          <ul className="mt-1 space-y-1">{i.headlines.map(h => <li key={h}><a href={i.url} target="_blank" rel="noopener" className="leading-7 hover:text-sauce">{h} ↗</a></li>)}</ul>
        </li>)}</ol>
      </section>
      {t.watch.length > 0 && <section aria-labelledby="watch">
        <h2 id="watch" className="text-2xl font-semibold tracking-tight">Worth watching</h2>
        <ul className="mt-4 space-y-3">{t.watch.map(w => <li key={w.url}>
          <a href={w.url} target="_blank" rel="noopener" className="block rounded-2xl border border-line p-4 hover:border-line-strong hover:bg-panel">
            <span className="block leading-6">{w.title}</span><span className="mt-1 block text-xs text-dim">{displayDay(w.date)} ↗</span>
          </a>
        </li>)}</ul>
      </section>}
    </div>
  </>;
}

/** Compact list of past weeks, newest first, each with its busiest theme. */
export function TrendArchiveList({ weeks, current }: { weeks: (TrendWeek & { lead?: string; notes: number })[]; current?: string }) {
  return <ol className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[...weeks].reverse().map(w => <li key={w.slug}>
    <Link href={'/trends/' + w.slug} aria-current={w.slug === current ? 'page' : undefined}
      className="flex h-full flex-col rounded-2xl border border-line bg-panel p-4 hover:border-line-strong aria-[current=page]:border-sauce">
      <span className="text-sm font-semibold">{w.label}</span>
      <span className="mt-0.5 text-xs text-dim">{displayDay(w.from)} – {displayDay(w.to)}</span>
      <span className="mt-2 text-sm text-muted">{w.notes} notes{w.lead && <> · most covered: <span className="text-text">{w.lead}</span></>}</span>
    </Link>
  </li>)}</ol>;
}

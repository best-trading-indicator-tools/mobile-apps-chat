import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatMoney, getFounder } from '@/lib/founders';
import { APP_IDEAS, IDEA_SOURCES, IDEAS_CHECKED, STRENGTH_LABEL, getIdea, headlineReceipt, ideaCard, shortName } from '@/lib/ideas';
import { breadcrumbs, ORIGIN, organization, thirdPartyImageRights } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, displayDay } from '@/components/seo/PageParts';
import { Avatar } from '@/components/Avatar';
import { IdeaRoast } from '@/components/ideas/IdeaRoast';
import { IdeaCardView } from '@/components/ideas/IdeaGrid';
import '../ideas.css';

export function generateStaticParams() {
  return APP_IDEAS.map(i => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<'/ideas/[slug]'>): Promise<Metadata> {
  const idea = getIdea((await params).slug);
  if (!idea) return {};
  const r = headlineReceipt(idea);
  const title = `App idea: ${idea.short}${r ? ` (receipts: ${r.amount}/month)` : ''}`;
  const description = `${idea.title}. ${idea.facts[0]?.text ?? ''}`.slice(0, 158);
  return { title, description, alternates: { canonical: `/ideas/${idea.slug}` }, openGraph: { title, description, url: `/ideas/${idea.slug}`, type: 'article' } };
}

const H2 = ({ id, children }: { id: string; children: React.ReactNode }) => <h2 id={id} className="text-2xl font-semibold tracking-tight">{children}</h2>;
const ext = { target: '_blank', rel: 'nofollow noopener' } as const;

export default async function IdeaPage({ params }: PageProps<'/ideas/[slug]'>) {
  const idea = getIdea((await params).slug);
  if (!idea) notFound();
  const mentors = idea.team.map(slug => getFounder(slug)!).filter(Boolean).map(m => ({ slug: m.slug, name: m.name, avatar: m.avatar, accent: m.accent }));
  const money = [
    ...idea.founders.map(r => ({ key: r.source ?? r.label, name: r.names.join(' & '), what: r.scope === 'app' ? r.app : `Several products incl. ${r.app}`, amount: formatMoney(r.monthly) + (r.monthlyUpper ? '–' + formatMoney(r.monthlyUpper) : ''), monthly: r.monthlyUpper ?? r.monthly, note: `${r.label} · ${r.asOf}${r.historical ? ' · past figure' : ''}`, url: r.source ?? '/revenue-index', reported: true })),
    ...idea.estimates.slice(0, Math.max(2, 5 - idea.founders.length)).map(e => ({ key: e.id, name: e.app, what: e.downloads ? `${e.downloads} downloads` : 'Downloads not listed', amount: formatMoney(e.monthly), monthly: e.monthly, note: `Adapty estimate · ${displayDay(IDEA_SOURCES.adapty.checkedAt)}`, url: e.sourcePage, reported: false })),
  ];
  const maxMoney = Math.max(...money.map(m => m.monthly), 1);
  const screen = idea.estimates[0];
  // Icons closer than a few ranks stack in lanes so none hides another.
  const lanes = (() => {
    const items: { a: (typeof idea.store)[number]; lane: number }[] = [];
    const last: number[] = [];
    for (const a of idea.store.filter(x => x.topGrossing && x.icon).sort((x, y) => x.topGrossing! - y.topGrossing!)) {
      let lane = last.findIndex(r => a.topGrossing! - r >= 7);
      if (lane < 0) { lane = last.length; last.push(0); }
      last[lane] = a.topGrossing!; items.push({ a, lane });
    }
    return { items, depth: Math.max(1, last.length) };
  })();
  const themes = idea.voice.themes;
  const topTheme = themes[0];
  const others = APP_IDEAS.filter(i => i.slug !== idea.slug).sort((a, b) => Number(b.category === idea.category) - Number(a.category === idea.category)).slice(0, 3);
  const url = `${ORIGIN}/ideas/${idea.slug}`;

  return <main className="mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'App ideas', path: '/ideas' }, { name: idea.short, path: `/ideas/${idea.slug}` }]),
      { '@type': 'Article', '@id': url, headline: idea.title, description: idea.angle, url, dateModified: IDEAS_CHECKED, author: { '@id': ORIGIN + '/#organization' }, publisher: { '@id': ORIGIN + '/#organization' },
        citation: idea.facts.map(f => f.url.startsWith('/') ? ORIGIN + f.url : f.url) },
      ...(screen ? [{ '@type': 'ImageObject', contentUrl: ORIGIN + screen.image, caption: `${screen.app} paywall`, ...thirdPartyImageRights('Adapty', screen.sourcePage, 'Adapty Paywall Library') }] : [])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'App ideas', href: '/ideas' }, { name: idea.short }]} />

    <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start">
      <header>
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><span className="text-sauce">{idea.categoryLabel}</span><span className="text-dim">·</span>
          <span className={idea.strength === 'thin' ? 'text-[#ffb38f]' : 'text-muted'}>{STRENGTH_LABEL[idea.strength as keyof typeof STRENGTH_LABEL]}</span></p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-[2.6rem]">{idea.title}</h1>
        <p className="mt-4 text-lg leading-8 text-[#d8d7d5]">{idea.angle}</p>
        <p className="mt-2 text-xs text-dim">The angle is Sauce’s suggestion. Everything below is data.</p>
        <div className="mt-5 flex -space-x-2">{idea.store.filter(a => a.icon).map(a => <a key={a.id} href={a.url} {...ext} title={shortName(a.name)} className="rounded-[12px] focus-visible:outline-2 focus-visible:outline-sauce">
          <Image src={a.icon!} alt={shortName(a.name)} width={48} height={48} className="rounded-[12px] border-2 border-bg" /></a>)}</div>
        {idea.watchOut && <div className="mt-6 rounded-2xl border border-[#5a3a22] bg-[#1b130d] p-4">
          <p className="text-sm font-semibold text-[#ffb38f]">Before you start</p>
          <p className="mt-1 text-sm leading-6 text-[#e6d6cb]">{idea.watchOut.guidance}</p>
          <a href={idea.watchOut.sourceUrl} {...ext} className="mt-2 inline-block text-xs text-[#ffb38f] underline underline-offset-4">{idea.watchOut.sourceTitle} ↗</a>
        </div>}
      </header>
      <div className="lg:sticky lg:top-24">
        <IdeaRoast idea={{ title: idea.title, angle: idea.angle, facts: idea.facts.map(f => f.text) }} mentors={mentors} />
      </div>
    </div>

    <section aria-labelledby="money" className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div>
        <H2 id="money">Who already makes money</H2>
        <p className="mt-2 text-sm text-muted">Per month. Orange: what founders say they earn. Grey: Adapty’s estimate for the whole app.</p>
        <ul className="mt-5 space-y-4">{money.map((m, n) => <li key={m.key}>
          <div className="flex items-baseline justify-between gap-3"><span className="min-w-0 truncate font-medium">{m.name} <span className="font-normal text-dim">· {m.what}</span></span><span className="shrink-0 font-mono font-semibold tabular-nums">{m.amount}</span></div>
          <span className="mt-1.5 block h-2.5 rounded-full bg-[#17171c]"><span className={`idea-bar block h-full rounded-full ${m.reported ? 'bg-sauce' : 'bg-[#5b5b68]'}`} style={{ width: Math.max(2, m.monthly / maxMoney * 100) + '%', animationDelay: n * 60 + 'ms' }} /></span>
          <a href={m.url} {...(m.url.startsWith('/') ? {} : ext)} className="mt-1 block text-xs text-dim hover:text-text">{m.note} ↗</a>
        </li>)}</ul>
        {idea.estimates.length > money.length - idea.founders.length && <p className="mt-4 text-xs text-dim">+ {idea.estimates.length - (money.length - idea.founders.length)} more apps in this space in the <a href={idea.estimates[0].sourcePage} {...ext} className="underline underline-offset-2">Adapty Paywall Library</a>: {idea.estimates.slice(money.length - idea.founders.length).map(e => `${e.app} (${formatMoney(e.monthly)})`).join(', ')}.</p>}
        {!money.length && <p className="mt-4 text-muted">No revenue figure in our sources yet.</p>}
      </div>
      {screen && <figure className="mx-auto w-full max-w-[15rem] lg:mx-0">
        <a href={screen.sourcePage} {...ext} className="block overflow-hidden rounded-[1.4rem] border border-line-strong bg-black">
          <Image src={screen.image} alt={`${screen.app} paywall screenshot`} width={screen.width} height={screen.height} sizes="240px" className="h-auto w-full" />
        </a>
        <figcaption className="mt-2 text-xs leading-5 text-dim">{screen.app}’s paywall, the top earner here by Adapty’s estimate. Screenshot: Adapty Paywall Library.</figcaption>
      </figure>}
    </section>

    {idea.price && <section aria-labelledby="pricing" className="mt-12">
      <H2 id="pricing">How the top paywalls charge</H2>
      <dl className="mt-5 grid grid-cols-3 gap-2 sm:max-w-2xl sm:gap-4">
        {[['Yearly plan preselected', idea.price.yearlyPreselected], ['Weekly plan offered', idea.price.weeklyOffered], ['Free trial mentioned', idea.price.trial]].map(([k, v]) =>
          <div key={String(k)} className="rounded-2xl border border-line bg-panel p-3 sm:p-4"><dt className="text-xs leading-4 text-dim">{k}</dt><dd className="mt-2 font-mono text-2xl font-semibold tabular-nums">{v}<span className="text-base text-dim">/{idea.price!.total}</span></dd></div>)}
      </dl>
      <p className="mt-2 text-xs text-dim">Counted from one screenshot per app in the <a href={IDEA_SOURCES.adapty.url} {...ext} className="underline underline-offset-2">Adapty Paywall Library</a> ({displayDay(IDEA_SOURCES.adapty.checkedAt)}). Apps test variants; this is one paywall at one moment. <Link href="/tools/paywall-roast" className="underline underline-offset-2">Roast your paywall against them</Link>.</p>
    </section>}

    <section aria-labelledby="demand" className="mt-14">
      <H2 id="demand">Demand today</H2>
      <p className="mt-2 text-sm text-muted">US App Store, {displayDay(IDEAS_CHECKED)}. Rank in each app’s own category, top 100.</p>
      {lanes.items.length > 0 && <div className="mt-5 rounded-2xl border border-line bg-panel p-4 sm:p-5" aria-hidden="true">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-dim">Top Grossing rank</p>
        <div className="relative h-1.5 rounded-full bg-[#24242b]" style={{ marginTop: 14 + lanes.depth * 32 }}>
          {[1, 25, 50, 75, 100].map(t => <span key={t} className="absolute top-3 -translate-x-1/2 text-[11px] text-dim" style={{ left: (t - 1) / 99 * 100 + '%' }}>#{t}</span>)}
          {lanes.items.map(({ a, lane }) => <Image key={a.id} src={a.icon!} alt="" width={28} height={28} title={`${shortName(a.name)} #${a.topGrossing}`}
            className="absolute -translate-x-1/2 rounded-[8px] border-2 border-panel" style={{ left: (a.topGrossing! - 1) / 99 * 100 + '%', top: -32 - lane * 32 }} />)}
        </div>
        <div className="h-5" />
      </div>}
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
        <table className="w-full min-w-[34rem] text-left text-sm">
          <thead><tr className="border-b border-line bg-panel text-dim"><th className="p-3 font-medium">App</th><th className="p-3 font-medium">Top Grossing</th><th className="p-3 font-medium">Top Free</th><th className="p-3 font-medium">Rating</th><th className="p-3 font-medium">Category</th></tr></thead>
          <tbody>{idea.store.map(a => <tr key={a.id} className="border-b border-line last:border-0">
            <td className="p-3"><a href={a.url} {...ext} className="flex items-center gap-2.5 font-medium hover:text-sauce">{a.icon && <Image src={a.icon} alt="" width={28} height={28} className="rounded-[7px]" />}{shortName(a.name)}</a></td>
            <td className="p-3 font-mono tabular-nums">{a.topGrossing ? `#${a.topGrossing}` : <span className="text-dim">—</span>}</td>
            <td className="p-3 font-mono tabular-nums">{a.topFree ? `#${a.topFree}` : <span className="text-dim">—</span>}</td>
            <td className="p-3 tabular-nums">{a.rating ? <>{a.rating.toFixed(1)} <span className="text-dim">· {a.ratingCount?.toLocaleString('en-US')}</span></> : <span className="text-dim">—</span>}</td>
            <td className="p-3 text-muted">{a.genre}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-dim">— means outside the top 100 that day. Ranks move daily; ratings count people who rated, not active users.</p>

      {idea.viral && idea.viral.videos > 0 && <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-line p-5 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8">
        <div><p className="font-mono text-4xl font-semibold tabular-nums">{idea.viral.totalViews}</p><p className="mt-1 text-sm text-muted">views on {idea.viral.videos} creator videos in 90 days</p></div>
        <div className="text-sm leading-6 text-[#d8d7d5]">
          <p>Top video: <a href={idea.viral.top.url} {...ext} className="font-medium text-sauce underline underline-offset-4">{idea.viral.top.views} views for {shortName(idea.viral.top.brand)} ↗</a> · {idea.viral.top.format} · {idea.viral.top.platform}, {displayDay(idea.viral.top.posted)}.</p>
          <p className="mt-1 text-xs text-dim">Tracked creator videos, to {displayDay(IDEA_SOURCES.viral.checkedAt)}. Apps searched: {idea.viral.brands.join(', ')}. A curated set, not all of TikTok and Instagram.</p>
        </div>
      </div>}
    </section>

    {topTheme && idea.voice.low >= 3 && <section aria-labelledby="complaints" className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <H2 id="complaints">What users complain about</H2>
        <p className="mt-2 text-sm text-muted">{idea.voice.low} one- and two-star reviews among the {idea.voice.shown} that Apple shows on these apps’ pages. A small selection, not a survey.</p>
        <ul className="mt-5 space-y-3">{themes.map((t, n) => <li key={t.id} className="grid grid-cols-[minmax(0,10rem)_1fr_2.5rem] items-center gap-3 text-sm">
          <span className="text-muted">{t.label}</span>
          <span className="block h-2.5 rounded-full bg-[#17171c]"><span className="idea-bar block h-full rounded-full bg-[#c9c9d2]" style={{ width: t.count / idea.voice.low * 100 + '%', animationDelay: n * 60 + 'ms' }} /></span>
          <span className="text-right font-mono tabular-nums">{t.count}</span>
        </li>)}</ul>
      </div>
      {topTheme.example && <figure className="self-end rounded-2xl border border-line bg-panel p-5">
        <blockquote className="text-lg leading-8">“{topTheme.example.quote}”</blockquote>
        <figcaption className="mt-3 text-xs text-dim">{'★'.repeat(topTheme.example.rating)}{'☆'.repeat(5 - topTheme.example.rating)} · review of <a href={topTheme.example.url} {...ext} className="underline underline-offset-2">{topTheme.example.app}</a> · {displayDay(topTheme.example.date)}</figcaption>
      </figure>}
    </section>}

    {idea.firstMove && <section aria-labelledby="first" className="mt-14">
      <H2 id="first">What a mentor would do first</H2>
      <article className="mt-5 grid grid-cols-1 gap-4 rounded-2xl border border-line-strong p-5 sm:grid-cols-[auto_1fr] sm:p-6">
        <Link href={'/chat/' + idea.firstMove.founder.slug} aria-label={`Chat with ${idea.firstMove.founder.name}`}><Avatar src={idea.firstMove.founder.avatar} name={idea.firstMove.founder.name} size={56} accent={idea.firstMove.founder.accent} ring /></Link>
        <div>
          <p className="text-sm text-muted"><Link href={'/chat/' + idea.firstMove.founder.slug} className="font-medium text-text hover:text-sauce">{idea.firstMove.founder.name}</Link> · {idea.firstMove.founder.headline}</p>
          <p className="mt-2 text-sm text-dim">“{idea.firstMove.question}”</p>
          <p className="mt-2 text-[1.05rem] leading-7">{idea.firstMove.guidance}</p>
          <a href={idea.firstMove.sourceUrl} {...ext} className="mt-3 inline-block text-sm text-sauce underline underline-offset-4">Source: {idea.firstMove.sourceTitle} ↗</a>
        </div>
      </article>
    </section>}

    {idea.news.count > 0 && <section aria-labelledby="news" className="mt-14">
      <H2 id="news">In the app news</H2>
      <ul className="mt-4 space-y-2">{idea.news.items.map(n => <li key={n.url}><a href={n.url} {...ext} className="leading-7 hover:text-sauce">{n.title} ↗</a> <span className="text-xs text-dim">{displayDay(n.date)}</span></li>)}</ul>
      <p className="mt-2 text-xs text-dim">From <a href={IDEA_SOURCES.news.url} {...ext} className="underline underline-offset-2">The Mobile Takeaway</a>, as filed in the Sauce knowledge base. See <Link href="/trends" className="underline underline-offset-2">this week’s trends</Link>.</p>
    </section>}

    <section aria-labelledby="facts" className="mt-14 rounded-2xl border border-line p-5 sm:p-6">
      <H2 id="facts">Every number on this page</H2>
      <ol className="mt-4 space-y-2 text-sm leading-6 text-[#d8d7d5]">{idea.facts.map(f => <li key={f.id} className="flex gap-3"><span className="w-7 shrink-0 font-mono text-dim">{f.id}</span><span>{f.text} <a href={f.url} {...(f.url.startsWith('/') ? {} : ext)} className="text-dim underline underline-offset-2 hover:text-text">{f.source}</a></span></li>)}</ol>
      <details className="mt-4 text-sm text-muted"><summary className="cursor-pointer">Limits</summary>
        <ul className="mt-2 list-disc space-y-1.5 ps-5 leading-6">
          <li>{IDEA_SOURCES.store.limits}</li><li>{IDEA_SOURCES.adapty.limits}</li><li>{IDEA_SOURCES.viral.limits}</li>
          <li>Founder figures are self-reported and dated; see the <Link href="/revenue-index" className="underline">Revenue Index</Link> and <Link href="/methodology" className="underline">methodology</Link>.</li>
        </ul>
      </details>
    </section>

    <section aria-labelledby="more" className="mt-14">
      <div className="flex items-baseline justify-between gap-4"><H2 id="more">More ideas with receipts</H2><Link href="/ideas" className="text-sm text-sauce underline underline-offset-4">All {APP_IDEAS.length}</Link></div>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{others.map(o => <li key={o.slug} className="min-w-0"><IdeaCardView card={ideaCard(o)} /></li>)}</ul>
    </section>
  </main>;
}

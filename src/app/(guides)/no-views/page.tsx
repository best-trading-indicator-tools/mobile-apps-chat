import type { Metadata } from 'next';
import Link from '@/components/Link';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { PLAYBOOKS, playbookMentors } from '@/lib/seo/playbooks';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, MentorAction, displayDay } from '@/components/seo/PageParts';
import { NO_VIEWS_SOURCE, REASON_PARTS, TAKEAWAYS, TOP_24, VIEW_PAIRS, views, type Comparison } from '@/lib/seo/no-views';

const title = '32 Reasons Your App Gets No Views on TikTok and Instagram';
const description = 'Why app videos flop and what to change: 32 reasons from an analysis of 1,633 app videos, each with the fix and the view counts behind it.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/no-views' }, openGraph: { title, description, url: '/no-views' } };

// Log scale from 1,000 to 50 million views: the gaps are too wide for a linear bar.
const LOW = 3, HIGH = Math.log10(50_000_000);
const width = (n: number) => `${Math.max(2, ((Math.log10(n) - LOW) / (HIGH - LOW)) * 100).toFixed(1)}%`;

const TONE = { hit: 'text-[#4ade80]', flop: 'text-[#f87171]' } as const;
const TRIES = [16, 16, 16, 6, 20, 20, 100, 26, 10, 14];

/** One comparison from the video: the previews are stills, the labels and counts are drawn here in English. */
function Compare({ c }: { c: Comparison }) {
  const n = c.shots.length;
  return <figure className="mt-4 rounded-xl border border-line bg-panel p-3 sm:p-4">
    {c.chart === 'ten-tries' && <div role="img" aria-label="Ten posts of one format: nine stay low, the seventh takes off" className="flex h-36 max-w-sm items-end gap-2">
      {TRIES.map((h, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end gap-1.5">
        <div className={'rounded-sm ' + (h === 100 ? 'bg-sauce' : 'bg-line-strong')} style={{ height: `${h}%` }} />
        <span className="text-center font-mono text-xs text-dim">{i + 1}</span>
      </div>)}
    </div>}
    {n > 0 && <ul className={'grid gap-3 ' + (n === 6 ? 'grid-cols-3 sm:grid-cols-6' : '')} style={n === 6 ? { maxWidth: 720 } : { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, maxWidth: n * 176 }}>
      {c.shots.map(shot => <li key={shot.src} className="min-w-0">
        {/* eslint-disable-next-line @next/next/no-img-element -- lossless stills from the source video */}
        <img src={shot.src} alt={[shot.label, shot.views && shot.views + ' views'].filter(Boolean).join(': ') || 'Video preview'} width={shot.width} height={shot.height} loading="lazy" decoding="async" className="h-auto w-full rounded-lg border border-line-strong bg-black" />
        {shot.views && <p className={'mt-2 font-mono text-sm font-semibold leading-5 ' + (shot.tone ? TONE[shot.tone] : 'text-text')}>{shot.views}<span className="font-sans text-xs font-normal text-dim"> views</span></p>}
        {shot.label && <p className={'text-[0.8125rem] leading-5 ' + (shot.views ? 'mt-0.5 text-muted' : 'mt-2 ' + (shot.tone ? TONE[shot.tone] : 'text-[#d8d7d5]'))}>{shot.label}</p>}
      </li>)}
    </ul>}
    {c.note && <figcaption className="mt-3 text-sm leading-6 text-[#d8d7d5]">{c.note}</figcaption>}
  </figure>;
}

export default function NoViewsPage() {
  const mentors = playbookMentors(PLAYBOOKS.find(p => p.slug === 'organic-growth')!).slice(0, 2);
  const total = REASON_PARTS.reduce((n, part) => n + part.reasons.length, 0);
  const first = REASON_PARTS[0].reasons[0];
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'Article', '@id': ORIGIN + '/no-views', headline: title, description, url: ORIGIN + '/no-views', datePublished: NO_VIEWS_SOURCE.checked, dateModified: NO_VIEWS_SOURCE.checked,
        author: { '@id': ORIGIN + '/#organization' }, publisher: { '@id': ORIGIN + '/#organization' },
        // The source video is cited, not played here: a VideoObject on a page without the video is an invalid
        // Google video item (Search Console, Nov 29 2026: missing thumbnailUrl on /no-views).
        isBasedOn: { '@type': 'CreativeWork', name: NO_VIEWS_SOURCE.title, url: NO_VIEWS_SOURCE.url, datePublished: NO_VIEWS_SOURCE.published, author: { '@type': 'Person', name: NO_VIEWS_SOURCE.author } } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Why no views', path: '/no-views' }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Why no views' }]} />

    <header className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Organic video</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{total} reasons your app gets no views</h1>
        <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">The same account posts two videos. One gets 28.5 million views, the other 2,268. {NO_VIEWS_SOURCE.author} and his team went through 1,633 TikTok and Instagram videos that show an app to find what separates them.</p>
        <a href={'#' + REASON_PARTS[0].id} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">Read the {total} reasons ↓</a>

        {/* One real reason in the first screen, so it is clear what waits further down the page. */}
        <a href={'#reason-' + first.n} aria-label={`Reason ${first.n}: read it in full`} className="group mt-6 block rounded-xl border border-line bg-panel p-3.5 hover:border-line-strong">
          <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-dim">Every reason gets this</span>
          <span className="mt-1 block font-semibold"><span className="mr-2 font-mono text-sm font-normal text-dim">{String(first.n).padStart(2, '0')}</span>{first.reason}</span>
          <span className="mt-1 block text-sm leading-6 text-[#d8d7d5]"><span className="font-semibold text-sauce">Fix: </span>{first.fix}</span>
          <span className="mt-1 block text-sm text-muted">Plus why it happens, the numbers and the videos compared <span className="text-sauce group-hover:underline">↓</span></span>
        </a>

        <p className="mt-5 text-[0.975rem] leading-7 text-muted">The numbers are the ones he reports. They measure views. He says he does not know how many downloads any of these videos brought.</p>
        <p className="mt-5 text-sm text-muted">Or jump to a part</p>
        <nav aria-label="Parts" className="mt-2 flex flex-wrap gap-2">
          {REASON_PARTS.map(part => <a key={part.id} href={'#' + part.id} className="rounded-lg border border-line bg-panel px-3 py-2 text-sm text-[#d8d7d5] hover:border-line-strong hover:text-text">
            <span className="mr-2 font-mono text-xs text-sauce">{part.reasons[0].n}–{part.reasons.at(-1)!.n}</span>{part.title}
          </a>)}
        </nav>
      </div>

      <figure className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
        <h2 className="text-base font-semibold">Same account, two videos</h2>
        <p className="mt-1 text-sm text-muted">Views of the video that took off and of the one that did not. Log scale.</p>
        <ul className="mt-5 space-y-4">
          {VIEW_PAIRS.map(pair => <li key={pair.label}>
            <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm"><span className="font-medium">{pair.label}</span><span className="text-[0.8125rem] text-dim">{pair.why}</span></p>
            <div className="mt-2 space-y-1.5" role="img" aria-label={`${pair.label}: ${views(pair.hit)} views against ${views(pair.flop)}`}>
              <div className="flex items-center gap-2"><span className="h-3 rounded-sm bg-sauce" style={{ width: width(pair.hit) }} /><span className="shrink-0 font-mono text-[0.8125rem] text-text">{views(pair.hit)}</span></div>
              <div className="flex items-center gap-2"><span className="h-3 rounded-sm bg-line-strong" style={{ width: width(pair.flop) }} /><span className="shrink-0 font-mono text-[0.8125rem] text-muted">{views(pair.flop)}</span></div>
            </div>
          </li>)}
        </ul>
      </figure>
    </header>

    {REASON_PARTS.map(part => <section key={part.id} id={part.id} aria-labelledby={part.id + '-title'} className="mt-16 scroll-mt-24 border-t border-line pt-8">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-mono text-xs text-sauce">Reasons {part.reasons[0].n} to {part.reasons.at(-1)!.n}</p>
          <h2 id={part.id + '-title'} className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{part.title}</h2>
          {part.intro.map(text => <p key={text} className="mt-3 text-[0.975rem] leading-7 text-muted">{text}</p>)}
          {part.id === 'film' && <figure className="mt-6 rounded-2xl border border-line bg-panel p-5">
            <h3 className="text-sm font-semibold">Out of the 24 most viral videos</h3>
            <ul className="mt-4 space-y-3">{TOP_24.map(row => <li key={row.label}>
              <p className="flex items-baseline justify-between gap-3 text-[0.8125rem]"><span className="text-[#d8d7d5]">{row.label}</span><span className="shrink-0 font-mono text-text">{row.count}</span></p>
              <div className="mt-1.5 h-2 rounded-sm bg-panel-strong"><div className={'h-2 rounded-sm ' + (row.count === 1 ? 'bg-line-strong' : 'bg-sauce')} style={{ width: `${(row.count / 24) * 100}%` }} /></div>
            </li>)}</ul>
          </figure>}
        </div>
        <ol className="divide-y divide-line border-y border-line">
          {part.reasons.map(item => <li key={item.n} id={'reason-' + item.n} className="grid scroll-mt-24 grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-5 sm:grid-cols-[3rem_minmax(0,1fr)]">
            <span aria-hidden="true" className="font-mono text-sm leading-7 text-dim">{String(item.n).padStart(2, '0')}</span>
            <div>
              <h3 className="text-lg font-semibold leading-7">{item.reason}</h3>
              <p className="mt-2 text-[0.975rem] leading-7 text-[#d8d7d5]">{item.why}</p>
              <p className="mt-3 text-[0.975rem] leading-7 text-text"><span className="font-semibold text-sauce">Fix: </span>{item.fix}</p>
              {item.proof && <p className="mt-1.5 text-sm leading-6 text-muted">{item.proof}</p>}
              {item.cmp?.map(c => <Compare key={c.id} c={c} />)}
            </div>
          </li>)}
        </ol>
      </div>
    </section>)}

    <section aria-labelledby="keep" className="mt-16 border-t border-line pt-8">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <h2 id="keep" className="text-2xl font-semibold tracking-tight sm:text-3xl">If you keep five things</h2>
        <div>
          <ol className="divide-y divide-line border-y border-line">{TAKEAWAYS.map((text, i) => <li key={text} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-4 sm:grid-cols-[3rem_minmax(0,1fr)]">
            <span aria-hidden="true" className="font-mono text-sm leading-7 text-sauce">{i + 1}</span><span className="text-lg leading-7">{text}</span>
          </li>)}</ol>
          <p className="mt-5 text-[0.975rem] leading-7 text-muted">The best sign that a video works is not its view count. It is engagement: people asking for your app in the comments and, above all, downloads.</p>
        </div>
      </div>
    </section>

    <section aria-labelledby="source" className="mt-16 rounded-2xl border border-line bg-panel p-6">
      <h2 id="source" className="text-xl font-semibold tracking-tight">Where this comes from, and its limits</h2>
      <p className="mt-3 text-[0.975rem] leading-7 text-[#d8d7d5]">Every reason and number is from {NO_VIEWS_SOURCE.author}’s video <a href={NO_VIEWS_SOURCE.url} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">“{NO_VIEWS_SOURCE.title}” ↗</a> (in French, published {displayDay(NO_VIEWS_SOURCE.published)}), read in full on {displayDay(NO_VIEWS_SOURCE.checked)}. The wording and the fixes are Sauce’s summary.</p>
      <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">
        <li>The counts are his own, from a sample he has not published. View counts are public counters.</li>
        <li>The pairs are examples, not controlled tests: two videos differ in more than one thing, and he says luck plays a part.</li>
        <li>Views are not installs. Judge your own tests on downloads and payers.</li>
        <li>He builds language-learning apps and sells coaching for app makers.</li>
        <li>Other sources in the Sauce library disagree on two points: whether the app’s name should be visible, and how closely to copy a format. The <Link href="/course/organic" className="text-sauce underline underline-offset-4">organic step of the course</Link> gives both sides.</li>
      </ul>
    </section>

    <MentorAction mentors={mentors} heading="Find which of the 32 apply to your videos" body="Paste a link or describe your last videos in the draft. The mentors answer from their documented experience and from this research, and say what would not transfer to your app."
      label={`Ask ${mentors[0]?.name ?? 'a mentor'} why my videos get no views`} title="Why my app videos get no views"
      prompt="My app: [what it does and who it is for]. My last videos: [links or a short description of the first 3 seconds, how the app appears, length and views]. Which of the 32 reasons app videos get no views apply to mine, and what should I change first? Tell me how to test it." />
  </main>;
}

import type { Metadata } from 'next';
import Link from '@/components/Link';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { PLAYBOOKS, playbookMentors } from '@/lib/seo/playbooks';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, MentorAction, displayDay } from '@/components/seo/PageParts';
import { ALL_FORMATS, FORMAT_FAMILIES, SHARED_TRAITS, VIRAL_FORMATS_SOURCE, viewsLabel, type ViralFormat } from '@/lib/seo/viral-formats';

const total = ALL_FORMATS.length;
const title = `${total} Viral Video Formats for TikTok and Reels, and Why Each One Works`;
const description = `${total} short-video formats with a real example and its view count: what is on screen, why people keep watching, and how to use each one for an app.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/viral-formats' }, openGraph: { title, description, url: '/viral-formats' } };

// Log scale from 100,000 to 100 million views: the top example has 1,400 times the views of the smallest.
const LOW = 5, HIGH = 8;
const width = (n: number) => `${Math.max(3, ((Math.log10(n) - LOW) / (HIGH - LOW)) * 100).toFixed(1)}%`;
const PLATFORM = { tiktok: 'TikTok', instagram: 'Instagram' } as const;
const range = (formats: ViralFormat[]) => `${viewsLabel(formats.at(-1)!.views)} to ${viewsLabel(formats[0].views)} views`;

function Still({ format, className }: { format: ViralFormat; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- stills of the example videos, saved at their display size
  return <img src={format.src} alt={`${format.name}: a frame of the example video`} width={360} height={640} loading="lazy" decoding="async" className={className} />;
}

export default function ViralFormatsPage() {
  const mentors = playbookMentors(PLAYBOOKS.find(p => p.slug === 'organic-growth')!).slice(0, 2);
  const overMillion = ALL_FORMATS.filter(f => f.views >= 1_000_000).length;
  const top = ALL_FORMATS.reduce((a, b) => (b.views > a.views ? b : a));
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'Article', '@id': ORIGIN + '/viral-formats', headline: title, description, url: ORIGIN + '/viral-formats', datePublished: VIRAL_FORMATS_SOURCE.checked, dateModified: VIRAL_FORMATS_SOURCE.checked,
        author: { '@id': ORIGIN + '/#organization' }, publisher: { '@id': ORIGIN + '/#organization' }, image: ORIGIN + top.src },
      { '@type': 'ItemList', name: title, numberOfItems: total, itemListElement: ALL_FORMATS.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name, url: `${ORIGIN}/viral-formats#${f.slug}` })) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Viral formats', path: '/viral-formats' }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Viral formats' }]} />

    <header className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Organic video</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{total} viral video formats, and why each one works</h1>
        <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">A format is the edit that carries a video: two columns, a tier list, a score out of 10. This page breaks down {total} of them, one by one, each with a real example. {overMillion} of the examples passed a million views, and the biggest has {viewsLabel(top.views)}.</p>
        <a href={'#' + FORMAT_FAMILIES[0].id} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-semibold text-bg hover:bg-[#ff824d]">Read the {total} breakdowns ↓</a>

        {/* One real breakdown in the first screen, so it is clear what waits further down the page. */}
        <a href={'#' + top.slug} aria-label={`${top.name}: read this breakdown`} className="group mt-6 grid grid-cols-[4.25rem_minmax(0,1fr)] gap-x-4 rounded-xl border border-line bg-panel p-3.5 hover:border-line-strong">
          <Still format={top} className="h-auto w-full rounded-md border border-line-strong bg-black" />
          <span className="min-w-0">
            <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-dim">Every format gets this</span>
            <span className="mt-1 flex flex-wrap items-baseline gap-x-2"><span className="font-semibold">{top.name}</span><span className="font-mono text-[0.8125rem] text-muted">{viewsLabel(top.views)} views</span></span>
            <span className="mt-1 block text-sm leading-6 text-[#d8d7d5]"><span className="font-semibold text-sauce">Why it works: </span>{top.why.split('. ')[0]}.</span>
            <span className="mt-1 block text-sm text-muted">Plus what is on screen and how to use it for an app <span className="text-sauce group-hover:underline">↓</span></span>
          </span>
        </a>

        <p className="mt-6 text-sm text-muted">Or jump to a family</p>
        <nav aria-label="Families" className="mt-2 flex flex-wrap gap-2">
          {FORMAT_FAMILIES.map(family => <a key={family.id} href={'#' + family.id} className="rounded-lg border border-line bg-panel px-3 py-2 text-sm text-[#d8d7d5] hover:border-line-strong hover:text-text">
            {family.short}<span className="ml-2 font-mono text-xs text-sauce">{family.formats.length}</span>
          </a>)}
        </nav>
      </div>

      <figure className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
        <h2 className="text-base font-semibold">The most viewed example of each family</h2>
        <p className="mt-1 text-sm text-muted">Pick one to read its breakdown. Views of the example video, log scale.</p>
        <ul className="mt-5 space-y-3">
          {FORMAT_FAMILIES.map(family => {
            const best = family.formats[0];
            return <li key={family.id}>
              <a href={'#' + best.slug} className="group grid grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3">
                <Still format={best} className="h-16 w-9 rounded-md border border-line-strong bg-black object-cover" />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm"><span className="font-medium group-hover:text-sauce">{best.name}</span><span className="text-[0.8125rem] text-dim group-hover:text-sauce">{family.short} ↓</span></span>
                  <span className="mt-1.5 flex items-center gap-2" role="img" aria-label={`${best.name}: ${viewsLabel(best.views)} views`}>
                    <span className="h-2.5 rounded-sm bg-sauce" style={{ width: width(best.views) }} /><span className="shrink-0 font-mono text-[0.8125rem] text-text">{viewsLabel(best.views)}</span>
                  </span>
                </span>
              </a>
            </li>;
          })}
        </ul>
      </figure>
    </header>

    {FORMAT_FAMILIES.map(family => <section key={family.id} id={family.id} aria-labelledby={family.id + '-title'} className="mt-16 scroll-mt-24 border-t border-line pt-8">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-mono text-xs text-sauce">{family.formats.length} formats · {range(family.formats)}</p>
          <h2 id={family.id + '-title'} className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">{family.title}</h2>
          <p className="mt-3 text-lg leading-7 text-text">{family.lede}</p>
          {family.why.map(text => <p key={text} className="mt-3 text-[0.975rem] leading-7 text-muted">{text}</p>)}
        </div>
        <ol className="divide-y divide-line border-y border-line">
          {/* Phones: the still sits beside the name and the description of the edit, the reasons run full width under it. */}
          {family.formats.map(format => <li key={format.slug} id={format.slug} className="grid scroll-mt-24 grid-cols-[6.5rem_minmax(0,1fr)] gap-x-4 py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-5">
            <div className="sm:row-span-2"><Still format={format} className="h-auto w-full rounded-lg border border-line-strong bg-black" /></div>
            <div>
              <h3 className="text-lg font-semibold leading-7">{format.name}</h3>
              <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-[0.8125rem] leading-6 text-muted">
                <span className="font-mono text-sm font-semibold text-text">{viewsLabel(format.views)}</span><span>views on {PLATFORM[format.platform]}</span>
                <a href={format.url} rel="nofollow noopener" target="_blank" className="text-[#d8d7d5] underline decoration-line-strong underline-offset-4 hover:text-sauce">@{format.creator} ↗</a>
              </p>
              <p className="mt-2.5 text-[0.9375rem] leading-6 text-[#d8d7d5] sm:text-[0.975rem] sm:leading-7">{format.edit}</p>
            </div>
            <div className="col-span-2 mt-3 sm:col-span-1 sm:col-start-2 sm:mt-2.5">
              <p className="text-[0.975rem] leading-7 text-text"><span className="font-semibold text-sauce">Why it works: </span>{format.why}</p>
              <p className="mt-1.5 text-sm leading-6 text-muted"><span className="font-semibold text-[#d8d7d5]">For your app: </span>{format.use}</p>
            </div>
          </li>)}
        </ol>
      </div>
    </section>)}

    <section aria-labelledby="shared" className="mt-16 border-t border-line pt-8">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <h2 id="shared" className="text-2xl font-semibold tracking-tight sm:text-3xl">What the {total} have in common</h2>
        <ol className="divide-y divide-line border-y border-line">{SHARED_TRAITS.map((trait, i) => <li key={trait.title} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-4 sm:grid-cols-[3rem_minmax(0,1fr)]">
          <span aria-hidden="true" className="font-mono text-sm leading-7 text-sauce">{i + 1}</span>
          <div><h3 className="text-lg font-semibold leading-7">{trait.title}</h3><p className="mt-1 text-[0.975rem] leading-7 text-[#d8d7d5]">{trait.text}</p></div>
        </li>)}</ol>
      </div>
    </section>

    <section aria-labelledby="source" className="mt-16 rounded-2xl border border-line bg-panel p-6">
      <h2 id="source" className="text-xl font-semibold tracking-tight">Where this comes from, and its limits</h2>
      <p className="mt-3 text-[0.975rem] leading-7 text-[#d8d7d5]">The formats, their names, the example videos and their view counts are from the public format library of <a href={VIRAL_FORMATS_SOURCE.url} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">{VIRAL_FORMATS_SOURCE.name} ↗</a>, read in full on {displayDay(VIRAL_FORMATS_SOURCE.checked)}. The grouping into families, the reasons and the app notes are Sauce’s.</p>
      <ul className="mt-4 space-y-2 text-sm leading-6 text-muted">
        <li>One example per format, chosen by Gump, which sells a tool that applies these edits to your footage.</li>
        <li>The counts are those Gump showed that day. TikTok’s own counters, read the same day for 55 of the videos, were equal or higher.</li>
        <li>They are raw views. We did not compare them with what each creator usually gets, and views are not installs.</li>
        <li>“Why it works” is a reading of the edit, not a test. A format does not make a weak subject work.</li>
        <li>Most examples are creators and experts talking to camera. For an app, keep the app on screen: our page on <Link href="/no-views" className="text-sauce underline underline-offset-4">why app videos get no views</Link> shows what happens when it is missing.</li>
        <li>Sources in the Sauce library disagree on how closely to copy a format. The <Link href="/course/organic" className="text-sauce underline underline-offset-4">organic step of the course</Link> gives both sides.</li>
      </ul>
    </section>

    <MentorAction mentors={mentors} heading={`Find which of the ${total} fits your app`} body="Describe your app and who it is for in the draft. The mentors pick formats from this library and from their own documented experience, and say what would not transfer."
      label={`Ask ${mentors[0]?.name ?? 'a mentor'} which format to try first`} title="Which viral format fits my app"
      prompt="My app: [what it does and who it is for]. What I can film: [my face or not, a phone, a screen recording]. Which three viral video formats should I test first, what goes on screen in each, and where does the app appear? Tell me how to judge the test." />
  </main>;
}

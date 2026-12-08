import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { PLAYBOOKS, playbookMentors } from '@/lib/seo/playbooks';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, MentorAction } from '@/components/seo/PageParts';
import { ALL_FEATURE_IDEAS, FEATURE_ANGLES, FEATURE_LINES, FEATURE_NICHES, FEATURE_TEST_STEPS, FEATURE_TESTS, VIRAL_FEATURES_UPDATED } from '@/lib/seo/viral-features';
import { FeatureLibrary } from './FeatureLibrary';
import { Face } from './FeatureFace';

const total = ALL_FEATURE_IDEAS.length;
const HERO = ['alive-passive-aggressive-plant', 'voice-narrator-alarm', 'score-room-mess-score'].map(slug => ALL_FEATURE_IDEAS.find(i => i.slug === slug)!);
const title = `${total} App Feature Ideas Built to Go Viral, Sorted by ${FEATURE_ANGLES.length} Angles`;
const description = `Features users screen-record and post for you: roasts, scores, talking plants, alarms that won't stop, recaps and more. ${total} ideas across ${FEATURE_NICHES.length} app niches, each with its 3-second moment and a hook.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/viral-features' }, openGraph: { title, description, url: '/viral-features' } };

export default function ViralFeaturesPage() {
  const mentors = playbookMentors(PLAYBOOKS.find(p => p.slug === 'organic-growth')!).slice(0, 2);
  return <main className="mx-auto max-w-[88rem] px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'Article', '@id': ORIGIN + '/viral-features', headline: title, description, url: ORIGIN + '/viral-features', datePublished: VIRAL_FEATURES_UPDATED, dateModified: VIRAL_FEATURES_UPDATED,
        author: { '@id': ORIGIN + '/#organization' }, publisher: { '@id': ORIGIN + '/#organization' } },
      { '@type': 'ItemList', name: title, numberOfItems: total, itemListElement: ALL_FEATURE_IDEAS.map((idea, i) => ({ '@type': 'ListItem', position: i + 1, name: idea.name, url: `${ORIGIN}/viral-features#${idea.slug}` })) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Viral features', path: '/viral-features' }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Viral features' }]} />

    <header className="mt-6 grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Organic growth · Idea library</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">Features that make the ad for you</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-[#d8d7d5]">The cheapest app video is the one your user films. Build a feature people want to screen-record (an alarm that roasts them, a plant that texts them, a score they can’t help posting) and every clip is an ad with your app on screen.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#library" className="inline-flex min-h-12 items-center rounded-full bg-sauce px-6 text-[0.975rem] font-semibold text-bg hover:bg-[#ff824d]">Browse the {total} ideas ↓</a>
          <p className="text-sm text-muted">{FEATURE_ANGLES.length} angles · {FEATURE_NICHES.length} niches · each with its 3-second moment and a hook</p>
        </div>
      </div>
      <div aria-label="Three ideas from the library" className="relative mx-auto flex w-full max-w-[26rem] justify-center py-2 sm:max-w-[30rem]">
        {HERO.map((idea, i) => <a key={idea.slug} href={'#' + idea.slug} aria-label={`${idea.name}: open`}
          className={`relative w-[46%] shrink-0 sm:w-[38%] rounded-2xl shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition duration-200 hover:z-20 hover:-translate-y-2 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce motion-reduce:transition-none ${i === 0 ? 'block -rotate-6 translate-y-4' : i === 1 ? 'z-10 -ml-[6%] block rotate-3 sm:-mx-[5%] sm:rotate-0' : 'hidden rotate-6 translate-y-4 sm:block'}`}>
          <Face idea={idea} />
        </a>)}
      </div>
    </header>

    <ol className="mt-10 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
      {FEATURE_TESTS.map((t, i) => <li key={t.title} className="rounded-xl border border-line bg-panel p-3.5">
        <p className="font-mono text-xs text-sauce">Test {i + 1} of a feature worth filming</p>
        <p className="mt-1 text-sm font-semibold leading-5">{t.title}</p>
        <p className="mt-1 text-[13px] leading-5 text-muted">{t.text}</p>
      </li>)}
    </ol>

    <FeatureLibrary />

    <section aria-labelledby="test-first" className="mt-20 border-t border-line pt-8">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h2 id="test-first" className="text-2xl font-semibold tracking-tight sm:text-3xl">Test the idea as a video before you build it</h2>
          <p className="mt-3 text-[0.975rem] leading-7 text-muted">A mockup costs an afternoon, the feature a month. Let the comments pick the one worth building.</p>
        </div>
        <ol className="divide-y divide-line border-y border-line">{FEATURE_TEST_STEPS.map((step, i) => <li key={step} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-4 sm:grid-cols-[3rem_minmax(0,1fr)]">
          <span aria-hidden="true" className="font-mono text-sm leading-7 text-sauce">{i + 1}</span>
          <p className="text-[0.975rem] leading-7 text-[#d8d7d5]">{step}</p>
        </li>)}</ol>
      </div>
    </section>

    <section aria-labelledby="lines" className="mt-16 border-t border-line pt-8">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div>
          <h2 id="lines" className="text-2xl font-semibold tracking-tight sm:text-3xl">Edgy is fine. These lines are not.</h2>
          <p className="mt-3 text-[0.975rem] leading-7 text-muted">Ideas marked ⚠︎ in the library work only with the rule that comes with them. These six apply to every idea.</p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">{FEATURE_LINES.map(line => <li key={line.title} className="rounded-xl border border-line bg-panel p-4">
          <h3 className="font-semibold leading-6">{line.title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-muted">{line.text}</p>
        </li>)}</ul>
      </div>
    </section>

    <section aria-labelledby="source" className="mt-16 rounded-2xl border border-line bg-panel p-6">
      <h2 id="source" className="text-xl font-semibold tracking-tight">What this library is, and its limits</h2>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-muted">
        <li>These are Sauce’s ideas to test, written on {VIRAL_FEATURES_UPDATED}. They are not measured results: no view count on this page belongs to a real video.</li>
        <li>The “apps that shipped it” lines name real apps that used an angle. They say the angle exists, not how much it earned them.</li>
        <li>A viral feature brings people to the store; the App Store page, onboarding and paywall still decide installs and revenue. See <Link href="/no-views" className="text-sauce underline underline-offset-4">why app videos get no views</Link> and the <Link href="/viral-formats" className="text-sauce underline underline-offset-4">viral video formats</Link> to film the clip.</li>
      </ul>
    </section>

    <MentorAction mentors={mentors} heading="Pick the angle for your app" body="Describe your app in the draft. The mentors choose angles from this library and from their own documented experience, and say which test to run first."
      label={`Ask ${mentors[0]?.name ?? 'a mentor'} which feature to test`} title="Which viral feature fits my app"
      prompt="My app: [what it does and who it is for]. Which three features from the viral features library (sorted by angle) should I fake as videos first, what is the 3-second moment of each, and how do I judge the test?" />
  </main>;
}

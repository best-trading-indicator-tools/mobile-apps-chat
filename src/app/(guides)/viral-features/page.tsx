import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { PLAYBOOKS, playbookMentors } from '@/lib/seo/playbooks';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, MentorAction } from '@/components/seo/PageParts';
import { ALL_FEATURE_IDEAS, HOOK_FLIP, FEATURE_LINES, FEATURE_NICHES, FEATURE_CONCEPTS, FEATURE_TEST_STEPS, VIRAL_FEATURES_UPDATED } from '@/lib/seo/viral-features';
import { FeatureLibrary } from './FeatureLibrary';
import { ConceptFace } from './FeatureFace';
import { ConceptGallery } from './ConceptGallery';
import { HookFlip } from './HookFlip';

const total = ALL_FEATURE_IDEAS.length;
const HERO = ['incoming-call', 'famous-voice', 'scan-what-if'].map(id => FEATURE_CONCEPTS.find(c => c.id === id)!);
const title = `${FEATURE_CONCEPTS.length} Viral App Features That Work in Any Niche, and ${total} More Ideas`;
const description = `Features users film and post for you: a famous voice in your app, an incoming call from your future self, a scan that shows the stock you could have bought. ${FEATURE_CONCEPTS.length} cross-niche features and ${total} more ideas across ${FEATURE_NICHES.length} app niches, each with its 3-second moment, a hook and the prompt to build it.`;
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
        <p className="mt-5 max-w-2xl text-lg leading-8 text-[#d8d7d5]">The cheapest app video is the one your user films. Build a feature people want to film (Morgan Freeman narrating their alarm, a call from their future self, a scan that shows the stock they could have bought) and every clip is an ad with your app on screen.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#features" className="inline-flex min-h-12 items-center rounded-full bg-sauce px-6 text-[0.975rem] font-semibold text-bg hover:bg-[#ff824d]">See the {FEATURE_CONCEPTS.length} viral features ↓</a>
          <a href="#library" className="text-sm font-semibold text-text underline decoration-line-strong underline-offset-4 hover:decoration-text">Browse {total} more ideas by niche</a>
        </div>
      </div>
      <div aria-label="Three viral features" className="relative mx-auto flex w-full max-w-[26rem] justify-center py-2 sm:max-w-[30rem]">
        {HERO.map((concept, i) => <a key={concept.id} href={'#' + concept.id} aria-label={`${concept.title}: open`}
          className={`relative w-[46%] shrink-0 sm:w-[38%] rounded-2xl shadow-[0_18px_40px_rgba(0,0,0,0.55)] transition duration-200 hover:z-20 hover:-translate-y-2 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce motion-reduce:transition-none ${i === 0 ? 'block -rotate-6 translate-y-4' : i === 1 ? 'z-10 -ml-[6%] block rotate-3 sm:-mx-[5%] sm:rotate-0' : 'hidden rotate-6 translate-y-4 sm:block'}`}>
          <ConceptFace concept={concept} priority />
        </a>)}
      </div>
    </header>

    <section id="features" aria-labelledby="features-title" className="mt-14 scroll-mt-20">
      <h2 id="features-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">{FEATURE_CONCEPTS.length} viral features that work in any app</h2>
      <p className="mt-2 max-w-3xl text-[0.975rem] leading-7 text-muted">Each one passes the same bar: anyone gets it in one second, nobody has seen it in their app yet, and it is fun to watch or hear. Open one to see it in six to eight niches, with the hook to post over it and a prompt to paste into your AI coding tool to build it.</p>
      <ConceptGallery />
    </section>

    <section id={HOOK_FLIP.id} aria-labelledby="hook-flip-title" className="mt-20 scroll-mt-20 border-t border-line pt-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">One hook, every niche</p>
      <h2 id="hook-flip-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">“{HOOK_FLIP.original.hook}”</h2>
      <p className="mt-3 max-w-3xl text-[0.975rem] leading-7 text-[#d8d7d5]">A hook that works for calorie trackers, and the shape travels to every niche: <span className="font-semibold text-text">{HOOK_FLIP.formula}</span></p>
      <p className="mt-2 max-w-3xl text-[0.975rem] leading-7 text-muted">{HOOK_FLIP.why} {HOOK_FLIP.how}</p>
      <HookFlip />
      <p className="mt-6 max-w-3xl text-sm leading-6 text-muted"><span className="font-semibold text-[#fbbf24]">⚠︎ </span>{HOOK_FLIP.care}</p>
    </section>

    <section aria-labelledby="library-title" className="mt-20 border-t border-line pt-8">
      <h2 id="library-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">{total} more ideas, by angle and niche</h2>
      <p className="mt-2 max-w-3xl text-[0.975rem] leading-7 text-muted">Pick your niche to see every idea that fits it, or an angle (the feeling that makes people film) to see it across apps.</p>
      <FeatureLibrary />
    </section>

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

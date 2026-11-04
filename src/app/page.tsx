import Link from "next/link";
import { SauceLogo } from "@/components/SauceLogo";
import { Avatar } from "@/components/Avatar";
import { SettingsButton } from "@/components/SettingsDialog";
import { WelcomeButton } from "@/components/WelcomeTour";
import { formatMonthlyRevenue, personaExpertise, RANKED, PERSONA_ROSTER, type Founder } from "@/lib/founders";
import { MODES, type ModeId } from "@/lib/mode-catalog";
import { UPLOAD_EXAMPLES } from "@/lib/upload-examples";
import { WhySauce } from "@/components/WhySauce";
import { DemoVideo } from "@/components/DemoVideo";
import { VoiceModeSection } from '@/components/VoiceModeSection';
import { ROAST_ENTRY_URL } from '@/lib/roast-entry';

const MODE_SAMPLES: Record<ModeId, string> = {
  normal: "Post 3 slideshows a day on 5 fresh accounts for 30 days before you touch paid. Most of you quit on day 9.",
  unhinged: "YOUR ONBOARDING IS 4 SCREENS TOO SHORT. people PAY for the feeling of being understood. ask them more questions 😭",
  roast: "I came to roast this. Clear offer, readable pricing, and your results back it up. Leave it alone. You don’t need a redesign to feel productive.",
  deep: "Week 1: 10 hooks × 3 formats. Week 2: kill everything under 2K views, clone the winners on new accounts…",
  angry: "WHY are we adding a sixth settings tab when nobody finishes onboarding? Fix the first five minutes. Then we can talk about features.",
  drama: "Act I: a beautiful app. Act II: a paywall nobody understands. The plot twist? Your best feature never made it into the pitch.",
  conspiracy: "Get the red string. People tap the offer, then disappear. A pricing conspiracy? Or confusing renewal copy? Let’s test the ordinary explanation first.",
  hype: "You’ve got a clear problem and a working prototype. That’s something to build on. Now get it in front of five real users and make the next version sharper. LET’S GO.",
};

export default function Home() {
  const podium = RANKED.slice(0, 3);
  const rest = RANKED.slice(3);
  const featuredFounders = PERSONA_ROSTER.filter(founder => founder.kind !== "expert" && founder.slug !== "aaron-paul").slice(0, 24);
  const founderRows = [featuredFounders.slice(0, 12), featuredFounders.slice(12)];
  return (
    <div className="relative overflow-x-clip">
      <header className="relative z-10 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-y-3 px-4 sm:px-6 py-5">
        <Link href="/" aria-label="Sauce home" className="shrink-0">
          <SauceLogo />
        </Link>
        <nav aria-label="Main navigation" className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-start sm:gap-2 text-sm text-muted">
          <a href="#founders" className="hidden sm:inline rounded-full px-3 py-2 hover:text-text">
            Founders
          </a>
          <a href="#modes" className="hidden sm:inline rounded-full px-3 py-2 hover:text-text">
            Modes
          </a>
          <a href="#byok" className="hidden sm:inline rounded-full px-3 py-2 hover:text-text">
            Ways to use
          </a>
          <Link href="/stats" className="rounded-full px-2 py-2 hover:text-text sm:px-3">Stats</Link>
          <WelcomeButton />
          <Link href="/connect" className="rounded-full border border-line bg-panel px-3 py-2 text-text hover:bg-panel-strong">MCP & skill</Link>
          <Link href="/advertise" className="hidden lg:inline rounded-full px-3 py-2 hover:text-text">Advertise</Link>
          <SettingsButton />
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pt-14 pb-20 text-center sm:pt-24">
        <h1 className="rise mx-auto max-w-4xl text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-7xl">
          Get the <span className="font-serif italic font-normal sauce-text pr-1">sauce</span> straight from the
          founders who print.
        </h1>
        <p className="rise mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Build your mobile app or SaaS with AI versions of the founders behind Cal AI, ShipFast, Photo AI and more.
          Upload screenshots or videos for advice, feedback or a roast. Free to use, no sign-up.
        </p>
        <div className="rise mx-auto mt-8 flex max-w-sm flex-col items-center gap-3 sm:hidden">
          <Link href={ROAST_ENTRY_URL} className="w-full rounded-full bg-white px-6 py-3.5 text-base font-semibold text-black transition hover:bg-[#e6e6e5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce">
            Get my free roast 🌶️
          </Link>
          <p className="text-sm text-muted">One idea. Honest feedback. A clear next step.</p>
          <div className="flex items-center gap-5 text-sm">
            <Link href="/start" className="py-2 text-muted underline underline-offset-4 hover:text-text">Choose a mentor</Link>
            <a href="#demo" className="py-2 text-muted underline underline-offset-4 hover:text-text">Watch the demo</a>
          </div>
        </div>
        <div className="rise mt-9 hidden items-center justify-center gap-3 sm:flex">
          <Link
            href="/start"
            className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#e6e6e5]"
          >
            Find the right mentors
          </Link>
          <a
            href="#demo"
            className="inline-flex items-center gap-2 rounded-full border border-text bg-bg px-6 py-3 text-sm font-semibold text-text transition hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce"
          >
            <svg className="text-sauce" viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5.5a1 1 0 0 1 1.5-.87l10 6.5a1 1 0 0 1 0 1.74l-10 6.5A1 1 0 0 1 8 18.5z" /></svg>
            Watch the demo
          </a>
          <Link
            href={`/chat/${RANKED[0]?.slug ?? ""}?mode=roast`}
            className="rounded-full border border-sauce bg-sauce-soft px-6 py-3 text-sm font-semibold text-text transition hover:bg-[#4a2c1d]"
          >
            🌶️ Get my app roasted
          </Link>
        </div>
        <p className="rise mt-4 text-sm text-text">Try a free first roast, no API key needed.</p>
        <p className="rise mt-2 text-xs leading-relaxed text-muted"><Link href="/connect" className="underline underline-offset-4 hover:text-text">Use your own assistant with MCP or the skill</Link> · <Link href="/trust" className="underline underline-offset-4 hover:text-text">How keys and data are handled</Link></p>
        <nav aria-label="Featured founder chats" className="rise mt-9 flex flex-col items-center justify-center gap-y-3 lg:flex-row lg:-space-x-3">
          {founderRows.map((row, index) => <div key={index} className="flex justify-center -space-x-5 sm:-space-x-3">
            {row.map((f) => <Link key={f.slug} href={`/chat/${f.slug}`} aria-label={`Chat with ${f.name}`} title={f.name} className="relative rounded-full transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:z-10 hover:-translate-y-1 hover:scale-115 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce motion-reduce:transition-none">
              <Avatar src={f.avatar} name={f.name} size={42} accent="#07070a" ring eager />
            </Link>)}
          </div>)}
        </nav>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <div className="surface-panel rounded-[28px] border border-[#31584a] p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar src="/avatars/apple-reviewer.svg" name="Apple App Review" size={60} accent="#6ee7b7" ring />
            <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-emerald-200">Apple App Review · Independent AI reviewer</p><h2 className="mt-2 text-2xl font-semibold">Build for growth. Check the rules.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Spot App Store review and developer-account risks in your app, paywall, onboarding, store assets or rejection notice. Get the relevant guideline, what needs evidence and what to change.</p></div>
            <Link href="/chat/apple-reviewer" className="shrink-0 rounded-full bg-[#18312b] px-5 py-3 text-sm font-medium text-emerald-200 hover:bg-[#24443a]">Check my app ↗</Link>
          </div>
          <div className="mt-6 border-t border-line pt-5 text-sm leading-relaxed text-muted"><p><span className="font-medium text-text">Guidelines whenever your App Store app is on the table.</span> When a conversation touches your app, its paywall, onboarding, store listing or marketing claims, every persona gets Apple’s official rules, so recommendations can flag review risks and offer alternatives. Sauce checks the official page for those replies and shows when it was checked.</p></div>
        </div>
        <Link id="marc-lou" href="/chat/marc-louvion" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#65422e] transition hover:border-[#aa7449]">
          <Avatar src="/avatars/marc-louvion.jpg" name="Marc Lou" size={60} accent="#fb923c" ring />
          <div className="flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-orange-300">Marc Lou · ShipFast &amp; DataFast</p>
            <h2 className="mt-2 text-2xl font-semibold">Who would pay for your idea?</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Bring your landing page or a one-sentence pitch. Work through who needs your product most, what to charge and where to find your first paying customers.</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#38281e] px-5 py-3 text-sm font-medium text-orange-200">Talk pricing with Marc ↗</span>
        </Link>
        <Link id="pieter-levels" href="/chat/pieter-levels" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#36556b] transition hover:border-[#5e8ca7]">
          <Avatar src="/avatars/pieter-levels.jpg" name="Pieter Levels" size={60} accent="#38bdf8" ring />
          <div className="flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-sky-300">Pieter Levels · Photo AI &amp; Remote OK</p>
            <h2 className="mt-2 text-2xl font-semibold">What could you ship this week?</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Share your feature list and how much time you have. Pick one job the first version should do well, decide what can wait and put it in front of real users.</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#192e3b] px-5 py-3 text-sm font-medium text-sky-200">Scope an MVP with Pieter ↗</span>
        </Link>
        <Link id="zach-yadegari" href="/chat/zach-yadegari" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#684135] transition hover:border-[#a76c54]">
          <Avatar src="/avatars/zach-yadegari.jpg" name="Zach Yadegari" size={60} accent="#ff6a2b" ring />
          <div className="flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-orange-300">Zach Yadegari · Cal AI</p>
            <h2 className="mt-2 text-2xl font-semibold">What would make someone install your app?</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Bring a creator pitch or a short demo. Choose the moment worth showing, draft the opening hook and decide how you’ll measure installs from the video.</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#3a251e] px-5 py-3 text-sm font-medium text-orange-200">Plan a creator test with Zach ↗</span>
        </Link>
        <Link href="/chat/ilias-ism" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#355963] transition hover:border-[#4c8795]">
          <Avatar src="/avatars/ilias-ism.jpg" name="Ilias Ism" size={60} accent="#22d3ee" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-cyan-300">Ilias Ism · SEO expert · GEO / AEO</p><h2 className="mt-2 text-2xl font-semibold">Get found. Get cited. Get customers.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Ask about technical SEO, content that converts, and visibility in AI answers. Bring page copy, screenshots or analytics for a practical review.</p></div>
          <span className="shrink-0 rounded-full bg-[#152e35] px-5 py-3 text-sm font-medium text-cyan-200">Talk search with Ilias ↗</span>
        </Link>
        <Link href="/chat/julia-pintar" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#5e3f55] transition hover:border-[#976489]">
          <Avatar src="/avatars/julia-pintar.jpg" name="Julia Pintar" size={60} accent="#f472b6" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-pink-300">Julia Pintar · UGC & creator growth</p><h2 className="mt-2 text-2xl font-semibold">Better hooks. Better briefs. Better UGC.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Ask anything about UGC, from finding creators and writing scripts to measuring installs and scaling campaigns. Upload your UGC video or pictures to review the hook, script, lighting, camera framing and product moment. Bring results to discuss performance.</p></div>
          <span className="shrink-0 rounded-full bg-[#352333] px-5 py-3 text-sm font-medium text-pink-200">Talk UGC with Julia ↗</span>
        </Link>
        <Link id="dawson-gibbs" href="/chat/dawson-gibbs" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] border border-[#31584a] p-6 transition hover:border-[#53866e] sm:flex-row sm:items-center sm:p-8">
          <Avatar src="/avatars/dawson-gibbs.jpg" name="Dawson Gibbs" size={60} accent="#22c55e" ring />
          <div className="flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-emerald-300">Dawson Gibbs · UGC agency expert</p>
            <h2 className="mt-2 text-2xl font-semibold">Which creators bring users who stay?</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Bring your creator brief or campaign results to the AI mentor based on EVO Marketing’s founder. Pick who should film your next video, what to show in the first two seconds and how to track the users it brings in.</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#18312b] px-5 py-3 text-sm font-medium text-emerald-200">Chat or call Dawson ↗</span>
        </Link>
        <Link id="alexxgrowth" href="/chat/alexxgrowth" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] border border-[#65422e] p-6 transition hover:border-[#aa7449] sm:flex-row sm:items-center sm:p-8">
          <Avatar src="/avatars/alexxgrowth.jpg" name="Alex at Content Rewards" size={60} accent="#fb923c" ring />
          <div className="flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-orange-300">Alex (@alexxgrowth) · Clipper agency expert · Content Rewards CMO</p>
            <h2 className="mt-2 text-2xl font-semibold">How do you manage 30 clippers promoting your app?</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Recruit a team to make original TikTok slideshows and short videos for your mobile app. Give creators a format they can adapt, review their posts and put more budget behind the ones that bring in paying users.</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#38281e] px-5 py-3 text-sm font-medium text-orange-200">Chat or call Alex ↗</span>
        </Link>
        <Link id="mauro-botanes" href="/chat/mauro-botanes" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] border border-[#36556b] p-6 transition hover:border-[#5e8ca7] sm:flex-row sm:items-center sm:p-8">
          <Avatar src="/avatars/mauro-botanes.jpg" name="Mauro Botanes" size={60} accent="#38bdf8" ring />
          <div className="flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-sky-300">Mauro Botanes · Symmetry co-founder</p>
            <h2 className="mt-2 text-2xl font-semibold">What brings someone back for a second workout?</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Bring your onboarding funnel or a creator campaign. Use Mauro’s AI persona to work out where people drop off, what to ask them and which change to test first.</p>
          </div>
          <span className="shrink-0 rounded-full bg-[#1b293d] px-5 py-3 text-sm font-medium text-sky-200">Chat or call Mauro ↗</span>
        </Link>
        <Link href="/chat/matt-epstein" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#5d492f] transition hover:border-[#987442]">
          <Avatar src="/avatars/matt-epstein.jpg" name="Matt Epstein" size={60} accent="#fbbf24" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-amber-300">Matt Epstein · Launch videos</p><h2 className="mt-2 text-2xl font-semibold">Make your next launch worth watching.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Upload a launch video or product pictures for feedback on the hook, story, demo and call to action. Find out what to keep, what to change and why.</p></div>
          <span className="shrink-0 rounded-full bg-[#322819] px-5 py-3 text-sm font-medium text-amber-200">Plan a launch with Matt ↗</span>
        </Link>
        <Link href="/chat/rob-hallam" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#3a506e] transition hover:border-[#6383b0]">
          <Avatar src="/avatars/rob-hallam.png" name="Rob Hallam" size={60} accent="#60a5fa" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-blue-300">Rob Hallam · X growth & virality</p><h2 className="mt-2 text-2xl font-semibold">Earn attention. Give people a reason to follow.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Sharpen your posts, hooks, replies and launch stories. Upload X profile screenshots or a founder video for feedback, and learn how to turn reach into relevant followers and customers.</p></div>
          <span className="shrink-0 rounded-full bg-[#1b293d] px-5 py-3 text-sm font-medium text-blue-200">Talk X with Rob ↗</span>
        </Link>
        <Link href="/chat/adapty?mode=roast" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#59456b] transition hover:border-[#8b72aa]">
          <Avatar src="/avatars/adapty.svg" name="Adapty" size={60} accent="#a78bfa" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-violet-300">Meet your paywall expert</p><h2 className="mt-2 text-2xl font-semibold">A little roast. A lot of data.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Upload paywall pictures or an onboarding screen recording. Get a scorecard, what to keep and changes worth testing—if the evidence calls for them.</p></div>
          <span className="shrink-0 rounded-full bg-[#2b253f] px-5 py-3 text-sm font-medium text-violet-200">Roast my paywall ↗</span>
        </Link>
        <Link href="/chat/adapty-subscriptions" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-line transition hover:bg-panel-strong">
          <Avatar src="/avatars/adapty.svg" name="Adapty Subscriptions Expert" size={60} accent="#a78bfa" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-muted">Adapty Subscriptions Expert · Pricing, LTV & retention</p><h2 className="mt-2 text-2xl font-semibold">Make sense of your subscription numbers.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Compare your pricing, trial funnel and retention with the State of In-App Subscriptions 2026 report. Bring your metrics to explore acquisition payback and decide what to test next.</p></div>
          <span className="shrink-0 rounded-full bg-panel px-5 py-3 text-sm font-medium">Talk subscriptions ↗</span>
        </Link>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {RANKED.filter(f => ["vahe-baghdasaryan", "tibo-maker", "pieter-levels", "lino-leighton", "hunter-isaacson", "josh-mohrer", "jesse-venticinque", "guillem-ros", "patrick-stuart-constant", "anada-lakra", "luke-martin-fuller", "yves-benchimol", "alex-vech"].includes(f.slug)).map(f => (
            <Link key={f.slug} href={`/chat/${f.slug}`} className="surface-panel flex items-center gap-4 rounded-2xl p-5 transition hover:bg-panel-strong">
              <Avatar src={f.avatar} name={f.name} size={40} />
              <div className="min-w-0 flex-1"><p className="text-[10px] uppercase tracking-[0.16em] text-dim">New to Sauce</p><p className="mt-1 font-semibold">{f.name}</p><p className="mt-1 text-xs text-muted">{personaExpertise(f)}</p></div>
              <span aria-hidden="true" className="text-muted">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="demo" aria-labelledby="demo-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-24 sm:px-6">
        <div className="mb-7 flex flex-col gap-4 sm:mb-9 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-sauce">The 57-second tour</p>
            <h2 id="demo-title" className="mt-3 text-3xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
              See the <span className="font-serif font-normal italic sauce-text">sauce</span> in action.
            </h2>
          </div>
          <p id="demo-description" className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
            One pet-app idea. Marc Lou roasts it, Zach from Cal AI finds the distribution angles, and Matt Epstein builds the investor story and launch plan. Three AI mentors in one chat.
          </p>
        </div>
        <DemoVideo />
        <p className="mt-4 text-center text-xs text-muted">Scripted demo using researched AI personas. Selected excerpts from detailed replies.</p>
      </section>

      {/* Leaderboard */}
      <section id="founders" className="relative z-10 mx-auto max-w-6xl scroll-mt-10 px-4 sm:px-6 pb-24">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-dim">The leaderboard</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
              Ranked by <span className="font-serif italic font-normal">claimed</span> revenue
            </h2>
          </div>
          <p className="max-w-sm text-sm text-dim">
            Dated public claims, normalized per month. ARR ÷ 12 is not verified MRR. Ranges rank by their lower bound. Includes historical figures and exit stories.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {podium.map((f, i) => (
            <PodiumCard key={f.slug} founder={f} rank={i + 1} />
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((f, i) => (
            <FounderRow key={f.slug} founder={f} rank={i + 4} />
          ))}
        </div>
      </section>

      <WhySauce />

      {/* Modes */}
      <section id="modes" className="relative z-10 mx-auto max-w-6xl scroll-mt-10 px-4 sm:px-6 pb-24">
        <p className="text-[11px] uppercase tracking-[0.18em] text-dim">Pick a vibe</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          {MODES.length} modes. Same <span className="font-serif italic font-normal">sauce</span>.
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MODES.map((m) => (
            <div key={m.id} className="surface-panel rounded-3xl p-5">
              <p className="text-2xl">{m.emoji}</p>
              <p className="mt-3 font-semibold">{m.label}</p>
              <p className="mt-1 text-sm text-dim">{m.blurb}</p>
              <p className="mt-4 border-l-2 border-sauce pl-3 text-[13px] leading-relaxed text-muted">
                “{MODE_SAMPLES[m.id]}”
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="uploads" aria-labelledby="uploads-title" className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <p className="text-[11px] uppercase tracking-[0.18em] text-sauce">Show it. Get feedback.</p>
        <h2 id="uploads-title" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Your product. Your content. A fresh pair of eyes.</h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">Upload images or videos to any persona. The review follows what you share, the persona’s expertise and your selected mode — Normal, Roast, Deep dive and more. Get what to keep, what to change and why.</p>
        <div className="mt-6 rounded-2xl border border-line bg-panel p-5 sm:p-6">
          <h3 className="text-lg font-semibold">Review the onboarding, from the first screen to the paywall.</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-300">Upload screenshots in the order users see them, or a screen recording showing the onboarding sequence. Get feedback on the flow, copy, confusing steps, permission timing and transition to the paywall, through your chosen persona and mode.</p>
          <p className="mt-3 text-xs leading-relaxed text-zinc-400">Upload a full screen flow. Pictures are resized to fit. For a longer sequence, use a video up to 5 minutes. Sauce reviews what you upload; it doesn’t open or navigate your app or website. Video reviews use sampled frames, so brief screens or interactions can be missed.</p>
        </div>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {UPLOAD_EXAMPLES.map(item => <Link key={item.id} href={`/chat/${item.slug}`} className="group rounded-2xl border border-line bg-panel p-5 transition hover:border-sauce hover:bg-panel-strong">
            <h3 className="flex items-center justify-between gap-3 text-sm font-semibold">{item.title}<span aria-hidden="true" className="text-muted group-hover:text-sauce">↗</span></h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
          </Link>)}
        </div>
        <p className="mt-4 max-w-3xl text-xs leading-relaxed text-dim">Multiple pictures and 1 video per message. Pictures are resized to fit. Videos: up to 5 minutes / 250 MB. Reviews use sampled frames, so brief actions may be missed. Speech is transcribed automatically when detected. OpenAI/Gemini can listen for clarity, noise, echo and voice delivery; other providers receive local audio level checks. Choose a vision-capable model.</p>
      </section>

      <section aria-labelledby="honest-feedback-title" className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pb-16">
        <div className="surface-panel grid gap-6 rounded-[28px] border border-[#31584a] p-6 sm:p-8 md:grid-cols-[1.3fr_1fr] md:items-center">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-emerald-200">Honest feedback. No yes-men.</p>
            <h2 id="honest-feedback-title" className="mt-2 text-2xl font-semibold sm:text-3xl">Already printing? Don’t break it.</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">Personas challenge weak ideas and can tell you to keep a winner. No made-up fixes to fill a checklist. Even in Roast mode.</p>
          </div>
          <div className="border-l-2 border-[#31584a] pl-5">
            <p className="text-lg leading-relaxed text-text">“Based on what you’ve shown, I’d keep this as is.”</p>
            <p className="mt-3 text-xs leading-relaxed text-dim">A valid verdict. Bring results for context; screenshots alone can’t prove performance.</p>
          </div>
        </div>
      </section>

      {/* BYOK */}
      <section id="byok" className="relative z-10 mx-auto max-w-6xl scroll-mt-10 px-4 sm:px-6 pb-24">
        <div className="surface-panel grid gap-8 rounded-[32px] p-7 sm:p-10 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-dim">Three ways to use Sauce</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">
              Try it first. <span className="font-serif italic font-normal sauce-text">Connect on your terms.</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Start with a free first roast. Keep using the mentors in your own AI assistant through MCP or the skill, without sharing a provider key with Sauce.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">For ongoing website chats, connect a dedicated provider key. It stays out of saved browser settings, but passes through Sauce’s server over HTTPS to your provider. The application does not save raw keys on the server. Your provider bills the requests; Sauce adds no subscription or markup.</p>
            <Link href="/connect" className="mt-4 inline-block text-sm text-sauce underline underline-offset-4">Use MCP or the skill →</Link><br />
            <a href="/trust" className="mt-4 inline-block text-sm text-text underline underline-offset-4">See the key flow and security checks →</a>
            <div className="mt-6">
              <SettingsButton />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">Need current information? Auto web lookup finds sources once and shares them with every mentor. Use an OpenAI, Claude or Grok key for search, alongside any chat provider. Search charges apply; turn it off anytime.</p>
          </div>
          <ul className="space-y-3 text-sm">
            {[
              ["Claude", "Fable 5.1 → Opus 5.5 → Sonnet 5.5"],
              ["OpenAI", "GPT-6 Astra and the GPT flagship line"],
              ["DeepSeek", "V4 Pro → V4.1 Flash"],
              ["Gemini · Google", "Gemini 4 Argon → 3.8 Flash"],
              ["Grok · xAI", "Grok 4.7"],
            ].map(([p, m]) => (
              <li key={p} className="flex items-center justify-between rounded-2xl bg-panel hairline px-4 py-3.5">
                <span className="font-medium">{p}</span>
                <span className="text-xs text-dim">{m}</span>
              </li>
            ))}
            <li className="px-1 pt-1 text-xs text-dim">Recommended available model picked automatically. Switch anytime.</li>
          </ul>
        </div>
      </section>

      <VoiceModeSection />

      <footer className="relative z-10 border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 sm:px-6 py-8 text-xs text-dim sm:flex-row sm:justify-between">
          <p>
            <span className="font-serif italic text-base sauce-text">sauce</span> · AI personas built from public posts
            and interviews.
            <a href="#faq" className="mt-3 block text-muted underline underline-offset-4 hover:text-text">FAQ</a>
            <Link href="/blog" className="mt-3 block text-muted underline underline-offset-4 hover:text-text">Blog</Link>
            <Link href="/connect" className="mt-3 block text-muted underline underline-offset-4 hover:text-text">Use Sauce in your AI: MCP & skill ↗</Link>
            <Link href="/voice" className="mt-3 block text-muted underline underline-offset-4 hover:text-text">Voice mode, Fish Audio & setup ↗</Link>
            <Link href="/advertise" className="mt-3 block text-muted underline underline-offset-4 hover:text-text">Advertise on GimmeTheSauce ↗</Link>
            <Link href="/stats" className="mt-3 block text-muted underline underline-offset-4 hover:text-text">Public usage dashboard ↗</Link>
            <Link href="/trust" className="mt-3 block text-muted underline underline-offset-4 hover:text-text">How we handle your API key ↗</Link>
          </p>
          <p className="max-w-xl sm:text-right">
            Independent project, not affiliated with or endorsed by the founders featured. Revenue figures are
            self-reported public claims. Answers are AI-generated and can be wrong.
          </p>
        </div>
      </footer>
    </div>
  );
}

function MrrLabel({ founder }: { founder: Founder }) {
  if (founder.mrr) {
    return (
      <>
        <span className="text-2xl font-semibold tracking-tight">{formatMonthlyRevenue(founder.mrr)}</span>
        <span className="text-xs text-dim">/mo</span>
      </>
    );
  }
  return <span className="text-sm font-medium text-muted">{founder.exit ? "Exited" : "—"}</span>;
}

function PodiumCard({ founder, rank }: { founder: Founder; rank: number }) {
  return (
    <Link
      href={`/chat/${founder.slug}`}
      className="group surface-panel relative overflow-hidden rounded-[28px] p-6 transition hover:-translate-y-0.5"
    >
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-25 blur-3xl transition group-hover:opacity-45"
        style={{ background: founder.accent }}
      />
      <div className="relative flex items-start justify-between">
        <Avatar src={founder.avatar} name={founder.name} size={64} accent={founder.accent} ring />
        <span className="font-serif text-5xl italic leading-none text-white/15">#{rank}</span>
      </div>
      <p className="relative mt-5 text-lg font-semibold">{founder.name}</p>
      <p className="relative text-sm text-dim">{founder.headline}</p>
      <div className="relative mt-5 flex items-baseline gap-1">
        <MrrLabel founder={founder} />
      </div>
      <p className="relative mt-1 text-[11px] text-dim">{founder.mrr ? `${founder.mrr.label} · ${founder.mrr.asOf}` : founder.exit}</p>
      <div className="relative mt-5 flex flex-wrap gap-1.5">
        {founder.tags.slice(0, 3).map((t) => (
          <span key={t} className="rounded-full bg-panel px-2.5 py-1 text-[11px] text-muted">
            {t}
          </span>
        ))}
      </div>
      <p className="relative mt-6 text-sm font-medium text-muted transition group-hover:text-text">Start chatting →</p>
    </Link>
  );
}

function FounderRow({ founder, rank }: { founder: Founder; rank: number }) {
  return (
    <Link
      href={`/chat/${founder.slug}`}
      className="group flex items-center gap-4 rounded-2xl bg-panel hairline p-4 transition hover:bg-panel-strong"
    >
      <span className="w-6 font-mono text-xs text-dim">{String(rank).padStart(2, "0")}</span>
      <Avatar src={founder.avatar} name={founder.name} size={44} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{founder.name}</p>
        <p className="text-xs leading-relaxed text-dim">{personaExpertise(founder)}</p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold">
          {founder.mrr ? formatMonthlyRevenue(founder.mrr) : founder.exit ? "Exited" : "—"}
          {founder.mrr && <span className="text-xs font-normal text-dim">/mo</span>}
        </p>
        <p className="text-[11px] text-dim transition group-hover:text-muted">Chat →</p>
      </div>
    </Link>
  );
}

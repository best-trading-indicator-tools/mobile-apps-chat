import Link from "next/link";
import actions from "./HeroActions.module.css";
import { AiLogoMarquee } from "@/components/AiLogoMarquee";
import { Avatar } from "@/components/Avatar";
import { SettingsButton } from "@/components/SettingsDialog";
import { WelcomeButton } from "@/components/WelcomeTour";
import { EXPERTS, formatMonthlyRevenue, getFounder, personaExpertise, RANKED, PERSONA_ROSTER, type Founder } from "@/lib/founders";
import { MODES, type ModeId } from "@/lib/mode-catalog";
import { UploadShowcase } from "@/components/UploadShowcase";
import { WhySauce } from "@/components/WhySauce";
import { FreeWithYourAI } from "@/components/FreeWithYourAI";
import { DemoVideo } from "@/components/DemoVideo";
import { VoiceModeSection } from '@/components/VoiceModeSection';
import { TEAM_ROAST_GUESTS, TEAM_ROAST_HOST } from '@/lib/roast-entry';
import { HomeRoastBox } from '@/components/HomeRoastBox';
import { MentorTeamPrompts } from '@/components/MentorTeamPrompts';
import { websiteTeamPrompts } from '@/lib/team-prompt-catalog';
import { AskAiLinks } from '@/components/seo/AskAiLinks';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqPage, ORIGIN, organization, SITE_SUMMARY } from '@/lib/seo/site';

const TEAM_ROAST_MENTORS = [TEAM_ROAST_HOST, ...TEAM_ROAST_GUESTS].map(slug => {
  const founder = getFounder(slug);
  if (!founder) throw new Error(`Unknown roast mentor: ${slug}`);
  return { slug, name: founder.name, avatar: founder.avatar, accent: founder.accent };
});

const HOME_SECTIONS = [
  { href: '/#free', label: 'Free with your AI', note: 'Use your ChatGPT, Claude or Grok plan' },
  { href: '/#mentor-teams', label: 'Mentor teams', note: 'Several founders on one question' },
  { href: '/#founders', label: 'Founders', note: 'Who you can ask, ranked by revenue' },
  { href: '/#modes', label: 'Reply modes', note: 'Normal, roast, deep dive and more' },
  { href: '/#byok', label: 'How it works', note: 'From advice to a tracked test' },
];

const HOME_FAQ = [
  {
    question: "Is GimmeTheSauce free forever?",
    answer: "Yes. GimmeTheSauce is free forever. It runs on the ChatGPT, Claude or Grok plan you already have, or on your own API key. Sponsors support the site.",
  },
  {
    question: "Can I use my existing AI subscription without an API key?",
    answer: "Yes, if your plan includes a supported assistant. Sign in to Codex for ChatGPT, Claude Code for Claude, or Grok CLI for Grok, on your computer. Open gimmethesauce.com/connect, choose “Use your AI plan” and pick your assistant. Follow the four steps: install and sign in to the assistant, run the Sauce Connect command in Terminal and leave it open, then click Pair and approve the request in Terminal. Your plan’s usage limits apply.",
    link: { href: "/connect#computer", label: "Connect your assistant" },
  },
  {
    question: "Why use Sauce if I already use ChatGPT, Claude or Grok?",
    answer: "Sauce runs on the same model, but brings a mentor’s research and your product brief into the conversation. Ask where your onboarding loses people, for example. A mentor can pull up a relevant app flow, chart or slide, explain what’s worth keeping, and challenge a change that doesn’t fit your app.",
  },
  {
    question: "Is my API key safe?",
    answer: "You don’t need one to start. If you add your own key, it is saved only in your browser, used only to call your AI provider, and never written to Sauce’s database, cookies or logs.",
    link: { href: "/security", label: "How we protect your key" },
  },
  {
    question: "Who’s answering my questions?",
    answer: "You’re chatting with an AI persona based on a founder’s public posts, interviews and product examples. Open the mentor’s source library to see what informed its replies.",
  },
  {
    question: "Can a mentor review my creator ad or onboarding video?",
    answer: "Yes. Attach a creator video and ask which shots to keep or reshoot. For onboarding, record the flow from first launch to paywall and ask where a user might drop off. A model with vision can review sampled frames and point to the moments behind its advice.",
  },
  {
    question: "Can I choose who answers in a group chat?",
    answer: "Yes. Type @ to invite a mentor, or accept a recommendation to bring one into the conversation. Say “Karol, what would you change?” for Karol’s take, name Marc and Pieter to hear from both, or ask everyone to weigh in.",
  },
  {
    question: "Can I call several mentors at once?",
    answer: "Invite the mentors into one chat, then choose Call. Your connected assistant generates their replies, and a separate Fish Audio key handles speech. The invited mentors join the same call, each with their own voice.",
    link: { href: "/voice", label: "Set up voice calls" },
  },
  {
    question: "How do I turn a mentor’s advice into a test for my app?",
    answer: "Save your app’s store listing or a short product brief and select it in the chat. Under a useful reply, choose “Track this test.” Review the experiment and its metric, then return to your workspace to record what happened.",
    link: { href: "/workspace", label: "Open your workspace" },
  },
  {
    question: "Can I share a mentor chat with my team?",
    answer: "Choose “Share chat” to create a read-only link to the conversation through the last completed reply. Uploads and later messages stay private. You can revoke the link whenever you want.",
  },
  {
    question: "Do I need to install anything to use Sauce?",
    answer: "No. You can chat in your browser. To use the assistant on your computer instead, run the one-line connector command from the connection page. It needs Node.js 22 or later. If you prefer working inside your own AI app, you can also bring Sauce’s mentor research into it with the MCP connector or the Agent Skill.",
    link: { href: "/connect", label: "See the connection options" },
  },
];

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
  // Specialists have no revenue claim, so the leaderboard leaves them out; the strip below points to them.
  const specialists = PERSONA_ROSTER.filter(f => f.kind === "expert");
  const featuredFounders = PERSONA_ROSTER.filter(founder => founder.kind !== "expert" && founder.slug !== "aaron-paul").slice(0, 24);
  return (
    <div className="relative overflow-x-clip">
      <JsonLd nodes={[
        organization,
        { '@type': 'WebSite', '@id': ORIGIN + '/#website', url: ORIGIN, name: 'GimmeTheSauce', description: SITE_SUMMARY, publisher: { '@id': ORIGIN + '/#organization' }, inLanguage: 'en' },
        { '@type': 'WebApplication', '@id': ORIGIN + '/#app', name: 'GimmeTheSauce', url: ORIGIN, description: SITE_SUMMARY,
          applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          publisher: { '@id': ORIGIN + '/#organization' } },
        faqPage(HOME_FAQ.map(({ question, answer }) => ({ question, answer }))),
      ]} />
      <SiteHeader pageLinks={HOME_SECTIONS} actions={<>
        <WelcomeButton />
        <Link href="/workspace" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-[#41434b] bg-[#202226] px-3.5 py-2 text-sm font-medium text-text transition-colors hover:border-[#656973] hover:bg-[#2a2d32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce motion-reduce:transition-none">
          <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
          Workspace
        </Link>
      </>} />

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pt-10 pb-20 text-center sm:pt-16">
        <div className="rise">
          <AiLogoMarquee />
        </div>
        <h1 className="rise mx-auto max-w-4xl text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-7xl">
          Get <span className="font-serif italic font-normal sauce-text pr-1">roasted</span> by your favorite
          founders for free.
        </h1>
        <div className="rise">
          <HomeRoastBox mentors={TEAM_ROAST_MENTORS} founders={featuredFounders.map(f => ({ slug: f.slug, name: f.name, avatar: f.avatar }))}
            roster={PERSONA_ROSTER.map(f => ({ slug: f.slug, name: f.name, avatar: f.avatar, headline: f.headline }))}>
        <p className="rise mx-auto mt-7 max-w-3xl text-[15px] leading-relaxed text-muted sm:text-base">
          AI versions of the founders behind Cal AI, TrustMRR and Photo AI.<br className="hidden sm:block" />{" "}
          They roast your idea, your product or your marketing. Screenshots and videos welcome.
        </p>
        <div className={`rise ${actions.row} ${actions.after}`}>
          <a href="#demo" className={actions.demo}>
            <span className={actions.play} aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor"><path d="M3 2.3a.7.7 0 0 1 1.05-.6l6 3.7a.7.7 0 0 1 0 1.2l-6 3.7A.7.7 0 0 1 3 9.7Z" /></svg>
            </span>
            Watch demo <span className={actions.duration} aria-label="48 seconds">0:48</span>
          </a>
        </div>
          </HomeRoastBox>
        </div>
      </section>

      <FreeWithYourAI />

      <MentorTeamPrompts teams={websiteTeamPrompts()} />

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
        <Link href="/chat/adapty-subscriptions" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#59456b] transition hover:border-[#8b72aa]">
          <Avatar src="/avatars/adapty.svg" name="Adapty Subscriptions Expert" size={60} accent="#a78bfa" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-violet-300">Adapty Subscriptions Expert · Pricing, LTV & retention</p><h2 className="mt-2 text-2xl font-semibold">Make sense of your subscription numbers.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Compare your pricing, trial funnel and retention with the State of In-App Subscriptions 2026 report. Bring your metrics to explore acquisition payback and decide what to test next.</p></div>
          <span className="shrink-0 rounded-full bg-[#2b253f] px-5 py-3 text-sm font-medium text-violet-200">Talk subscriptions ↗</span>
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
        <Link href="/chat/adapty?mode=roast" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#59456b] transition hover:border-[#8b72aa]">
          <Avatar src="/avatars/adapty.svg" name="Adapty" size={60} accent="#a78bfa" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-violet-300">Meet your paywall expert</p><h2 className="mt-2 text-2xl font-semibold">A little roast. A lot of data.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Upload paywall pictures or an onboarding screen recording. Get a scorecard, what to keep and changes worth testing—if the evidence calls for them.</p></div>
          <span className="shrink-0 rounded-full bg-[#2b253f] px-5 py-3 text-sm font-medium text-violet-200">Roast my paywall ↗</span>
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
        <a
          id="roast-my-app"
          href="https://discord.gg/BhUs6K4kju"
          target="_blank"
          rel="noopener noreferrer"
          aria-labelledby="roast-my-app-title roast-my-app-cta"
          aria-describedby="roast-my-app-description"
          className="group mt-6 mb-6 flex scroll-mt-8 flex-col gap-5 rounded-[28px] border border-sauce bg-panel p-6 transition-colors duration-200 hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce motion-reduce:transition-none sm:p-8 lg:flex-row lg:items-center"
        >
          <Avatar src="/avatars/david-attias.jpg" name="David Attias" size={64} accent="#ff6a2b" ring />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-orange-300">Community sessions</p>
            <h2 id="roast-my-app-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Roast My App <span className="whitespace-nowrap font-normal text-muted">by Adapty</span></h2>
            <p id="roast-my-app-description" className="mt-3 max-w-2xl text-sm leading-relaxed text-muted"><span className="font-medium text-text">Hosted by David Attias.</span> Join the Discord for app roasts and practical feedback on what to improve next.</p>
          </div>
          <span id="roast-my-app-cta" className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full bg-sauce px-5 py-3 text-sm font-semibold text-black transition-colors group-hover:bg-orange-300 motion-reduce:transition-none lg:self-center">
            Join on Discord <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span>
          </span>
        </a>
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
        <Link href="/chat/adapty-onboarding?mode=roast" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#59456b] transition hover:border-[#8b72aa]">
          <Avatar src="/avatars/adapty.svg" name="Adapty Onboarding Roaster" size={60} accent="#a78bfa" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-violet-300">Adapty Onboarding Roaster · Completion, drop-off & tests</p><h2 className="mt-2 text-2xl font-semibold">Find where your onboarding loses people.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Upload every onboarding screen or bring your completion and drop-off numbers. Compare them with the State of Onboarding 2026 benchmarks for your category and pick the first test.</p></div>
          <span className="shrink-0 rounded-full bg-[#2b253f] px-5 py-3 text-sm font-medium text-violet-200">Roast my onboarding ↗</span>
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
        <Link href="/chat/adapty-paywall-compliance" className="group surface-panel mt-4 flex flex-col gap-5 rounded-[28px] p-6 sm:flex-row sm:items-center sm:p-8 border border-[#59456b] transition hover:border-[#8b72aa]">
          <Avatar src="/avatars/adapty.svg" name="Adapty Paywall Compliance" size={60} accent="#a78bfa" ring />
          <div className="flex-1"><p className="text-[11px] uppercase tracking-[0.18em] text-violet-300">Adapty Paywall Compliance · Store review & consumer law</p><h2 className="mt-2 text-2xl font-semibold">Catch the rejection before the reviewer does.</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Upload your paywall or onboarding screens, or paste a rejection notice. See what to fix before you submit, which shapes Apple and Google have rejected, and what subscription consumer law expects. A clean check is not an approval.</p></div>
          <span className="shrink-0 rounded-full bg-[#2b253f] px-5 py-3 text-sm font-medium text-violet-200">Check my paywall ↗</span>
        </Link>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-sauce">The 48-second tour</p>
            <h2 id="demo-title" className="mt-3 text-3xl font-semibold leading-[1.12] tracking-tight sm:text-5xl">
              See the <span className="font-serif font-normal italic sauce-text">sauce</span> in action.
            </h2>
          </div>
          <p id="demo-description" className="max-w-md text-sm leading-relaxed text-muted sm:text-base">
            One pet-app idea. Chat or call an AI mentor, invite the mentors they recommend, and bring your whole cohort into the chat and call.
          </p>
        </div>
        <DemoVideo />
        <p className="mt-4 text-center text-xs text-muted">Scripted examples using researched AI personas. Music-only demo; call voices aren’t included.</p>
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {podium.map((f, i) => (
            <PodiumCard key={f.slug} founder={f} rank={i + 1} />
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((f, i) => (
            <FounderRow key={f.slug} founder={f} rank={i + 4} />
          ))}
        </div>
        <Link
          href="/directory#mentors"
          className="group mt-4 flex flex-col gap-4 rounded-2xl border border-[#34363d] bg-[#141518] p-5 transition hover:border-[#55585f] hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce sm:flex-row sm:items-center sm:p-6"
        >
          <div className="flex shrink-0 -space-x-3" aria-hidden="true">
            {specialists.slice(0, 6).map(f => (
              <span key={f.slug} className="rounded-full ring-2 ring-[#141518]"><Avatar src={f.avatar} name={f.name} size={40} /></span>
            ))}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-medium">Plus {EXPERTS.length} specialists, not ranked by revenue</p>
            <p className="mt-1 text-sm leading-relaxed text-dim">App Review, paywalls, onboarding, Meta Ads, UGC, launch videos, YouTube and more.</p>
          </div>
          <span className="shrink-0 text-sm font-semibold text-text group-hover:underline">Browse all {RANKED.length + EXPERTS.length} mentors ↗</span>
        </Link>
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

      <UploadShowcase />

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

      {/* The website is the default; external connections stay optional. */}
      <section id="byok" className="relative z-10 mx-auto max-w-6xl scroll-mt-10 px-4 sm:px-6 pb-24">
        <div className="grid gap-8 rounded-2xl border border-[#34363d] bg-[#141518] p-6 sm:p-9 md:grid-cols-[1.2fr_1fr] md:gap-12">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">YOUR PRODUCT, MOVING FORWARD</p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-4xl">From advice to progress.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">Get a mentor review here on Sauce. Turn one recommendation into a test, keep it in Workspace, and come back with what you learned.</p>
            <Link href="/start" className="mt-6 inline-flex min-h-11 items-center gap-4 rounded-lg bg-[#eff0f2] px-5 py-3 text-sm font-semibold text-[#17191c] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce">Find my mentors <span aria-hidden="true">↗</span></Link>
            <Link href="/workspace" className="ml-5 inline-flex min-h-11 items-center gap-2 py-3 text-sm text-text hover:underline">Open workspace <span aria-hidden="true">↗</span></Link>
          </div>
          <div>
            <ol className="divide-y divide-[#33363e]">
              {[
                ["01", "Save the idea", "Choose Track this test beneath a mentor’s answer. Review and confirm what you want to try."],
                ["02", "Run the experiment", "Find it in Workspace. Keep the change, metric, and review date together."],
                ["03", "Keep the learning", "Add your results, then open a review with your mentors to decide what comes next."],
              ].map(([number, title, description]) => <li key={number} className="flex gap-4 py-5 first:pt-0"><span className="pt-1 font-mono text-xs text-[#f5a578]">{number}</span><div><h3 className="text-base font-medium">{title}</h3><p className="mt-2 text-sm leading-relaxed text-muted">{description}</p></div></li>)}
            </ol>
            <p className="text-xs leading-relaxed text-muted">Sign in with Google or email to sync products and tests. You can sync individual chats to your account.</p>
          </div>
          <details className="border-t border-[#33363e] pt-4 md:col-span-2">
            <summary className="cursor-pointer py-2 text-sm text-muted">Optional: your own provider, voice, or another assistant</summary>
            <div className="mt-4 grid gap-6 text-sm leading-relaxed text-muted sm:grid-cols-2">
              <div><p>For more website replies, video reviews, or teams, connect your own provider in Advanced settings. Your provider’s API billing applies. Voice calls also need Fish Audio setup.</p><div className="mt-3 flex flex-wrap items-center gap-4"><SettingsButton /><Link href="/voice" className="text-text underline underline-offset-4">Voice setup ↗</Link></div></div>
              <div><p>Prefer an external assistant? MCP and the portable skill bring Sauce’s public research into your existing tools. They remain available as optional connections.</p><Link href="/connect" className="mt-3 inline-flex min-h-10 items-center text-text underline underline-offset-4">MCP & skill setup ↗</Link></div>
            </div>
          </details>
        </div>
      </section>

      <VoiceModeSection />

      <AskAiLinks className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6" />

      <section id="faq" aria-labelledby="faq-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-16 sm:px-6">
        <div className="grid gap-6 border-t border-line pt-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
          <div>
            <h2 id="faq-title" className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">Frequently asked questions</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Looking up a metric or a maker decision? Browse the{" "}
              <Link href="/glossary" className="text-text underline underline-offset-4 hover:text-sauce">growth glossary</Link>{" "}or the{" "}
              <Link href="/questions" className="text-text underline underline-offset-4 hover:text-sauce">sourced answers to maker questions</Link>.
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {HOME_FAQ.map(({ question, answer, link }, index) => (
              <details key={question} className="group" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce [&::-webkit-details-marker]:hidden">
                  {question}
                  <span aria-hidden="true" className="shrink-0 text-xl text-muted group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-prose pb-5 pr-6 text-sm leading-relaxed text-muted">
                  {answer}
                  {link && <>{" "}<Link href={link.href} className="text-text underline underline-offset-4 hover:text-sauce">{link.label}</Link></>}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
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


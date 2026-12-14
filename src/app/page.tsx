import type { Metadata } from "next";
import Link from "@/components/Link";
import actions from "./HeroActions.module.css";
import { Avatar } from "@/components/Avatar";
import { WelcomeButton } from "@/components/WelcomeTour";
import { EXPERTS, formatMonthlyRevenue, getFounder, RANKED, PERSONA_ROSTER, reportPublisher } from "@/lib/founders";
import { MODES, type ModeId } from "@/lib/mode-catalog";
import { UploadShowcase } from "@/components/UploadShowcase";
import { FreeWithYourAI } from "@/components/FreeWithYourAI";
import { DemoVideo } from "@/components/DemoVideo";
import { CallIcon } from '@/components/CallIcon';
import { FISH_VOICE_INFO as fish } from '@/lib/voice-info';
import { RunsOnAi } from '@/components/RunsOnAi';
import { ModeSwitch } from '@/components/ModeSwitch';
import { FinalRoast } from '@/components/FinalRoast';
import { HomeMotion } from '@/components/HomeMotion';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import v2 from '@/components/HomeV2.module.css';
import { TEAM_ROAST_GUESTS, TEAM_ROAST_HOST } from '@/lib/roast-entry';
import { HomeRoastBox } from '@/components/HomeRoastBox';
import { MentorTeamPrompts } from '@/components/MentorTeamPrompts';
import { websiteTeamPrompts } from '@/lib/team-prompt-catalog';
import { AskAiLinks } from '@/components/seo/AskAiLinks';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqPage, ORIGIN, organization, SITE_ALTERNATE_NAMES, SITE_DEFINITION, SITE_FEATURES, SITE_SUMMARY } from '@/lib/seo/site';

// The layout's relative canonical ("./") resolves against Next's internal route name for the home page
// when the metadata is rendered in <head> for crawlers that cannot read streamed metadata (Bingbot, Yandex,
// DuckDuckBot, social previews): they received https://gimmethesauce.com/index and Bing refused to index
// the home page as "an alternate version". An absolute path does not depend on the route name.
export const metadata: Metadata = { alternates: { canonical: '/' } };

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
  { href: '/#demo', label: 'Voice and demo', note: 'Call a mentor, watch the 48-second tour' },
];

const HOME_FAQ: { question: string; answer: string; link?: { href: string; label: string } }[] = [
  {
    question: "What is GimmeTheSauce?",
    answer: SITE_DEFINITION,
    link: { href: "/about", label: "About GimmeTheSauce" },
  },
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

// One mentor, one job: what used to be a wall of cards. Each opens that mentor's chat.
const SPECIALISTS: { href: string; avatar: string; label: string; who: string }[] = [
  { href: "/chat/apple-reviewer", avatar: "/avatars/apple-reviewer.svg", label: "App Store review", who: "Apple App Review · Independent AI reviewer" },
  { href: "/chat/marc-louvion", avatar: "/avatars/marc-louvion.jpg", label: "Pricing & first customers", who: "Marc Lou · ShipFast & DataFast" },
  { href: "/chat/vahe-baghdasaryan", avatar: "/avatars/vahe-baghdasaryan.jpg", label: "Subscriptions & pricing", who: "Vahe Baghdasaryan" },
  { href: "/chat/pieter-levels", avatar: "/avatars/pieter-levels.jpg", label: "Scope an MVP", who: "Pieter Levels · Photo AI & Remote OK" },
  { href: "/chat/zach-yadegari", avatar: "/avatars/zach-yadegari.jpg", label: "Creator tests", who: "Zach Yadegari · Cal AI" },
  { href: "/chat/jake-mor?mode=roast", avatar: "/avatars/jake-mor.jpg", label: "Paywall roast", who: "Jake Mor · Superwall" },
  { href: "/chat/ilias-ism", avatar: "/avatars/ilias-ism.jpg", label: "SEO & AI answers", who: "Ilias Ism · SEO expert · GEO / AEO" },
  { href: "/chat/julia-pintar", avatar: "/avatars/julia-pintar.jpg", label: "UGC briefs", who: "Julia Pintar · UGC & creator growth" },
  { href: "/chat/dawson-gibbs", avatar: "/avatars/dawson-gibbs.jpg", label: "UGC agencies", who: "Dawson Gibbs · UGC agency expert" },
  { href: "/chat/alexxgrowth", avatar: "/avatars/alexxgrowth.jpg", label: "Clipper teams", who: "Alex (@alexxgrowth) · Clipper agency expert · Content Rewards CMO" },
  { href: "/chat/mauro-botanes", avatar: "/avatars/mauro-botanes.jpg", label: "Onboarding drop-off", who: "Mauro Botanes · Symmetry co-founder" },
  { href: "/chat/matt-epstein", avatar: "/avatars/matt-epstein.jpg", label: "Launch videos", who: "Matt Epstein · Launch videos" },
  { href: "/chat/rob-hallam", avatar: "/avatars/rob-hallam.png", label: "X growth", who: "Rob Hallam · X growth & virality" },
  { href: "/chat/adapty-paywall-compliance", avatar: "/avatars/adapty.svg", label: "Paywall compliance", who: "Adapty Paywall Compliance · Store review & consumer law" },
];

export default function Home() {
  const podium = RANKED.slice(0, 3);
  const mentorCount = RANKED.length + EXPERTS.length;
  const featuredFounders = PERSONA_ROSTER.filter(founder => founder.kind !== "expert" && founder.slug !== "aaron-paul").slice(0, 24);
  return (
    <div className={`relative overflow-x-clip ${v2.scope}`}>
      <JsonLd nodes={[
        organization,
        { '@type': 'WebSite', '@id': ORIGIN + '/#website', url: ORIGIN, name: 'GimmeTheSauce', alternateName: SITE_ALTERNATE_NAMES, description: SITE_SUMMARY, publisher: { '@id': ORIGIN + '/#organization' }, inLanguage: 'en' },
        { '@type': 'WebApplication', '@id': ORIGIN + '/#app', name: 'GimmeTheSauce', url: ORIGIN, description: SITE_SUMMARY, featureList: SITE_FEATURES,
          applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          publisher: { '@id': ORIGIN + '/#organization' } },
        faqPage(HOME_FAQ.map(({ question, answer }) => ({ question, answer }))),
      ]} />
      <SiteHeader pageLinks={HOME_SECTIONS}
        primary={<a href="#roast" data-roast-up className={v2.navRoast}><span>Roast <em>it</em></span><svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12 12 4M5 4h7v7" /></svg></a>}
        actions={<>
          <WelcomeButton />
          <Link href="/workspace" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-[#41434b] bg-[#202226] px-3.5 py-2 text-sm font-medium text-text transition-colors hover:border-[#656973] hover:bg-[#2a2d32] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce motion-reduce:transition-none">
            <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
            Workspace
          </Link>
        </>} />

      {/* 1. Hero: the box, and beside it what comes back. */}
      <section id="roast" className="relative z-10 mx-auto max-w-6xl scroll-mt-4 px-4 pb-20 pt-5 text-center sm:px-6 sm:pt-6">
        <div className="rise">
          <RunsOnAi />
        </div>
        <h1 className="rise mx-auto mt-3 max-w-4xl text-balance text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-7xl">
          Get <span className="font-serif italic font-normal sauce-text pr-1">roasted</span> by your favorite
          founders.
        </h1>
        <div className="rise">
          <HomeRoastBox mentors={TEAM_ROAST_MENTORS} founders={featuredFounders.map(f => ({ slug: f.slug, name: f.name, avatar: f.avatar }))}
            roster={PERSONA_ROSTER.map(f => ({ slug: f.slug, name: f.name, avatar: f.avatar, headline: f.headline, publisher: reportPublisher(f) }))}>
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

      {/* 2. Free, and 3. why not the bare model. */}
      <FreeWithYourAI />

      {/* 4. Who answers: teams, single specialists, the top three. */}
      <MentorTeamPrompts teams={websiteTeamPrompts()} />

      <section id="founders" aria-labelledby="founders-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-10 px-4 pb-28 sm:px-6">
        <div className={v2.spec} data-rv>
          <p className={v2.specLabel}>Or go straight to one specialist</p>
          {SPECIALISTS.map(item => <Link key={item.href} href={item.href} prefetch={false} title={item.who} className={v2.specChip}>
            <Avatar src={item.avatar} name="" size={26} />{item.label}
          </Link>)}
          <Link href="/directory#mentors" className={`${v2.quietLink} ${v2.specAll}`}>All {mentorCount} mentors <span aria-hidden="true">↗</span></Link>
          <p className={v2.specNote}>Compliance checks point to what stores have rejected. A clean check is not an approval.</p>
        </div>

        <div className={v2.rankHead} data-rv>
          <h2 id="founders-title" className={v2.h3}>Ranked by <span className={v2.serif}>claimed</span> revenue</h2>
          <p>Dated public claims, normalized per month. ARR ÷ 12 is not verified MRR. Ranges rank by their lower bound.</p>
        </div>
        <ol className={v2.podium}>
          {podium.map((founder, index) => {
            const millions = founder.mrr && founder.mrr.monthly >= 1_000_000 ? (founder.mrr.monthly / 1_000_000).toFixed(1) : null;
            return <li key={founder.slug} data-rv>
              <Link href={`/chat/${founder.slug}`} prefetch={false}>
                <span className={v2.rk} aria-hidden="true">#{index + 1}</span>
                <Avatar src={founder.avatar} name="" size={52} />
                <b>{founder.name}</b>
                <span className={v2.hl}>{founder.headline}</span>
                <span className={v2.rev}>
                  {millions ? <>$<span data-count={millions}>{millions}</span>M</> : founder.mrr ? formatMonthlyRevenue(founder.mrr) : founder.exit ? "Exited" : "—"}
                  {founder.mrr && <small>/mo</small>}
                </span>
                <span className={v2.lab}>{founder.mrr ? `${founder.mrr.label} · ${founder.mrr.asOf}` : founder.exit}</span>
              </Link>
            </li>;
          })}
        </ol>
        <p className="mt-7" data-rv><Link href="/directory#mentors" className={v2.quietLink}>See all {mentorCount} mentors, ranked <span aria-hidden="true">↗</span></Link></p>
      </section>

      {/* 5. Show your work, in the tone you pick. */}
      <UploadShowcase />

      <section id="modes" aria-label="Reply modes" className="relative z-10 mx-auto max-w-6xl scroll-mt-10 px-4 pb-28 sm:px-6">
        <div data-rv>
          <ModeSwitch modes={MODES.map(mode => ({ id: mode.id, label: mode.label, emoji: mode.emoji, blurb: mode.blurb, sample: MODE_SAMPLES[mode.id] }))} />
        </div>
      </section>

      {/* 6. Say it out loud: voice mode, with the demo as its picture. */}
      <section id="demo" aria-labelledby="voice-mode-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-28 sm:px-6">
        <div id="voice" className={`${v2.call} scroll-mt-8`}>
          <div data-rv>
            <p className={`${v2.eyebrow} flex items-center gap-2`}><CallIcon size={15} /> Voice mode · optional</p>
            <h2 id="voice-mode-title" className={v2.h2}>Some ideas are easier to <span className={`${v2.serif} ${v2.peach} ink`}>say out loud.</span></h2>
            <p id="demo-description" className={v2.callText}>Call one AI mentor or the team in your chat. One answers by default; ask everyone to hear each perspective in turn.</p>
            <p className={v2.callSmall}>Text chat works without Fish Audio. Connect a Fish key only if you want voice calls.</p>
            <details className={v2.fold}>
              <summary>Fish Audio pricing and limits</summary>
              <div className={v2.foldBody}>
                <p>Prepared founder voices are selected where available, with a labeled generic voice for the rest. AI simulation. Voice calls use your own chat-provider and Fish Audio keys.</p>
                <p>{fish.billingDisclosure}</p>
                <p>{fish.freeModel} offers free API speech generation through {fish.freeThrough}, under Fish’s current terms. Your AI provider’s replies are billed separately. Fast transcription is paid: $0.36/hour connected. Add API credit to your Fish account before using Fast if your balance is empty. Local transcription with S2.1 Pro Free needs no Fish top-up.</p>
                <p>{fish.independent}</p>
                <p><a href={fish.billingUrl} target="_blank" rel="noreferrer">Add API credit on Fish ↗</a> · <a href={fish.freeTierUrl} target="_blank" rel="noreferrer">Check Fish’s free-tier terms ↗</a></p>
              </div>
            </details>
            <p className="mt-6"><Link href="/voice" className={v2.quietLink}>Set up voice calls <span aria-hidden="true">↗</span></Link></p>
          </div>
          <div data-rv>
            <DemoVideo quiet />
            <p className={v2.cap}>Scripted example using researched AI personas. Music-only demo; call voices aren’t included.</p>
          </div>
        </div>
      </section>

      {/* Close: the newsletter sits in the page here (no corner card on the homepage), beside the live sessions. */}
      <section aria-label="Stay close" className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className={v2.stay}>
          <div data-rv>
            <p className={v2.eyebrow}>The Sauce · Tue &amp; Fri</p>
            <h2 className={v2.stayTitle}>Steal the moves of founders who print.</h2>
            <p className={v2.stayText}>Each issue, 3 real moves from a different set of founders: their numbers, how they did it, and one thing to try this week. A 2-minute read.</p>
            <NewsletterSignup placement="home" compact quiet />
          </div>
          <div id="roast-my-app" className="scroll-mt-8" data-rv>
            <p className={v2.eyebrow}>Community sessions</p>
            <h2 className={v2.stayTitle}>Roast My App <span className="whitespace-nowrap font-normal text-muted">by Adapty</span></h2>
            <p className={v2.stayText} style={{ marginBottom: 0 }}>Live app roasts and practical feedback on what to improve next.</p>
            <p className={v2.host}><Avatar src="/avatars/david-attias.jpg" name="" size={40} /><span>Hosted by <b>David Attias</b></span></p>
            <a href="https://discord.gg/BhUs6K4kju" target="_blank" rel="noopener noreferrer" className={v2.quietLink}>Join on Discord <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="relative z-10 mx-auto max-w-6xl scroll-mt-8 px-4 pb-4 pt-20 sm:px-6 sm:pt-24">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.45fr)] lg:gap-16">
          <div data-rv>
            <h2 id="faq-title" className="text-3xl font-semibold tracking-tight text-text sm:text-4xl">Frequently asked questions</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              Looking up a metric or a maker decision? Browse the{" "}
              <Link href="/glossary" className="text-text underline underline-offset-4 hover:text-sauce">growth glossary</Link>{" "}or the{" "}
              <Link href="/questions" className="text-text underline underline-offset-4 hover:text-sauce">sourced answers to maker questions</Link>.
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line" data-rv>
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

      <section aria-labelledby="final-title" className={`relative z-10 mx-auto max-w-6xl px-4 sm:px-6 ${v2.final}`}>
        <h2 id="final-title" className={v2.finalTitle} data-rv>Describe your app.<br /><span className={`${v2.serif} sauce-text pr-1`}>Get roasted.</span></h2>
        <div data-rv><FinalRoast /></div>
        <p className={v2.finalNote} data-rv>Free forever. Runs on the ChatGPT, Claude or Grok plan you already pay for.</p>
      </section>

      <AskAiLinks className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6" />

      <SiteFooter />
      <HomeMotion />
    </div>
  );
}

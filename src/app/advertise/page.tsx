import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { Avatar } from '@/components/Avatar';
import { SponsorCard } from '@/components/SponsorCard';
import { SponsorQuoteProvider } from '@/components/SponsorQuote';
import { BillingPortalLink, CheckoutNote, FinalRate, HeroRate, RateButton, RateStaircase, RateStatus } from '@/components/AdvertiseRate';
import { getFounder, PERSONA_ROSTER, type Founder } from '@/lib/founders';
import { SPONSOR_EMAIL, SPONSOR_PRICE_STEP } from '@/lib/sponsorship';
import './advertise.css';

export const metadata: Metadata = {
  title: 'Advertise to app and SaaS builders',
  description: 'Sponsor GimmeTheSauce from US$399/month. The rate for new advertisers rises by US$200 after every new paying sponsor. Keep your rate while continuously subscribed.',
  alternates: { canonical: '/advertise' },
  openGraph: {
    siteName: 'GimmeTheSauce',
    type: 'website',
    title: 'Advertise on GimmeTheSauce',
    description: 'Founding sponsorship starts at US$399/month. The rate rises by US$200 per new paying advertiser; existing sponsors keep their rate while subscribed.',
    url: '/advertise',
    images: [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: 'GimmeTheSauce — AI mentors for app & SaaS builders' }],
  },
};

const heroMentors = ['jesse-venticinque', 'matt-moss', 'blake-anderson'].map(getFounder).filter((f): f is Founder => Boolean(f));
const wall = PERSONA_ROSTER.slice(0, 40);

const steps = [
  ['Pay through Stripe', 'The booking button opens secure checkout at the current monthly rate. Add your website and payment details there.'],
  ['Send your copy', 'After payment, send your brand name, short description, link, website headline and optional logo. The confirmation page includes a ready-to-fill email.'],
  ['Go live after review', 'We review your copy for relevance before publication. Approved placements join the shared rotation while your subscription is active.'],
];

const fields: [string, string, string][] = [
  ['Logo', 'Optional. Attach an image or send a public HTTPS image link.', 'Website'],
  ['Brand name', 'Up to 70 characters.', 'Website + assistants'],
  ['Headline', 'Up to 100 characters.', 'Website'],
  ['Short description', 'Up to 220 characters. It should make sense on its own, without the headline or logo.', 'Website + assistants'],
  ['Destination link', 'Public HTTPS URL, up to 450 characters.', 'Website + assistants'],
];

const faqs = [
  ['Who is this for?', 'Tools, services and products that help people build, launch, monetize or grow mobile apps or SaaS products. Think developer tools, analytics, design, subscription infrastructure and creator services. Every creative is reviewed for relevance.'],
  ['How often do website placements appear?', 'The first invitation can appear after six completed chat rounds. Three mentors answering one question count as one round. Further placements need at least ten more rounds and twenty minutes, with a maximum of two in a rolling 24 hours per browser. The same brand appears at most once in that window. Users can dismiss the card.'],
  ['Is the spot exclusive?', 'No. This is a shared, frequency-limited placement. The monthly plan does not guarantee a number of views or clicks.'],
  ['Can my ad appear through MCP or the Sauce skill?', 'Yes, through the direct Sauce MCP or the downloadable skill when both the user and their assistant allow ads. The assistant may show one Sponsored footer per conversation, including team answers. We count delivery when the assistant receives the footer. That alone does not confirm a view or click. Our Claude Directory connector is ad-free because Anthropic requires written permission for sponsored placements in its directory.'],
  ['How does the rising price work?', 'The first advertiser starts at US$399/month. After each new advertiser’s first successful payment, the rate for new advertisers goes up by US$200, with no cap: US$599, US$799, US$999, and so on. Renewals, failed payments, free trials and enquiries do not raise the price. Your rate stays the same while continuously subscribed. If you cancel and later return, the then-current rate applies. The current rate is checked again when checkout opens. Opened checkouts hold that quote for up to one hour; concurrent checkouts opened earlier can retain an earlier quote.'],
  ['How do billing and cancellation work?', 'The booking button opens Stripe checkout directly. Billing starts when you complete payment. Send your ad details afterwards; creative is reviewed before publication. Opening checkout does not charge you. Cancel future renewals in the billing portal; the current paid period continues.'],
  ['Do advertisers see conversations or influence answers?', 'No private chats or API keys are shared with advertisers. Website cards stay outside the chat messages sent to the AI. Through MCP and the skill, the host receives sponsor copy separately as display content and is instructed to keep it out of mentor advice. Payment does not buy recommendations, rankings or founder endorsements.'],
];

function Lines({ widths, className = 'bg-panel-strong' }: { widths: string[]; className?: string }) {
  return <div className="space-y-2" aria-hidden="true">{widths.map((w, i) => <div key={i} className={`h-2 rounded-full ${className}`} style={{ width: w }} />)}</div>;
}

function MentorReply({ founder, widths, delay }: { founder: Founder; widths: string[]; delay: number }) {
  return <div className="adv-in flex gap-3" style={{ animationDelay: `${delay}ms` }}>
    <Avatar src={founder.avatar} name="" size={28} eager />
    <div className="min-w-0 flex-1 pt-2"><Lines widths={widths} /></div>
  </div>;
}

/** The website placement, in the chat where it appears. Replies are abstract so no persona is quoted. */
function HeroChat() {
  return <figure className="relative">
    <div className="overflow-hidden rounded-[28px] border border-line bg-bg-2">
      <div className="flex items-center gap-3 border-b border-line bg-panel px-4 py-3">
        <div className="flex -space-x-2">{heroMentors.map(f => <span key={f.slug} className="rounded-full ring-2 ring-panel"><Avatar src={f.avatar} name="" size={24} eager /></span>)}</div>
        <p className="text-xs text-muted">3 mentors answering</p>
        <p className="ml-auto hidden text-xs text-dim sm:block">gimmethesauce.com</p>
      </div>
      <div className="space-y-5 p-4 sm:p-6">
        <div className="adv-in flex justify-end"><p className="max-w-[80%] rounded-2xl border border-line bg-bg px-4 py-3 text-sm leading-relaxed">Why do people try my product but never subscribe?</p></div>
        {heroMentors.map((f, i) => <MentorReply key={f.slug} founder={f} delay={250 + i * 300} widths={[['92%', '78%', '40%'], ['86%', '64%'], ['90%', '52%']][i]} />)}
        <div className="adv-card relative">
          <SponsorCard preview />
        </div>
      </div>
      <div className="border-t border-line bg-panel px-4 py-3"><p className="rounded-full border border-line bg-bg px-4 py-2.5 text-sm text-dim">Ask a follow-up…</p></div>
    </div>
    <figcaption className="mt-3 text-xs text-dim">Example layout. Cards show between completed chat rounds and can be dismissed.</figcaption>
  </figure>;
}

function AssistantWindow() {
  return <div className="overflow-hidden rounded-[28px] border border-line bg-bg-2">
    <div className="flex items-center gap-2 border-b border-line bg-panel px-4 py-3">
      <span className="h-2.5 w-2.5 rounded-full bg-line-strong" /><span className="h-2.5 w-2.5 rounded-full bg-line-strong" /><span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
      <p className="ml-2 text-xs text-muted">Your AI assistant</p>
    </div>
    <div className="space-y-5 p-5 sm:p-7">
      <p className="ml-auto max-w-[80%] rounded-2xl border border-line bg-bg px-4 py-3 text-sm">Ask the Sauce mentors how to price my annual plan.</p>
      <p className="inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1.5 text-xs text-muted"><span className="h-1.5 w-1.5 rounded-full bg-good" aria-hidden="true" />Used Sauce MCP</p>
      <Lines widths={['94%', '88%', '72%', '90%', '46%']} />
      <div className="border-t border-line pt-5 text-sm leading-relaxed" aria-label="Example sponsored footer">
        <p className="font-semibold">Sponsored · Your brand</p>
        <p className="mt-2 text-muted">Your short description of what your product does for app and SaaS builders. <span className="text-[#ff9b6e] underline underline-offset-4">Learn more →</span></p>
        <p className="mt-2 text-xs italic text-dim">No founder endorsement.</p>
      </div>
    </div>
  </div>;
}

function Pin({ n }: { n: number }) {
  return <span aria-hidden="true" className="absolute -left-10 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-sauce text-[11px] font-semibold text-black">{n}</span>;
}

/** Mirrors SponsorCard with a live ad, so each submitted field can be pointed at. */
function CardAnatomy() {
  return <div className="rounded-2xl border border-[#40352d] bg-[#191613] py-6 pl-14 pr-6 text-left" aria-hidden="true">
    <p className="relative text-[10px] font-medium uppercase tracking-[0.18em] text-[#b6a392]"><Pin n={2} />Sponsored · Your brand</p>
    <div className="mt-4 flex items-center gap-4">
      <div className="relative"><Pin n={1} /><div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-[#65503d] bg-[#2b221a] text-xl text-[#edb78b]">Y</div></div>
      <p className="text-lg font-medium text-[#f4ede1]">Your headline goes here.<span className="ml-2 inline-grid h-6 w-6 place-items-center rounded-full bg-sauce align-middle text-[11px] font-semibold text-black">3</span></p>
    </div>
    <p className="relative mt-3 text-sm leading-relaxed text-[#c0b4aa]"><Pin n={4} />A short, self-contained description of what your product does for app and SaaS builders.</p>
    <p className="relative mt-4 text-sm font-medium text-[#ff9b6e]"><Pin n={5} />Explore Your brand ↗</p>
    <p className="mt-2 text-[10px] leading-relaxed text-[#9e9186]">Separate from mentor advice. No founder endorsement.</p>
  </div>;
}

export default function AdvertisePage() {
  return <SponsorQuoteProvider>
    <div className="min-h-dvh overflow-x-clip bg-bg text-text">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo /></Link>
        <nav aria-label="Advertise" className="flex items-center gap-1 text-sm text-muted">
          <Link href="/advertise/dashboard" className="rounded-lg px-3 py-2 hover:bg-panel">Advertiser login</Link>
          <a href="#ad-formats" className="hidden rounded-full px-3 py-2 hover:text-text sm:inline">Formats</a>
          <a href="#rate" className="hidden rounded-full px-3 py-2 hover:text-text sm:inline">Pricing</a>
          <Link href="/start" className="rounded-full border border-line bg-panel px-3 py-2 text-text hover:bg-panel-strong">Try the product</Link>
        </nav>
      </header>

      <main>
        <section aria-labelledby="advertise-heading" className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[1fr_0.95fr] lg:gap-16">
          <div>
            <RateStatus />
            <h1 id="advertise-heading" className="mt-6 text-[42px] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-[64px]">Reach app and SaaS builders while they’re asking what to do next.</h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">Builders come here to ask AI versions of the founders behind Fitbod, Locket and Cal AI how to grow, price and ship. Your card shows up right after the answer.</p>
            <HeroRate />
            <div className="mt-8 max-w-sm"><RateButton /><CheckoutNote className="mt-3" /></div>
          </div>
          <HeroChat />
        </section>

        <section id="rate" aria-labelledby="rate-heading" className="scroll-mt-6 border-y border-line bg-bg-2">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.75fr_1.25fr] lg:items-end lg:gap-16">
            <div>
              <h2 id="rate-heading" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">The rate only goes up.</h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted">Each new sponsor’s first payment raises the rate for the next one by US${SPONSOR_PRICE_STEP}. No cap. Whatever you pay when you book stays your rate for as long as you stay subscribed.</p>
              <p className="mt-5 max-w-md text-xs leading-relaxed text-dim">Renewals, failed payments and enquiries don’t raise it. An enquiry doesn’t reserve a price; an opened checkout holds its quote for up to one hour.</p>
              <div className="mt-8 max-w-sm"><RateButton /></div>
            </div>
            <RateStaircase />
          </div>
        </section>

        <section id="ad-formats" aria-labelledby="placement-heading" className="mx-auto max-w-6xl scroll-mt-6 px-4 py-20 sm:px-6">
          <h2 id="placement-heading" className="max-w-2xl text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Two placements. One booking.</h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted">Your sponsorship includes cards on the Sauce website. Assistants using the direct Sauce MCP or the downloadable Sauce skill can also show a Sponsored footer when both the assistant and the user allow ads.</p>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">Our Claude Directory connector is ad-free. Anthropic requires written permission for ads and sponsored placements in its directory. <a href="https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy" className="text-[#ff9b6e] underline underline-offset-4 hover:text-text">Read the directory policy (section 4.C).</a></p>
          <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-8">
            <div id="placement-preview">
              <div className="rounded-[28px] border border-line bg-panel p-6 sm:p-10">
                <div className="mb-6 space-y-5" aria-hidden="true">
                  <div className="flex justify-end"><div className="h-9 w-3/5 rounded-2xl border border-line bg-bg-2" /></div>
                  {heroMentors.slice(0, 1).map(f => <div key={f.slug} className="flex gap-3"><Avatar src={f.avatar} name="" size={28} /><div className="flex-1 pt-2"><Lines widths={['90%', '70%', '35%']} /></div></div>)}
                </div>
                <SponsorCard preview />
              </div>
              <h3 className="mt-6 text-lg font-medium">On gimmethesauce.com</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">A card between completed chat rounds, outside the messages sent to the AI. Brand, headline, description, link and optional logo. Users can dismiss it.</p>
            </div>
            <div id="mcp-placement-preview">
              <AssistantWindow />
              <h3 className="mt-6 text-lg font-medium">Through the direct Sauce MCP or skill</h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">A text footer after the complete answer, team replies included. The link uses your destination URL and typography follows the host assistant.</p>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-dim">Hosts are guided to show at most one footer per conversation and may omit it. Delivery to a host is not a confirmed impression or click; display and reach are not guaranteed.</p>
            </div>
          </div>

          <div className="mt-20 grid gap-10 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16">
            <div className="rounded-[28px] border border-line bg-panel p-6 sm:p-12"><CardAnatomy /></div>
            <div>
              <h3 className="text-3xl font-semibold tracking-[-0.02em]">What you send us</h3>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">One set of plain-text copy covers both placements. No HTML or Markdown. We add the Sponsored label, the link text and the no-endorsement note, and review everything before it goes live.</p>
              <ol className="mt-8 divide-y divide-line border-y border-line">
                {fields.map(([field, guidance, where], i) => <li key={field} className="flex gap-4 py-4">
                  <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sauce text-[11px] font-semibold text-black">{i + 1}</span>
                  <div className="min-w-0 flex-1"><p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm font-medium"><span>{field}</span><span className="text-xs font-normal text-dim">{where}</span></p><p className="mt-1 text-sm leading-relaxed text-muted">{guidance}</p></div>
                </li>)}
              </ol>
            </div>
          </div>
        </section>

        <section aria-labelledby="audience-heading" className="border-y border-line bg-bg-2">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-16">
            <div>
              <h2 id="audience-heading" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Who’s on the other side of the card.</h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted">People building, launching and monetizing mobile apps and SaaS. They ask about acquisition, activation, pricing, retention and marketing, and upload product screenshots and videos for feedback. Mobile builders can also get help with paywalls, ASO and App Review.</p>
              <p className="mt-8 text-sm font-medium">Good fits for sponsors</p>
              <ul className="mt-3 flex flex-wrap gap-2 text-sm">{['Developer tools', 'Analytics', 'Design', 'Subscription infrastructure', 'Creator services'].map(t => <li key={t} className="rounded-full border border-line bg-panel px-3 py-1.5 text-muted">{t}</li>)}</ul>
            </div>
            <figure>
              <ul className="grid grid-cols-8 gap-1.5 sm:gap-3" aria-label={`${PERSONA_ROSTER.length} AI mentors`}>
                {wall.map(f => <li key={f.slug}><Image src={f.avatar} alt={f.name} width={112} height={112} className="aspect-square w-full rounded-full border border-line object-cover" /></li>)}
              </ul>
              <figcaption className="mt-5 max-w-md text-xs leading-relaxed text-dim">{PERSONA_ROSTER.length} AI mentors modeled on app and SaaS founders and specialists, free to use on the web, through MCP and as a skill. They are AI personas: the people behind them don’t endorse sponsors.</figcaption>
            </figure>
          </div>
        </section>

        <section aria-labelledby="booking-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 id="booking-heading" className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Live in three steps.</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">{steps.map(([title, description], index) => <li key={title} className="rounded-3xl border border-line bg-panel p-6">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-line-strong font-serif text-xl">{index + 1}</span>
            <h3 className="mt-8 text-lg font-medium">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
          </li>)}</ol>
        </section>

        <section aria-labelledby="questions-heading" className="mx-auto grid max-w-6xl gap-8 border-t border-line px-4 py-20 sm:px-6 lg:grid-cols-[0.65fr_1.35fr] lg:gap-16">
          <h2 id="questions-heading" className="text-4xl font-semibold tracking-[-0.03em]">The details.</h2>
          <div className="divide-y divide-line border-y border-line">
            {faqs.map(([question, answer]) => <details key={question} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-medium"><span>{question}</span><span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-sauce transition group-open:rotate-45">+</span></summary><p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{answer}</p></details>)}
          </div>
        </section>

        <section aria-labelledby="final-heading" className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="sauce-bg grid gap-10 rounded-[32px] p-6 text-black sm:p-12 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <FinalRate />
            <div className="rounded-3xl bg-bg p-6 sm:p-8">
              <RateButton />
              <CheckoutNote className="mt-3" />
              <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2"><a href={`mailto:${SPONSOR_EMAIL}`} className="text-xs text-[#ffc2a3] underline underline-offset-4 hover:text-text">Questions? Email Dave</a><BillingPortalLink /></p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 border-t border-line px-4 py-6 text-xs text-dim sm:px-6"><Link href="/" className="hover:text-text">Back to GimmeTheSauce</Link><span>Independent AI personas. Independent advice.</span></footer>
    </div>
  </SponsorQuoteProvider>;
}

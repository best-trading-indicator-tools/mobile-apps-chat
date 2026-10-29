import type { Metadata } from 'next';
import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { SponsorCard } from '@/components/SponsorCard';
import { SPONSOR_EMAIL, SPONSOR_PRICE, SPONSOR_PRICE_STEP, SPONSOR_REQUEST_URL, sponsorMonthlyPrice } from '@/lib/sponsorship';

export const metadata: Metadata = {
  title: 'Advertise to app builders',
  description: 'Sponsor GimmeTheSauce from US$399/month. The rate for new advertisers rises by US$200 after every new paying sponsor. Keep your rate while continuously subscribed.',
  alternates: { canonical: '/advertise' },
  openGraph: {
    siteName: 'GimmeTheSauce',
    type: 'website',
    title: 'Advertise on GimmeTheSauce',
    description: 'Founding sponsorship starts at US$399/month. The rate rises by US$200 per new paying advertiser; existing sponsors keep their rate while subscribed.',
    url: '/advertise',
    images: [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: 'GimmeTheSauce — AI mentors for app builders' }],
  },
};

const steps = [
  ['Tell us what you make.', 'Send your brand, website and preferred start date. We’ll confirm whether your product and our available placements are a fit.'],
  ['Agree on the details.', 'We review your logo, headline, short description and destination link together, then confirm the campaign dates.'],
  ['Pay through Stripe.', 'Once live checkout is ready and your campaign is approved, we send your monthly subscription link. Payment alone does not publish an ad.'],
];

export default function AdvertisePage() {
  return <div className="min-h-dvh bg-[#0b0b0e] text-[#f4ede1]">
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-6 sm:px-8">
      <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo /></Link>
      <Link href="/start" className="text-xs text-[#b4aaa0] hover:text-white sm:text-sm">Explore the product ↗</Link>
    </header>
    <main className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
      <section aria-labelledby="advertise-heading" className="grid gap-10 border-b border-[#33302c] pb-14 pt-10 sm:pt-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#ff9468]">For brands building for builders</p>
          <h1 id="advertise-heading" className="mt-6 text-[43px] font-medium leading-[1.04] tracking-[-0.035em] sm:text-[64px]">Be part of their<br /><span className="font-serif text-[1.15em] font-normal italic text-[#ff7644]">next move.</span></h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-[#bdb3aa] sm:text-lg">Your product, in the workspace where app builders think through growth, monetization and what to build next.</p>
          <a href={SPONSOR_REQUEST_URL} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#f4ede1] px-5 py-3 text-sm font-semibold text-[#17110d] lg:hidden">Request a slot · from US${SPONSOR_PRICE}/mo <span className="ml-2" aria-hidden="true">↗</span></a>
          <p className="mt-5 hidden max-w-lg text-sm leading-relaxed text-[#8e857e] lg:block">A clearly labeled placement between chat rounds. A direct link to your product. Advice stays independent.</p>
        </div>
        <div className="self-start rounded-3xl border border-[#4a382a] bg-[#191511] p-6 sm:p-8">
          <p className="flex items-center gap-2 text-xs text-[#d7b99b]"><span className="h-1.5 w-1.5 rounded-full bg-[#ff7644]" aria-hidden="true" />Founding sponsor applications open</p>
          <h2 className="mt-5 text-xl font-medium">The founding sponsor spot</h2>
          <p className="mt-4 text-xs text-[#b5a697]">Starting monthly rate</p>
          <p className="mt-2 flex items-baseline gap-2"><span className="text-sm text-[#b5a697]">US$</span><span className="text-6xl font-medium tracking-tight">{SPONSOR_PRICE}</span><span className="text-sm text-[#b5a697]">/ month</span></p>
          <a href={SPONSOR_REQUEST_URL} className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-[#f4ede1] px-5 py-3 text-sm font-semibold text-[#17110d] transition hover:bg-white">Request a slot <span className="ml-3" aria-hidden="true">↗</span></a>
          <p className="mt-3 text-center text-xs text-[#a99a8b]">Opens an email draft. No payment required.</p>
          <div className="mt-5 border-y border-[#403329] py-4">
            <p className="text-sm font-medium text-[#ffab84]">Earlier sponsors keep the better rate.</p>
            <p className="mt-2 text-xs leading-relaxed text-[#c5b4a3]">Every new advertiser’s first successful payment raises the rate for new sponsors by US${SPONSOR_PRICE_STEP}/month. No cap.</p>
            <p className="mt-3 font-mono text-sm text-[#f4ede1]" aria-label="Monthly pricing progression">${sponsorMonthlyPrice(0)} → ${sponsorMonthlyPrice(1)} → ${sponsorMonthlyPrice(2)} → …</p>
            <p className="mt-2 text-xs leading-relaxed text-[#a99a8b]">Keep your monthly rate while continuously subscribed. Enquiries don’t reserve a price.</p>
          </div>
          <ul className="mt-6 space-y-3 text-sm text-[#d3c5b7]">
            <li>↗ Your logo, headline, short copy and link</li>
            <li>↗ A labeled placement after completed replies</li>
            <li>↗ Shared rotation with frequency limits</li>
          </ul>
          <p className="mt-5 border-t border-[#403329] pt-4 text-xs leading-relaxed text-[#a99a8b]">Paid placements aren’t live yet. We’ll confirm availability, creative and your start date before you’re billed. No guaranteed impressions or clicks.</p>
        </div>
      </section>

      <section aria-labelledby="placement-heading" className="grid items-center gap-9 border-b border-[#33302c] py-14 lg:grid-cols-2 lg:gap-16">
        <div><p className="text-[11px] uppercase tracking-[0.18em] text-[#8e857e]">The placement</p><h2 id="placement-heading" className="mt-3 text-3xl font-medium tracking-tight">Visible. Relevant.<br />Never in the mentor’s mouth.</h2><p className="mt-5 max-w-md text-sm leading-relaxed text-[#bdb3aa]">Your message sits in its own card, separate from AI replies. Paid placements will be labeled <span className="text-[#f4ede1]">Sponsored</span>. They don’t change the answers or imply an endorsement from a featured founder.</p></div>
        <div id="placement-preview" className="rounded-3xl border border-[#302d29] bg-[#111113] p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-3" aria-hidden="true"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#28282e] text-xs text-[#b9b0a8]">AI</span><div className="space-y-2"><div className="h-1.5 w-40 rounded bg-[#37373d]" /><div className="h-1.5 w-28 rounded bg-[#29292e]" /></div></div>
          <SponsorCard preview />
          <p className="mt-4 text-xs leading-relaxed text-[#8e857e]">Format preview. Your approved brand and copy replace this example.</p>
        </div>
      </section>

      <section aria-labelledby="booking-heading" className="py-14">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#8e857e]">From hello to placement</p><h2 id="booking-heading" className="mt-3 text-3xl font-medium tracking-tight">A clear path to your spot.</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">{steps.map(([title, description], index) => <li key={title} className="border-t border-[#40352d] pt-5"><p className="font-mono text-xs text-[#ff9468]">0{index + 1}</p><h3 className="mt-4 text-lg font-medium">{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#a99e94]">{description}</p></li>)}</ol>
      </section>

      <section aria-labelledby="questions-heading" className="grid gap-8 border-t border-[#33302c] py-12 lg:grid-cols-[0.65fr_1.35fr] lg:gap-16">
        <h2 id="questions-heading" className="text-3xl font-medium tracking-tight">The useful details.</h2>
        <div className="divide-y divide-[#33302c]">
          {[
            ['Who is this for?', 'Tools, services and products that help people build, launch, monetize or grow apps. Think developer tools, analytics, design, subscription infrastructure and creator services. Every creative is reviewed for relevance.'],
            ['How often do placements appear?', 'The first invitation can appear after six completed chat rounds. Three mentors answering one question count as one round. Further placements need at least ten more rounds and twenty minutes, with a maximum of two in a rolling 24 hours per browser. The same brand appears at most once in that window. Users can dismiss the card.'],
            ['Is the spot exclusive?', 'No. This is a shared, frequency-limited placement. We’ll confirm availability, rotation and campaign dates with you before checkout. The monthly plan does not guarantee a number of views or clicks.'],
            ['How does the rising price work?', 'The first advertiser starts at US$399/month. After each new advertiser’s first successful payment, the rate for new advertisers goes up by US$200, with no cap: US$599, US$799, US$999, and so on. Renewals, failed payments, free trials and enquiries do not raise the price. Your rate stays the same while continuously subscribed. If you cancel and later return, the then-current rate applies. We confirm your quote before checkout.'],
            ['How do billing and cancellation work?', 'Monthly billing through Stripe starts after campaign approval. Cancel future renewals; the current paid period continues. Live billing isn’t open yet, so requesting a slot does not charge you or start a subscription.'],
            ['Do advertisers see conversations or influence answers?', 'No. The placement is outside the chat messages sent to the AI. We don’t share private chats or API keys with advertisers. Payment does not buy mentor recommendations, rankings or founder endorsements.'],
          ].map(([question, answer]) => <details key={question} className="group py-5 first:pt-0"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-medium"><span>{question}</span><span aria-hidden="true" className="text-[#ff9468] group-open:rotate-45">+</span></summary><p className="mt-4 max-w-xl text-sm leading-relaxed text-[#a99e94]">{answer}</p></details>)}
        </div>
      </section>
      <section className="flex flex-col justify-between gap-6 rounded-3xl border border-[#3e3127] bg-[#191511] p-6 sm:flex-row sm:items-center sm:p-8">
        <div><h2 className="text-2xl font-medium tracking-tight">Make something they should know about?</h2><p className="mt-2 text-sm text-[#b7a697]">Tell Dave about it. We’ll work out the fit and timing.</p></div>
        <a href={SPONSOR_REQUEST_URL} className="shrink-0 text-sm text-[#ffab84] underline decoration-[#74513b] underline-offset-4 hover:decoration-current">{SPONSOR_EMAIL} ↗</a>
      </section>
    </main>
    <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 border-t border-[#33302c] px-5 py-6 text-xs text-[#8e857e] sm:px-8"><Link href="/" className="hover:text-white">← Back to GimmeTheSauce</Link><span>Independent AI personas. Independent advice.</span></footer>
  </div>;
}

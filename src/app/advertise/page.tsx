import type { Metadata } from 'next';
import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { SponsorCard } from '@/components/SponsorCard';
import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import { SponsorPayButton } from '@/components/SponsorPayButton';
import { SponsorOffer } from '@/components/SponsorOffer';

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
  ['Book through Stripe.', 'Choose “Request a slot” to open secure checkout at the current monthly rate. Add your website and payment details there.'],
  ['Send your ad details.', 'After payment, send your brand name, short description and destination link for both formats, plus a website headline and optional logo. The confirmation page includes a ready-to-fill email.'],
  ['Join the rotation.', 'We review your creative for relevance before publication. Your approved placement joins the shared rotation while your paid subscription is active.'],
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
          <SponsorPayButton className="mt-6 lg:hidden" />
          <p className="mt-5 hidden max-w-lg text-sm leading-relaxed text-[#8e857e] lg:block">Website cards and optional text footers in connected assistants. Clearly labeled, with a direct link to your product. Advice stays independent.</p>
        </div>
        <SponsorOffer />
      </section>

      <section id="ad-formats" aria-labelledby="placement-heading" className="scroll-mt-8 border-b border-[#33302c] py-14">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#8e857e]">Two formats. One campaign.</p>
        <h2 id="placement-heading" className="mt-3 text-3xl font-medium tracking-tight">Your message, clearly sponsored.</h2>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#bdb3aa]">The same approved campaign can appear on the website and through MCP or the Sauce skill. Both formats stay separate from mentor advice and carry a <span className="text-[#f4ede1]">Sponsored</span> label.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div id="placement-preview" className="rounded-3xl border border-[#302d29] bg-[#111113] p-5 sm:p-7">
            <h3 className="text-base font-medium">On the Sauce website</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#a99e94]">A card between completed chat rounds.</p>
            <div className="my-6 space-y-2" aria-hidden="true"><div className="h-1.5 w-3/4 rounded bg-[#37373d]" /><div className="h-1.5 w-1/2 rounded bg-[#29292e]" /></div>
            <SponsorCard preview />
            <p className="mt-4 text-xs leading-relaxed text-[#8e857e]">Example layout. Brand, headline, description, link and optional logo.</p>
          </div>
          <div id="mcp-placement-preview" className="rounded-3xl border border-[#302d29] bg-[#111113] p-5 sm:p-7">
            <h3 className="text-base font-medium">In a connected assistant · MCP &amp; skill</h3>
            <p className="mt-2 text-xs leading-relaxed text-[#a99e94]">A text footer after the complete answer, including team replies.</p>
            <div className="my-6 space-y-2" aria-hidden="true"><div className="h-1.5 w-3/4 rounded bg-[#37373d]" /><div className="h-1.5 w-1/2 rounded bg-[#29292e]" /></div>
            <div className="border-t border-[#33302c] pt-5 text-sm leading-relaxed" aria-label="Example MCP sponsored footer">
              <p className="font-semibold">Sponsored · Your brand</p>
              <p className="mt-3 text-[#c0b4aa]">Your short description of what your product does for app builders. <span className="text-[#ff9b6e] underline underline-offset-4">Learn more →</span></p>
              <p className="mt-3 text-xs italic text-[#9e9186]">No founder endorsement.</p>
            </div>
            <p className="mt-5 text-xs leading-relaxed text-[#8e857e]">Format example, not a live ad. The link uses your destination URL. Typography follows the host assistant.</p>
            <p className="mt-4 border-t border-[#302d29] pt-4 text-xs leading-relaxed text-[#a99e94]">Hosts are guided to show at most one footer per conversation and may omit it. Delivery to a host is not a confirmed impression or click; display and reach are not guaranteed.</p>
          </div>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div><h3 className="text-xl font-medium">What to send us</h3><p className="mt-3 text-sm leading-relaxed text-[#a99e94]">One set of creative covers both formats. Write a short, self-contained description that works without a headline or image.</p><p className="mt-3 text-xs leading-relaxed text-[#8e857e]">We add “Sponsored”, “Learn more →” and “No founder endorsement.” automatically. Send plain text; no HTML or Markdown needed. All creative is reviewed before publication.</p></div>
          <dl className="divide-y divide-[#33302c] text-sm">
            {[
              ['Brand name', 'Up to 70 characters · website + MCP'],
              ['Short description', 'Up to 220 characters · website + MCP'],
              ['Destination link', 'Public HTTPS URL, up to 450 characters · website + MCP'],
              ['Headline', 'Up to 100 characters · website only'],
              ['Logo (optional)', 'Attach an image or send a public HTTPS image link · website only'],
            ].map(([field, guidance]) => <div key={field} className="py-3 first:pt-0"><dt className="font-medium">{field}</dt><dd className="mt-1 text-xs leading-relaxed text-[#a99e94]">{guidance}</dd></div>)}
          </dl>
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
            ['How often do website placements appear?', 'The first invitation can appear after six completed chat rounds. Three mentors answering one question count as one round. Further placements need at least ten more rounds and twenty minutes, with a maximum of two in a rolling 24 hours per browser. The same brand appears at most once in that window. Users can dismiss the card.'],
            ['Is the spot exclusive?', 'No. This is a shared, frequency-limited placement. The monthly plan does not guarantee a number of views or clicks.'],
            ['Can placements appear through MCP or the skill?', 'Approved active campaigns can also be offered as a small Sponsored text footer, separate from the mentor answer. Host assistants are guided to show at most one per conversation, including team answers, and may omit it. We count a returned ad as delivered to the host, not a confirmed impression or click. Display and reach are not guaranteed.'],
            ['How does the rising price work?', 'The first advertiser starts at US$399/month. After each new advertiser’s first successful payment, the rate for new advertisers goes up by US$200, with no cap: US$599, US$799, US$999, and so on. Renewals, failed payments, free trials and enquiries do not raise the price. Your rate stays the same while continuously subscribed. If you cancel and later return, the then-current rate applies. The current rate is checked again when checkout opens. Opened checkouts hold that quote for up to one hour; concurrent checkouts opened earlier can retain an earlier quote.'],
            ['How do billing and cancellation work?', '“Request a slot” opens Stripe checkout directly. Billing starts when you complete payment. Send your ad details afterwards; creative is reviewed before publication. Opening checkout does not charge you. Cancel future renewals in the billing portal; the current paid period continues.'],
            ['Do advertisers see conversations or influence answers?', 'No private chats or API keys are shared with advertisers. Website cards stay outside the chat messages sent to the AI. Through MCP and the skill, the host receives sponsor copy separately as display content and is instructed to keep it out of mentor advice. Payment does not buy recommendations, rankings or founder endorsements.'],
          ].map(([question, answer]) => <details key={question} className="group py-5 first:pt-0"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-sm font-medium"><span>{question}</span><span aria-hidden="true" className="text-[#ff9468] group-open:rotate-45">+</span></summary><p className="mt-4 max-w-xl text-sm leading-relaxed text-[#a99e94]">{answer}</p></details>)}
        </div>
      </section>
      <section className="flex flex-col justify-between gap-6 rounded-3xl border border-[#3e3127] bg-[#191511] p-6 sm:flex-row sm:items-center sm:p-8">
        <div><h2 className="text-2xl font-medium tracking-tight">Make something they should know about?</h2><p className="mt-2 text-sm text-[#b7a697]">Book your monthly placement through Stripe. Questions? Email Dave.</p></div>
        <div className="shrink-0"><SponsorPayButton /><a href={`mailto:${SPONSOR_EMAIL}`} className="mt-3 block text-center text-xs text-[#ffab84] underline">Questions? Contact Dave</a></div>
      </section>
    </main>
    <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 border-t border-[#33302c] px-5 py-6 text-xs text-[#8e857e] sm:px-8"><Link href="/" className="hover:text-white">← Back to GimmeTheSauce</Link><span>Independent AI personas. Independent advice.</span></footer>
  </div>;
}

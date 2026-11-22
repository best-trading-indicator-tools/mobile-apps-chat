import type { Metadata } from 'next';
import Link from 'next/link';
import { Avatar } from '@/components/Avatar';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { connection } from 'next/server';
import { displayIssueDate, sentIssues } from '@/lib/newsletter-issues';

// The link David shares for the newsletter: one form, and a real issue to show what lands.
// The sample is issue #1 (docs/newsletter-issue-template.html), shortened.

const title = 'The Sauce: founder moves, twice a week';
const description = 'Free newsletter. Each Tuesday and Friday, 3 real moves from founders who print: their numbers, how they did it, and one thing to try this week.';

export const metadata: Metadata = {
  title, description, alternates: { canonical: '/newsletter' },
  openGraph: { type: 'website', siteName: 'GimmeTheSauce', title, description, url: '/newsletter' },
  twitter: { card: 'summary_large_image', title, description },
};

const MOVES = [
  { slug: 'marc-louvion', name: 'Marc Lou', title: 'Ship the simplest paid version of what users already ask for' },
  { slug: 'pieter-levels', name: 'Pieter Levels', title: '20,000 paying customers on about $300 a month' },
  { slug: 'jason-fried', name: 'Jason Fried', title: 'Most decisions take five minutes' },
];

const PROMISES = [
  ['3 moves', 'from a different set of founders each issue'],
  ['Real numbers', 'from their own posts and podcasts'],
  ['1 thing to try', 'that week, in under an hour'],
];

// Past issues appear at their send time, so read the clock per request.
export const instant = false;

export default async function Newsletter() {
  await connection();
  const issues = sentIssues();
  const [first, ...rest] = MOVES;
  return <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
    <div className="grid items-start gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
      <div className="min-w-0 lg:pt-6">
        <p className="text-sm font-semibold text-sauce"><Link href="/" className="hover:underline">GimmeTheSauce</Link> / Newsletter</p>
        <h1 className="mt-4 text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl">Steal the moves of founders who <span className="font-serif font-normal italic">print.</span></h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">A free 2-minute email. Each issue, 3 moves from founders making real money with apps and SaaS: what they did, the numbers behind it, and what to try this week.</p>
        <div className="mt-7"><NewsletterSignup placement="newsletter_page" compact /></div>
        <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
          {PROMISES.map(([term, detail]) => <div key={term}>
            <dt className="text-sm font-semibold text-text">{term}</dt>
            <dd className="mt-1 text-sm leading-5 text-muted">{detail}</dd>
          </div>)}
        </dl>
      </div>

      <figure aria-label="Sample issue" className="relative min-w-0">
        <figcaption className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-dim">Sample issue, shortened</figcaption>
        <div className="overflow-hidden rounded-2xl border border-line-strong bg-[#fbfaf8] text-[#111111] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]">
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#d9480f]">The Sauce · Issue #1</p>
            <p className="mt-4 text-[0.95rem] leading-6 text-[#3f3f46]">Marc Lou sorted 10,646 startups by last month&apos;s revenue: 5,845 made $0. This issue is about getting out of that bucket.</p>

            <div className="mt-6 flex items-center gap-3">
              <Avatar src={`/avatars/${first.slug}.jpg`} name={first.name} size={40} />
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717a]">Move 1 · {first.name}</p>
            </div>
            <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tight">{first.title}</h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-[0.95rem] leading-6 text-[#3f3f46]">
              <li><strong className="text-[#111111]">Launch tiny.</strong> On day one it was just a revenue leaderboard.</li>
              <li><strong className="text-[#111111]">Charge early.</strong> Sponsor slots, with prices raised as demand grew.</li>
              <li><strong className="text-[#111111]">Listen for the request.</strong> A user asked to sell; a month later, sales shipped.</li>
            </ol>
            <div className="mt-4 rounded-xl bg-[#fff1ea] px-4 py-3 text-[0.95rem] leading-6">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#d9480f]">Try this week</p>
              <p className="mt-1 text-[#3f3f46]">List the last 5 things users asked for. Ship the one they would pay for as a price and a contact button.</p>
            </div>
            <p className="mt-4 inline-block rounded-[10px] bg-[#d9480f] px-4 py-2.5 text-sm font-semibold text-white">Ask Marc Lou&apos;s AI mentor what to charge for →</p>
          </div>
          <ul className="border-t border-[#e7e5e4]">
            {rest.map((move, index) => <li key={move.slug} className="flex items-center gap-3 border-b border-[#e7e5e4] px-6 py-4 last:border-b-0 sm:px-8">
              <Avatar src={`/avatars/${move.slug}.jpg`} name={move.name} size={32} />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#71717a]">Move {index + 2} · {move.name}</p>
                <p className="text-[0.95rem] font-semibold leading-snug">{move.title}</p>
              </div>
            </li>)}
          </ul>
        </div>
      </figure>
    </div>
    {issues.length > 0 && <section aria-labelledby="past-issues" className="mt-20 border-t border-line pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="past-issues" className="text-2xl font-semibold tracking-tight">Past issues</h2>
        <p className="text-sm text-muted">Read any issue on the web</p>
      </div>
      <ol className="mt-5 divide-y divide-line border-y border-line">{issues.map(issue => <li key={issue.number}>
        <Link href={'/newsletter/' + issue.number} className="group grid gap-x-6 gap-y-2 py-5 sm:grid-cols-[9rem_1fr_auto] sm:items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce">
          <span className="text-sm text-muted">#{issue.number} · <time dateTime={issue.sentAt!}>{displayIssueDate(issue.sentAt!)}</time></span>
          <span className="min-w-0">
            <span className="block text-lg font-semibold leading-snug tracking-tight group-hover:text-sauce">{issue.subject}</span>
            <span className="mt-1 block text-[0.95rem] leading-6 text-muted">{issue.summary}</span>
          </span>
          <span className="flex -space-x-2">{issue.mentors.slice(0, 3).map(slug => <Avatar key={slug} src={`/avatars/${slug}.jpg`} name={slug} size={28} className="ring-2 ring-bg" />)}</span>
        </Link>
      </li>)}</ol>
    </section>}
    <p className="mt-12 max-w-2xl text-sm leading-6 text-dim">Numbers are the founders&apos; own, from their public posts and podcasts. Each move links to an AI mentor built from that founder&apos;s public material, not the founder.</p>
  </main>;
}

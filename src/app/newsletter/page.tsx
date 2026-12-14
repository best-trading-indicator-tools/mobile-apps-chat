import type { Metadata } from 'next';
import Link from '@/components/Link';
import { Avatar } from '@/components/Avatar';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { connection } from 'next/server';
import { NewsletterIssueBody } from '@/components/NewsletterIssueBody';
import { displayIssueDate, issueHtml, sentIssues, showcaseIssue } from '@/lib/newsletter-issues';

// The link David shares for the newsletter: the form, and one real issue in full (David,
// 22 November 2026: a shortened sample gave too little context to want more).

const title = 'The Sauce: founder moves, twice a week';
const description = 'Free newsletter. Each Tuesday and Friday, 3 real moves from founders who print: their numbers, how they did it, and one thing to try this week.';

export const metadata: Metadata = {
  title, description, alternates: { canonical: '/newsletter' },
  openGraph: { type: 'website', siteName: 'GimmeTheSauce', title, description, url: '/newsletter' },
  twitter: { card: 'summary_large_image', title, description },
};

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
  const showcase = showcaseIssue();
  return <main className="mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-8 sm:pt-16">
    <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
      <div className="min-w-0 lg:sticky lg:top-24 lg:pt-6">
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

      <section aria-labelledby="full-issue" className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">{showcase.sentAt ? 'Latest issue, in full' : 'Issue #1, in full'}</p>
        <h2 id="full-issue" className="mt-2 text-2xl font-semibold leading-snug tracking-tight">{showcase.subject}</h2>
        <NewsletterIssueBody html={issueHtml(showcase)} className="mt-5 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)]" />
        <div className="mt-8 rounded-2xl border border-line-strong bg-panel p-6">
          <p className="text-lg font-semibold tracking-tight">Want the next one?</p>
          <p className="mt-1 text-muted">Same format, new founders, every Tuesday and Friday.</p>
          <div className="mt-4"><NewsletterSignup placement="newsletter_page" formId="newsletter_page_bottom" compact /></div>
        </div>
      </section>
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

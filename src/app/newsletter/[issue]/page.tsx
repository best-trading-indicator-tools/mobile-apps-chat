import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';
import { NewsletterSignup } from '@/components/NewsletterSignup';
import { displayIssueDate, issueHtml, sentIssue } from '@/lib/newsletter-issues';

// Web version of one sent issue. Issues not yet sent return 404.
const issueFor = cache(async (param: string) => {
  await connection();
  const issue = /^[1-9]\d{0,3}$/.test(param) ? sentIssue(Number(param)) : undefined;
  if (!issue) notFound();
  return issue;
});

export async function generateMetadata({ params }: PageProps<'/newsletter/[issue]'>): Promise<Metadata> {
  const issue = await issueFor((await params).issue);
  const title = `The Sauce #${issue.number}: ${issue.subject}`;
  return { title, description: issue.summary, alternates: { canonical: '/newsletter/' + issue.number },
    openGraph: { type: 'article', siteName: 'GimmeTheSauce', title, description: issue.summary, url: '/newsletter/' + issue.number, publishedTime: issue.sentAt! },
    twitter: { card: 'summary_large_image', title, description: issue.summary } };
}

export const instant = false;

// The email body keeps its own inline styles; these rules style the plain paragraphs,
// headings and lists that MailCheap's theme would otherwise style in the inbox.
const BODY = '[&_a]:text-[#d9480f] [&_a]:underline [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-[1.35rem] [&_h2]:font-semibold [&_h2]:leading-snug [&_h2]:tracking-tight [&_hr]:my-8 [&_hr]:border-[#e7e5e4] [&_img]:inline-block [&_li]:mb-2 [&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_strong]:text-[#111111] [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6';

export default async function NewsletterIssue({ params }: PageProps<'/newsletter/[issue]'>) {
  const issue = await issueFor((await params).issue);
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
    <p className="text-sm font-semibold text-sauce"><Link href="/" className="hover:underline">GimmeTheSauce</Link> / <Link href="/newsletter" className="hover:underline">Newsletter</Link></p>
    <p className="mt-6 text-sm text-muted">Issue #{issue.number} · <time dateTime={issue.sentAt!}>{displayIssueDate(issue.sentAt!)}</time></p>
    <h1 className="mt-2 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{issue.subject}</h1>
    <article className={`mt-8 overflow-hidden rounded-2xl border border-line-strong bg-[#fbfaf8] px-6 py-8 text-[1.02rem] leading-7 text-[#3f3f46] sm:px-10 sm:py-10 ${BODY}`}
      dangerouslySetInnerHTML={{ __html: issueHtml(issue) }} />
    <section aria-label="Get the next issue" className="mt-10 border-t border-line pt-8">
      <h2 className="text-2xl font-semibold tracking-tight">Get the next one in your inbox.</h2>
      <p className="mt-2 text-muted">3 moves from founders who print, every Tuesday and Friday.</p>
      <div className="mt-5"><NewsletterSignup placement="newsletter_page" compact /></div>
    </section>
  </main>;
}

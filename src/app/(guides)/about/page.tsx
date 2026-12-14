import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { PERSONA_ROSTER } from '@/lib/founders';
import { publicGrowthTools } from '@/lib/growth-tools-server';
import { publishedArticles } from '@/lib/blog';
import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import { QUESTIONS } from '@/lib/seo/questions';
import { BENCHMARKS } from '@/lib/seo/benchmarks';
import { breadcrumbs, faqPage, ORIGIN, organization, SITE_DEFINITION, SITE_SUMMARY, X_PROFILE } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, FaqList, SectionTitle } from '@/components/seo/PageParts';
import { MentorWall } from '@/components/seo/PageVisuals';
import { DemoVideo } from '@/components/DemoVideo';

const title = 'About GimmeTheSauce: AI Mentors for App and SaaS Makers';
const description = 'What GimmeTheSauce is, who builds it, how the mentors are made from public sources, how it is funded and how to reach us.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/about' }, openGraph: { title, description, url: '/about' } };

export const instant = false;

const PRINCIPLES = [
  ['Sources first', 'Each mentor is built from a founder’s or specialist’s public interviews, posts and reports. The sources are listed on the mentor’s page, with dates and limits.'],
  ['AI, clearly labeled', 'Mentors are AI personas, not the real people. The founders don’t write, review or endorse the replies.'],
  ['Evidence over hype', 'Self-reported revenue stays labeled as self-reported. When a source doesn’t cover your situation, the mentor says so.'],
  ['Free to use', 'No subscription and no card. It runs on your own ChatGPT, Claude or Grok plan, or your API key. Clearly labeled sponsors pay for the site.'],
];

export default async function About() {
  await connection();
  const articles = await publishedArticles();
  const facts: [string, string, string][] = [
    [String(PERSONA_ROSTER.length), 'AI mentors', '/directory'],
    [String(QUESTIONS.length), 'sourced answers', '/questions'],
    [String(BENCHMARKS.length), 'benchmark pages', '/benchmarks'],
    [String(publicGrowthTools().length), 'free calculators', '/tools'],
    [String(articles.length), 'field notes', '/blog'],
  ];
  // Real photos only (no illustrated personas), in the roster's recognition order.
  const faces = PERSONA_ROSTER.filter(m => /\.(jpe?g|png|webp)$/.test(m.avatar) && m.slug !== 'jake-mor').slice(0, 24);
  const faq = [
    { question: 'What is GimmeTheSauce?', answer: SITE_DEFINITION },
    { question: 'Who is behind GimmeTheSauce?', answer: 'GimmeTheSauce is built by David Attias, an app maker who publishes as @david_attisaas on X.' },
    { question: 'Are the mentors the real founders?', answer: 'No. They are AI personas grounded in each founder’s public material. The real people haven’t reviewed or endorsed the answers.' },
    { question: 'How does GimmeTheSauce make money?', answer: 'Through clearly labeled sponsorships. Users never pay Sauce; if you connect your own AI key, your provider bills you directly.' },
  ];
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[{ ...organization, email: SPONSOR_EMAIL, foundingDate: '2026', knowsAbout: ['App growth', 'Subscription apps', 'Paywalls', 'UGC marketing', 'Paid acquisition', 'SaaS'] },
      { '@type': 'AboutPage', '@id': ORIGIN + '/about', name: title, description, url: ORIGIN + '/about', about: { '@id': ORIGIN + '/#organization' } },
      { '@type': 'Person', '@id': ORIGIN + '/about#david-attias', name: 'David Attias', url: ORIGIN + '/about', sameAs: [X_PROFILE], worksFor: { '@id': ORIGIN + '/#organization' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }]), faqPage(faq)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'About' }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">About</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">The founders who did it, <span className="font-serif font-normal italic sauce-text">on call.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{SITE_SUMMARY} Describe a decision you’re stuck on and get perspectives from people whose public work matches it.</p>
    </header>

    <MentorWall mentors={faces} total={PERSONA_ROSTER.length} />

    <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-5">{facts.map(([n, label, href]) => <div key={label} className="bg-bg p-4">
      <dt className="sr-only">{label}</dt>
      <dd><Link href={href} className="group block"><span className="block text-3xl font-semibold tabular-nums group-hover:text-sauce">{n}</span><span className="mt-1 block text-sm text-muted">{label}</span></Link></dd>
    </div>)}</dl>

    <SectionTitle>How it works</SectionTitle>
    <div className="mt-5"><DemoVideo describedBy={null} /></div>
    <dl className="mt-5 divide-y divide-line border-y border-line">{PRINCIPLES.map(([k, v]) => <div key={k} className="grid gap-1 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6"><dt className="font-medium">{k}</dt><dd className="leading-7 text-muted">{v}</dd></div>)}</dl>
    <p className="mt-4 text-sm"><Link href="/methodology" className="text-sauce underline underline-offset-4">Methodology: how sources are checked ↗</Link> · <Link href="/security" className="text-sauce underline underline-offset-4">Security & privacy ↗</Link></p>

    <SectionTitle>Who builds it</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">GimmeTheSauce is built by David Attias, an app maker who shares the work in public on <a href={X_PROFILE} target="_blank" rel="noopener" className="text-sauce underline underline-offset-4">X (@david_attisaas)</a>. New mentors, tools and features are listed in the <Link href="/changelog" className="text-sauce underline underline-offset-4">changelog</Link>.</p>

    <SectionTitle>Contact</SectionTitle>
    <ul className="mt-4 space-y-2 leading-7 text-[#d8d7d5]">
      <li>Email: <a href={`mailto:${SPONSOR_EMAIL}`} className="text-sauce underline underline-offset-4">{SPONSOR_EMAIL}</a></li>
      <li>Press: <Link href="/press" className="text-sauce underline underline-offset-4">press kit</Link> · Sponsors: <Link href="/advertise" className="text-sauce underline underline-offset-4">advertise</Link></li>
      <li>Security reports: <Link href="/security#report" className="text-sauce underline underline-offset-4">how to report</Link></li>
    </ul>

    <SectionTitle>FAQ</SectionTitle>
    <FaqList items={faq} />
  </main>;
}

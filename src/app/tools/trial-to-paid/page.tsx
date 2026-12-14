import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { TrialCalculator } from '@/components/decision-tools/GrowthCalculators';
import { PERSONA_ROSTER } from '@/lib/founders';
import { publishedArticles } from '@/lib/blog';
import { isReleasedBlogLink } from '@/lib/blog-navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/decision-tools/decision-tools.css';

const title = "Free Trial to Paid Calculator: Forecast Subscribers & MRR";
const description = "Turn monthly trial starts, trial conversion and churn into paying subscribers and MRR. Find the trials a month you need for a target MRR.";
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/trial-to-paid' }, openGraph: { title, description, url: '/tools/trial-to-paid', images: [{ url: '/tool-art/trial-to-paid.png', width: 1200, height: 750, alt: "Trial starts flowing into paying subscribers and a monthly recurring revenue line that levels off." }] } };
export const instant = false;

const READING: [string, string][] = [["/glossary/trial-to-paid-conversion", "How to measure trial-to-paid conversion"], ["/blog/free-trials-no-paid-subscribers", "Trials but no paying subscribers?"], ["/tools/views-to-mrr", "Start from content views instead"]];

export default async function Page() {
  await connection();
  if (!isReleasedToolPath('/tools/trial-to-paid')) notFound();
  const published = await publishedArticles();
  const reading = READING.filter(([href]) => !href.startsWith('/blog/') || isReleasedBlogLink(href, published)).filter(([href]) => !href.startsWith('/tools/') || isReleasedToolPath(href));
  return <main className="decision">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: title, description, url: ORIGIN + '/tools/trial-to-paid', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: "Trial \u2192 Paid Forecast", path: '/tools/trial-to-paid' }]),
    ]} />
    <p className="decision-kicker">Trial economics · free calculator</p><h1>Trial → Paid Forecast</h1><p className="decision-intro">How many trials does your MRR goal need?</p><p className="decision-note">Hypothetical USD inputs. Your scenario stays in this browser until you send a mentor chat.</p>
    <TrialCalculator roster={PERSONA_ROSTER.map(p => p.slug)} />
    <section className="decision-method"><div><p className="decision-kicker">A worked example</p><h2>Read the number before acting on it.</h2><p>500 trials a month at 30% conversion add 150 paying subscribers a month. With 10% monthly churn, the subscriber base levels off where monthly losses equal new payers: 150 ÷ 0.10 = 1,500 payers, or $14,985 MRR at $9.99.</p><p>That ceiling is the main lesson: more trials raise it in proportion, but so does halving churn.</p></div><div><details open><summary>How it is calculated</summary><p>Each month, existing payers renew at (1 − churn), then the month’s converted trials join. MRR = payers × price. Proceeds subtract the store or payment fee. Steady state = new payers per month ÷ churn. The model keeps trial volume, conversion and price constant and ignores annual plans and refunds.</p></details></div></section>
    {reading.length > 0 && <section className="decision-reading"><h2>Go further</h2>{reading.map(([href, label]) => <p key={href}><Link href={href}>{label}</Link></p>)}</section>}
  </main>;
}

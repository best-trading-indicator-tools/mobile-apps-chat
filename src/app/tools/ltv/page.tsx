import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { LtvCalculator } from '@/components/decision-tools/GrowthCalculators';
import { PERSONA_ROSTER } from '@/lib/founders';
import { publishedArticles } from '@/lib/blog';
import { isReleasedBlogLink } from '@/lib/blog-navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/decision-tools/decision-tools.css';

const title = "LTV Calculator for Subscription Apps & SaaS (with LTV:CAC)";
const description = "Calculate customer lifetime value from price, churn, fees and variable costs. See LTV:CAC, payback month and a capped LTV for your horizon.";
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/ltv' }, openGraph: { title, description, url: '/tools/ltv', images: [{ url: '/tool-art/ltv.png', width: 1200, height: 750, alt: "A customer lifetime value curve rising toward its limit next to an acquisition cost line." }] } };
export const instant = false;

const READING: [string, string][] = [["/glossary/ltv", "What LTV means and its common mistake"], ["/glossary/cac", "How to calculate CAC"], ["/tools/ads-to-payback", "Model payback with real cash timing"]];

export default async function Page() {
  await connection();
  if (!isReleasedToolPath('/tools/ltv')) notFound();
  const published = await publishedArticles();
  const reading = READING.filter(([href]) => !href.startsWith('/blog/') || isReleasedBlogLink(href, published)).filter(([href]) => !href.startsWith('/tools/') || isReleasedToolPath(href));
  return <main className="decision">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: title, description, url: ORIGIN + '/tools/ltv', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: "LTV Calculator", path: '/tools/ltv' }]),
    ]} />
    <p className="decision-kicker">Unit economics · free calculator</p><h1>LTV Calculator</h1><p className="decision-intro">How much is one paying customer worth, and how much can you spend to get one?</p><p className="decision-note">Hypothetical USD inputs. Your scenario stays in this browser until you send a mentor chat.</p>
    <LtvCalculator roster={PERSONA_ROSTER.map(p => p.slug)} />
    <section className="decision-method"><div><p className="decision-kicker">A worked example</p><h2>Read the number before acting on it.</h2><p>A $10 monthly plan with 2% refunds, a 15% store fee and $0.50 of variable cost leaves about $7.83 of contribution each paying month. At 8% monthly churn, the average customer stays 12.5 months, so simple LTV is $7.83 ÷ 0.08 ≈ $97.88. With a $50 CAC that is an LTV:CAC of about 2×, and cumulative contribution passes $50 in month 9.</p><p>The simple formula assumes churn is the same every month. Real cohorts usually lose more people early, so use the capped horizon figure, or realized cohort LTV, when you have it.</p></div><div><details open><summary>How it is calculated</summary><p>Contribution per paying month = price × (1 − refunds) × (1 − fee) − variable cost. Everyone pays in month 1; at each renewal, the churn percentage stops paying. Simple LTV = contribution ÷ churn. Horizon LTV adds expected contribution month by month up to your horizon. Payback is the first month where cumulative contribution reaches CAC.</p></details></div></section>
    {reading.length > 0 && <section className="decision-reading"><h2>Go further</h2>{reading.map(([href, label]) => <p key={href}><Link href={href}>{label}</Link></p>)}</section>}
  </main>;
}

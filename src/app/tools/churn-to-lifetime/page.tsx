import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { ChurnCalculator } from '@/components/decision-tools/GrowthCalculators';
import { PERSONA_ROSTER } from '@/lib/founders';
import { publishedArticles } from '@/lib/blog';
import { isReleasedBlogLink } from '@/lib/blog-navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/decision-tools/decision-tools.css';

const title = "Churn Rate to Customer Lifetime Calculator";
const description = "Convert monthly churn into average customer lifetime, half-life, 12-month retention and revenue per subscriber.";
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/churn-to-lifetime' }, openGraph: { title, description, url: '/tools/churn-to-lifetime', images: [{ url: '/tool-art/churn-to-lifetime.png', width: 1200, height: 750, alt: "A retention curve falling month by month with the half-life point marked." }] } };
export const instant = false;

const READING: [string, string][] = [["/glossary/churn-rate", "How to measure churn"], ["/blog/scheduled-cancellations-vs-churn", "A cancellation request isn\u2019t churn yet"], ["/glossary/retention-curve", "Read a retention curve"]];

export default async function Page() {
  await connection();
  if (!isReleasedToolPath('/tools/churn-to-lifetime')) notFound();
  const published = await publishedArticles();
  const reading = READING.filter(([href]) => !href.startsWith('/blog/') || isReleasedBlogLink(href, published)).filter(([href]) => !href.startsWith('/tools/') || isReleasedToolPath(href));
  return <main className="decision">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: title, description, url: ORIGIN + '/tools/churn-to-lifetime', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: "Churn \u2192 Lifetime", path: '/tools/churn-to-lifetime' }]),
    ]} />
    <p className="decision-kicker">Retention · free calculator</p><h1>Churn → Lifetime</h1><p className="decision-intro">What does your monthly churn mean in months, and in dollars?</p><p className="decision-note">Hypothetical USD inputs. Your scenario stays in this browser until you send a mentor chat.</p>
    <ChurnCalculator roster={PERSONA_ROSTER.map(p => p.slug)} />
    <section className="decision-method"><div><p className="decision-kicker">A worked example</p><h2>Read the number before acting on it.</h2><p>At 8% monthly churn, the average subscriber stays 1 ÷ 0.08 = 12.5 months. Half of a starting group is gone after about 8.3 months, and about 37% are still paying after a year.</p><p>Cutting churn from 8% to 6% raises the average lifetime from 12.5 to about 16.7 months, a third more revenue from every customer you already won.</p></div><div><details open><summary>How it is calculated</summary><p>With constant monthly churn c, the share still paying after n months is (1 − c)ⁿ. Average lifetime = 1 ÷ c. Half-life = ln(0.5) ÷ ln(1 − c). Revenue per starting subscriber over n months = price × (1 − (1 − c)ⁿ) ÷ c, before fees. Real churn is usually higher in the first months, so treat this as a simple benchmark.</p></details></div></section>
    {reading.length > 0 && <section className="decision-reading"><h2>Go further</h2>{reading.map(([href, label]) => <p key={href}><Link href={href}>{label}</Link></p>)}</section>}
  </main>;
}

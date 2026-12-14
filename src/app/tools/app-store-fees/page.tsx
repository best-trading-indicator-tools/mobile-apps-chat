import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { StoreFeeCalculator } from '@/components/decision-tools/GrowthCalculators';
import { PERSONA_ROSTER } from '@/lib/founders';
import { publishedArticles } from '@/lib/blog';
import { isReleasedBlogLink } from '@/lib/blog-navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/decision-tools/decision-tools.css';

const title = "App Store & Google Play Fee Calculator: What You Keep";
const description = "Work out your proceeds after Apple or Google commission and VAT. Compare the 30% and 15% rates per sale and per month.";
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/app-store-fees' }, openGraph: { title, description, url: '/tools/app-store-fees', images: [{ url: '/tool-art/app-store-fees.png', width: 1200, height: 750, alt: "A $9.99 price split into tax, store commission and developer proceeds." }] } };
export const instant = false;

const READING: [string, string][] = [["/glossary/app-store-fees", "App store fees explained"], ["/glossary/small-business-program", "The App Store Small Business Program"], ["/tools/subscription-pricing", "Compare monthly and annual offers"]];

export default async function Page() {
  await connection();
  if (!isReleasedToolPath('/tools/app-store-fees')) notFound();
  const published = await publishedArticles();
  const reading = READING.filter(([href]) => !href.startsWith('/blog/') || isReleasedBlogLink(href, published)).filter(([href]) => !href.startsWith('/tools/') || isReleasedToolPath(href));
  return <main className="decision">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: title, description, url: ORIGIN + '/tools/app-store-fees', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: "App Store & Google Play Fees", path: '/tools/app-store-fees' }]),
    ]} />
    <p className="decision-kicker">Store economics · free calculator</p><h1>App Store & Google Play Fees</h1><p className="decision-intro">What actually reaches your bank account from each sale?</p><p className="decision-note">Hypothetical USD inputs. Your scenario stays in this browser until you send a mentor chat.</p>
    <StoreFeeCalculator roster={PERSONA_ROSTER.map(p => p.slug)} />
    <section className="decision-method"><div><p className="decision-kicker">A worked example</p><h2>Read the number before acting on it.</h2><p>A $9.99 subscription at the 15% rate leaves $8.49 per sale; at 30% it leaves $6.99. At 1,000 sales a month, the difference between the two rates is $1,498.50 a month.</p><p>Where prices include VAT, the tax comes out first. A €12 price with 20% VAT is €10 before tax; at 30% commission you keep €7.</p></div><div><details open><summary>How it is calculated</summary><p>Net price = customer price ÷ (1 + tax rate). Commission = net price × commission rate. Proceeds = net price − commission. This is a planning estimate: rates depend on the program you enrolled in, how long a subscriber has paid, the product type and the region. Check <a href="https://developer.apple.com/app-store/small-business-program/">Apple’s Small Business Program</a>, <a href="https://developer.apple.com/app-store/subscriptions/">Apple’s subscription terms</a> and <a href="https://support.google.com/googleplay/android-developer/answer/112622">Google Play’s service fees</a> for your case.</p></details></div></section>
    {reading.length > 0 && <section className="decision-reading"><h2>Go further</h2>{reading.map(([href, label]) => <p key={href}><Link href={href}>{label}</Link></p>)}</section>}
  </main>;
}

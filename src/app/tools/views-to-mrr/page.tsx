import { PERSONAS } from '@/data/personas.generated';
import { parseTrialBenchmarks, parseInstallBenchmarks } from '@/lib/revenue-benchmarks';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PERSONA_ROSTER } from '@/lib/founders';
import { RevenueSimulator } from '@/components/revenue-simulator/RevenueSimulator';
import { publishedArticles } from '@/lib/blog';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-mrr-sans', axes: ['wdth'] });
const plex = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mrr-mono' });

const title = 'Views to MRR Calculator for Subscription Apps';
const description = 'Turn content views into a subscription revenue forecast. Model downloads, trials, churn, creator costs and payback, with a copyable monthly table.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/views-to-mrr' }, openGraph: { title, description, url: '/tools/views-to-mrr', type: 'website', images: [{ url:'/tool-art/views-to-mrr.png', width:1200, height:750, alt:'Views to MRR: an illustrative content-to-subscription-revenue journey.' }] } };

export const instant = false;

export default async function RevenuePage() {
  const related = (await publishedArticles()).filter(post => ['app-store-conversion-traffic-mix', 'free-trials-no-paid-subscribers', 'scheduled-cancellations-vs-churn'].includes(post.slug));
  const schema = { '@context': 'https://schema.org', '@type': 'WebApplication', name: title, url: 'https://gimmethesauce.com/tools/views-to-mrr', description, applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } };
  return <main className={archivo.variable+' '+plex.variable}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <RevenueSimulator installBenchmarks={parseInstallBenchmarks(PERSONAS['adapty-subscriptions'])} benchmarks={parseTrialBenchmarks(PERSONAS.adapty)} roster={PERSONA_ROSTER.map(person => person.slug)} />
    <section className="mx-auto max-w-3xl px-5 pb-28"><h2 className="text-xl font-semibold">Check the assumptions behind your forecast</h2><ul className="mt-4 space-y-3">{related.map(post => <li key={post.slug}><Link href={'/blog/'+post.slug} className="text-sauce underline underline-offset-4">{post.title}</Link></li>)}</ul>
      <p className="mt-6 text-sm leading-6 text-muted">Fee selections are scenarios. Check the applicable <a className="underline" href="https://developer.apple.com/app-store/small-business-program/">Apple Small Business Program</a> and <a className="underline" href="https://developer.apple.com/app-store/subscriptions/">subscription terms</a>. Annual MRR is normalized revenue, not cash collected that month.</p>
    </section>
  </main>;
}

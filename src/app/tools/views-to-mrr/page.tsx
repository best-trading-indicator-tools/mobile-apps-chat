import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs } from '@/lib/seo/site';
import { PERSONAS } from '@/data/personas.generated';
import { parseTrialBenchmarks, parseInstallBenchmarks } from '@/lib/revenue-benchmarks';
import { Archivo, IBM_Plex_Mono } from 'next/font/google';
import type { Metadata } from 'next';
import { ToolExplanation } from '@/components/ToolExplanation';
import { PERSONA_ROSTER } from '@/lib/founders';
import { RevenueSimulator } from '@/components/revenue-simulator/RevenueSimulator';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-mrr-sans', axes: ['wdth'] });
const plex = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mrr-mono' });

const title = 'Views to MRR Calculator for Subscription Apps';
const description = 'Turn content views into a subscription revenue forecast. Model downloads, trials, churn, creator costs and payback, with a copyable monthly table.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/views-to-mrr' }, openGraph: { title, description, url: '/tools/views-to-mrr', type: 'website', images: [{ url:'/tool-art/views-to-mrr.png', width:1200, height:750, alt:'Views to MRR: an illustrative content-to-subscription-revenue journey.' }] } };

export const instant = false;

export default async function RevenuePage() {
  const schema = { '@context': 'https://schema.org', '@type': 'WebApplication', name: title, url: 'https://gimmethesauce.com/tools/views-to-mrr', description, applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } };
  return <main className={archivo.variable+' '+plex.variable}><JsonLd nodes={[breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Views → MRR', path: '/tools/views-to-mrr' }])]} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <RevenueSimulator installBenchmarks={parseInstallBenchmarks(PERSONAS['adapty-subscriptions'])} benchmarks={parseTrialBenchmarks(PERSONAS.adapty)} roster={PERSONA_ROSTER.map(person => person.slug)} />
    <ToolExplanation tool="views" />
  </main>;
}

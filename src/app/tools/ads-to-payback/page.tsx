import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs } from '@/lib/seo/site';
import { ToolExplanation } from '@/components/ToolExplanation';
import type { Metadata } from 'next';
import { PaybackCalculator } from '@/components/payback/PaybackCalculator';
import { PERSONA_ROSTER } from '@/lib/founders';

const title = 'CAC Payback Period Calculator for Apps & SaaS';
const description = 'Calculate advertising payback, cash needed and affordable acquisition costs. Forecast a subscription campaign or inspect your actual cohort results with a private CSV import.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/ads-to-payback' }, openGraph: { title, description, url: '/tools/ads-to-payback', type: 'website', images: [{ url:'/tool-art/ads-to-payback.png', width:1200, height:750, alt:'Ads to Payback calculator: follow campaign cash until acquisition costs are recovered.' }] } };
export const instant = false;
export default function PaybackPage() {
  const schema = { '@context':'https://schema.org', '@type':'WebApplication', name:title, description, url:'https://gimmethesauce.com/tools/ads-to-payback', applicationCategory:'BusinessApplication', operatingSystem:'Web browser', offers:{'@type':'Offer',price:'0',priceCurrency:'USD'} };
  return <main><JsonLd nodes={[breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Ads → Payback', path: '/tools/ads-to-payback' }])]} /><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}} /><PaybackCalculator roster={PERSONA_ROSTER.map(p=>p.slug)} /><ToolExplanation tool="ads" /><noscript><p className="mx-auto max-w-3xl p-6">Enable JavaScript to change assumptions, calculate payback or import local CSV checkpoints. Example forecasts are hypothetical.</p></noscript></main>;
}

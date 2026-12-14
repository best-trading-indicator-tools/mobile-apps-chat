import type { Metadata } from 'next';
import Link from '@/components/Link';
import { checkerMetrics } from '@/lib/seo/benchmark-checker';
import { getFounder } from '@/lib/founders';
import { breadcrumbs, faqPage, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, FaqList, SectionTitle } from '@/components/seo/PageParts';
import { BenchmarkChecker } from '@/components/seo/BenchmarkChecker';

const title = 'Is My Conversion Rate Good? Subscription App Benchmark Checker';
const description = 'Type your paywall conversion, trial-to-paid, trial start or Meta ads cost and see where it sits among apps in your category and region. Free, nothing leaves your browser.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/benchmarks/check' }, openGraph: { title, description, url: '/benchmarks/check' } };

const faq = [
  { question: 'What is a good paywall conversion rate?', answer: 'Good depends on your category, region and denominator. The checker compares your 30-day paywall view-to-paid rate with the median, middle half and 90th percentile of apps in the same category and region, from Adapty’s State of Paywalls 2026.' },
  { question: 'Is my number sent anywhere?', answer: 'No. The comparison runs in your browser against published quartiles. Sauce does not receive the number you type.' },
  { question: 'Why does my rate look low?', answer: 'Check the denominator first: the report measures paywall viewers, not installs, and a 30-day window. Traffic source and price move these rates more than layout alone, so read a quartile as a reference point, not a target.' },
];

export default function BenchmarkCheckPage() {
  const metrics = checkerMetrics();
  const mentorNames = Object.fromEntries([...new Set(metrics.map(m => m.mentor))].map(slug => [slug, getFounder(slug)?.name ?? 'the report mentor']));
  const url = ORIGIN + '/benchmarks/check';
  return <main className="mx-auto max-w-4xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Benchmarks', path: '/benchmarks' }, { name: 'Checker', path: '/benchmarks/check' }]),
      { '@type': 'WebApplication', '@id': url, name: 'Subscription app benchmark checker', url, description, applicationCategory: 'BusinessApplication', operatingSystem: 'Any', isAccessibleForFree: true, offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } },
      faqPage(faq)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Benchmarks', href: '/benchmarks' }, { name: 'Checker' }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Benchmark checker</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Is your number <span className="font-serif font-normal italic sauce-text">actually good?</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">Pick one of {metrics.length} metrics, your category and region, then type your rate. See where it sits among apps, from the weakest quarter to the top 10%.</p>
    </header>
    <div className="mt-8"><BenchmarkChecker metrics={metrics} mentorNames={mentorNames} /></div>
    <p className="mt-4 text-sm text-muted">Want the full tables? <Link href="/benchmarks" className="text-sauce underline underline-offset-4">All benchmarks ↗</Link> · <Link href="/paywalls" className="text-sauce underline underline-offset-4">Paywall examples ↗</Link></p>
    <SectionTitle>FAQ</SectionTitle>
    <FaqList items={faq} />
  </main>;
}

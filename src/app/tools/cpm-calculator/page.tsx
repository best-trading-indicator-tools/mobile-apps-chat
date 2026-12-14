import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { CpmCalculator, type CpmBenchmark } from '@/components/decision-tools/AdCalculators';
import { PERSONA_ROSTER } from '@/lib/founders';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, faqPage, ORIGIN } from '@/lib/seo/site';
import { BENCHMARK_TABLES as T, cell, getTable } from '@/lib/seo/benchmarks';
import { checkerMetrics } from '@/lib/seo/benchmark-checker';
import '@/components/decision-tools/decision-tools.css';

const title = 'CPM Calculator: Cost per 1,000 Impressions, Cost & Reach';
const description = 'Free CPM calculator: enter any two of cost, impressions and CPM to get the third. See cost per click and per install, next to Meta CPM benchmarks.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/cpm-calculator' }, openGraph: { title, description, url: '/tools/cpm-calculator', images: [{ url: '/tool-art/cpm-calculator.png', width: 1200, height: 750, alt: '$500 divided by 200,000 views, times 1,000, equals a $2.50 CPM.' }] } };
export const instant = false;

const READING: [string, string][] = [['/glossary/cpm', 'What CPM means and its common mistake'], ['/benchmarks/meta-ads', 'Meta ads benchmarks for subscription apps'], ['/tools/roas-calculator', 'Check your ROAS and break-even ROAS'], ['/tools/influencer-profit', 'Is this creator worth paying?'], ['/tools/creative-testing', 'How many ad creatives can you test?']];
const dollars = (value: string) => Number(value.replace(/[^0-9.]/g, ''));

/** Meta CPM quartiles and placement medians, read from the same report tables as /benchmarks. */
function benchmark(): (CpmBenchmark & { us?: string }) | undefined {
  const metric = checkerMetrics().find(m => m.id === 'meta-cpm');
  const q = metric?.segments['All apps']?.['All regions'];
  if (!metric || !q) return;
  const placements = getTable(T.metaPlacements).rows.map(row => ({ label: row[0], cpm: dollars(row[1]) })).filter(p => p.cpm > 0);
  const us = getTable(T.metaCountryCost).rows.find(row => row[0] === 'United States')?.[1];
  return { ...q, period: metric.source.period, name: metric.source.name, ctr: cell(T.metaOverall, 'CTR (link)', 'Median'), placements, us };
}

export default async function Page() {
  await connection();
  if (!isReleasedToolPath('/tools/cpm-calculator')) notFound();
  const b = benchmark();
  const sorted = b ? [...b.placements].sort((x, y) => x.cpm - y.cpm) : [];
  const money = (n: number) => '$' + n.toFixed(2);
  const faq = [
    { question: 'How do you calculate CPM?', answer: 'CPM = cost ÷ impressions × 1,000. A $500 post that gets 200,000 views costs $500 ÷ 200,000 × 1,000 = $2.50 per thousand. To go the other way, cost = CPM × impressions ÷ 1,000 and impressions = cost ÷ CPM × 1,000.' },
    { question: 'What does CPM stand for?', answer: 'Cost per mille: the price of 1,000 impressions or views. Mille is Latin for thousand.' },
    ...(b && sorted.length ? [{ question: 'What is a good CPM?', answer: `It depends on the network, the placement and the country. In ${b.period.split(',')[0]} the median subscription app paid ${money(b.median)} per 1,000 impressions on Meta, with the middle half between ${money(b.p25)} and ${money(b.p75)}. ${sorted[0].label} was the cheapest placement at ${money(sorted[0].cpm)} and ${sorted.at(-1)!.label} the most expensive at ${money(sorted.at(-1)!.cpm)}${b.us ? `; the United States had the highest country median at ${b.us}` : ''} (${b.name}). A low CPM only buys reach: judge it by what each install and paying customer ends up costing.` }] : []),
    { question: 'What is the difference between CPM, CPC and CPI?', answer: 'CPM is the cost of 1,000 impressions, CPC the cost of one click and CPI the cost of one install. They are linked by your rates: CPC = CPM ÷ 1,000 ÷ click-through rate, and CPI = CPC ÷ the share of clicks that install.' },
  ];
  const reading = READING.filter(([href]) => !href.startsWith('/tools/') || isReleasedToolPath(href));
  return <main className="decision decision-ad">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: title, description, url: ORIGIN + '/tools/cpm-calculator', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'CPM Calculator', path: '/tools/cpm-calculator' }]),
      faqPage(faq),
    ]} />
    <p className="decision-kicker">Reach costs · free calculator</p><h1>CPM Calculator</h1><p className="decision-intro">What do 1,000 impressions cost you? Enter any two of cost, impressions and CPM to get the third, then see what it means per click and per install.</p><p className="decision-note">Hypothetical USD inputs. Your scenario stays in this browser until you send a mentor chat.</p>
    <CpmCalculator roster={PERSONA_ROSTER.map(p => p.slug)} benchmark={b} />
    <section className="decision-method"><div><p className="decision-kicker">Three worked examples</p><h2>One formula, three questions.</h2><p>What did I pay? A $500 creator post with 200,000 views: $500 ÷ 200,000 × 1,000 = $2.50 CPM.</p><p>What will it cost? One million impressions at a $5 CPM: $5 × 1,000,000 ÷ 1,000 = $5,000.</p><p>What will I get? A $1,000 budget at an $8 CPM: $1,000 ÷ $8 × 1,000 = 125,000 impressions.</p></div><div>{faq.map((item, i) => <details key={item.question} open={i === 0}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></section>
    <section className="decision-reading"><h2>Go further</h2>{reading.map(([href, label]) => <p key={href}><Link href={href}>{label}</Link></p>)}</section>
  </main>;
}

import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { RoasCalculator, type RoasBenchmark } from '@/components/decision-tools/AdCalculators';
import { PERSONA_ROSTER } from '@/lib/founders';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, faqPage, ORIGIN } from '@/lib/seo/site';
import { checkerMetrics } from '@/lib/seo/benchmark-checker';
import '@/components/decision-tools/decision-tools.css';

const title = 'ROAS Calculator: Return on Ad Spend & Break-Even ROAS';
const description = 'Calculate ROAS from ad spend and revenue, then the break-even ROAS your fees and costs allow. See profit, the revenue you need and a margin table.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/roas-calculator' }, openGraph: { title, description, url: '/tools/roas-calculator', images: [{ url: '/tool-art/roas-calculator.png', width: 1200, height: 750, alt: 'A ROAS of 1.50 on a scale, to the right of a break-even mark at 1.18.' }] } };
export const instant = false;

const READING: [string, string][] = [['/glossary/roas', 'What ROAS means and its common mistake'], ['/benchmarks/meta-ads-roas', 'Meta ads ROAS benchmarks for subscription apps'], ['/tools/ads-to-payback', 'Model payback with real cash timing'], ['/tools/cpm-calculator', 'Work out your CPM'], ['/tools/creative-testing', 'How many ad creatives can you test?']];

/** Day-7 gross ROAS quartiles, read from the same report table as /benchmarks. */
function benchmark(): RoasBenchmark | undefined {
  const metric = checkerMetrics().find(m => m.id === 'meta-roas');
  const q = metric?.segments['All apps']?.['All regions'];
  return metric && q ? { ...q, period: metric.source.period, name: metric.source.name } : undefined;
}

export default async function Page() {
  await connection();
  if (!isReleasedToolPath('/tools/roas-calculator')) notFound();
  const b = benchmark();
  const faq = [
    { question: 'How do you calculate ROAS?', answer: 'Divide the revenue your ads brought by what the ads cost: ROAS = revenue ÷ ad spend. $4,500 of revenue from $3,000 of ads is a ROAS of 1.5, or 150%. Use the same window for both numbers, such as the first 30 days after install.' },
    { question: 'What is break-even ROAS?', answer: 'Break-even ROAS is the ROAS at which a campaign neither makes nor loses money: 1 ÷ margin, where margin is the share of revenue you keep after store or payment fees and other costs of the sale. Keeping 85% gives 1.18; keeping 50% gives 2.0; keeping 40% gives 2.5.' },
    { question: 'What is a good ROAS?', answer: `A good ROAS is one above your own break-even ROAS for the window you measure.${b ? ` Early windows look low for subscriptions: the median subscription app on Meta had a gross ROAS of ${b.median}% seven days after install (middle half ${b.p25}% to ${b.p75}%), because renewals arrive later (${b.name}).` : ''}` },
    { question: 'What is the difference between ROAS and ROI?', answer: 'ROAS compares revenue with ad spend only. ROI compares profit with every cost: fees, product, salaries and the ads. A campaign can have a ROAS above 1 and still lose money, which is why the break-even ROAS matters.' },
  ];
  const reading = READING.filter(([href]) => !href.startsWith('/tools/') || isReleasedToolPath(href));
  return <main className="decision decision-ad">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: title, description, url: ORIGIN + '/tools/roas-calculator', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'ROAS Calculator', path: '/tools/roas-calculator' }]),
      faqPage(faq),
    ]} />
    <p className="decision-kicker">Paid acquisition · free calculator</p><h1>ROAS Calculator</h1><p className="decision-intro">Are your ads making money? Enter what you spent and the revenue it brought to get your ROAS, your break-even ROAS and what is left after fees.</p><p className="decision-note">Hypothetical USD inputs. Your scenario stays in this browser until you send a mentor chat.</p>
    <RoasCalculator roster={PERSONA_ROSTER.map(p => p.slug)} benchmark={b} />
    <section className="decision-method"><div><p className="decision-kicker">A worked example</p><h2>A ROAS of 1.0 still loses money.</h2><p>$4,500 of revenue from $3,000 of ads is a ROAS of 1.5. With a 15% store fee you keep $3,825, so the campaign makes $825.</p><p>The same $3,000 at a ROAS of 1.0 brings $3,000 back, of which you keep $2,550: a $450 loss. Break-even here is 1 ÷ 0.85 = 1.18, or $3,529 of revenue.</p></div><div>{faq.map((item, i) => <details key={item.question} open={i === 0}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</div></section>
    <section className="decision-reading"><h2>Go further</h2>{reading.map(([href, label]) => <p key={href}><Link href={href}>{label}</Link></p>)}</section>
  </main>;
}

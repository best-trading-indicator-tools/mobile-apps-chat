import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { PricingCalculator } from '@/components/decision-tools/PricingCalculator';
import { PERSONA_ROSTER } from '@/lib/founders';
import { CATEGORIES, REPORTS, categoryProfile, categorySlug, getCategory, type Category } from '@/lib/seo/benchmarks';
import { PRICING_DEFAULTS, type PricingInput, type PricingPlan } from '@/lib/subscription-pricing';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import { NICHES } from '@/lib/seo/templates';
import '@/components/decision-tools/decision-tools.css';

export function generateStaticParams() {
  return CATEGORIES.map(c => ({ category: categorySlug(c) }));
}
export const instant = false;

const money = (v?: string) => v ? Number(v.replace(/[$,]/g, '')) : undefined;
const label = (c: Category) => c.replace(' & ', ' and ');

/** Category median prices as the starting offers; the mix and renewal losses stay example assumptions. */
function scenario(c: Category): PricingInput | undefined {
  const p = categoryProfile(c);
  const weekly = money(p.weekly), monthly = money(p.monthly), annual = money(p.annual);
  if (!monthly || !annual) return undefined;
  const plans: PricingPlan[] = [
    ...(weekly ? [{ name: 'Weekly', term: 'weekly' as const, price: weekly, share: 30, churn: 15 }] : []),
    { name: 'Monthly', term: 'monthly', price: monthly, share: weekly ? 30 : 60, churn: 8 },
    { name: 'Annual', term: 'annual', price: annual, share: 40, churn: 35 },
  ];
  return { ...PRICING_DEFAULTS, plans };
}

export async function generateMetadata(props: PageProps<'/tools/subscription-pricing/[category]'>): Promise<Metadata> {
  const c = getCategory((await props.params).category);
  if (!c) return {};
  const p = categoryProfile(c);
  const path = '/tools/subscription-pricing/' + p.slug;
  const title = `${label(c)} App Subscription Pricing Calculator: Median Weekly, Monthly & Annual Prices`;
  const description = `Start from the median ${c} app prices (${[p.weekly && p.weekly + ' weekly', p.monthly + ' monthly', p.annual + ' annual'].filter(Boolean).join(', ')}) and compare cash, MRR and contribution for your own offer mix and renewal rates.`;
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path, images: [{ url: '/tool-art/subscription-pricing.png', width: 1200, height: 750, alt: 'Monthly and annual subscription offers compared by cash, MRR and service obligations.' }] } };
}

export default async function CategoryPricingPage(props: PageProps<'/tools/subscription-pricing/[category]'>) {
  await connection();
  if (!isReleasedToolPath('/tools/subscription-pricing')) notFound();
  const c = getCategory((await props.params).category);
  const initial = c && scenario(c);
  if (!c || !initial) notFound();
  const p = categoryProfile(c);
  const r = REPORTS.adapty;
  const path = '/tools/subscription-pricing/' + p.slug;
  const niche = NICHES.find(n => n.category === c);
  const stats = [
    { k: 'Weekly', v: p.weekly, share: p.revenueWeekly }, { k: 'Monthly', v: p.monthly, share: p.revenueMonthly }, { k: 'Annual', v: p.annual, share: p.revenueAnnual },
  ].filter(s => s.v);
  const others = CATEGORIES.filter(x => x !== c && scenario(x));
  return <main className="decision">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: `${label(c)} app subscription pricing calculator`, url: ORIGIN + path, applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Subscription Pricing', path: '/tools/subscription-pricing' }, { name: c, path }]),
    ]} />
    <p className="decision-kicker">Offer economics · {c} apps</p>
    <h1>{label(c)} app pricing</h1>
    <p className="decision-intro">Start from what the median {c} app charges, then change the mix and renewal losses to match yours.</p>
    <section className="decision-method" aria-label={`Median ${c} app prices`}>
      <div>
        <p className="decision-kicker">Median full price · {r.period}</p>
        <div className="decision-result-grid">{stats.map(s => <div key={s.k}><span>{s.k}</span><strong>{s.v}</strong><small>{s.share ? `${s.share} of subscription revenue` : 'Revenue share not reported'}</small></div>)}</div>
        <p>Trial → paid in the median {c} app: <strong>{p.trialToPaid ?? '—'}</strong>. Paywalls that pre-select the annual plan: <strong>{p.preselectedAnnual ?? '—'}</strong>. Source: <a href={r.url} target="_blank" rel="noopener">{r.name}</a>, all regions.</p>
      </div>
      <div><details open><summary>What is pre-filled, and what isn’t</summary><p>The three prices are the category medians. The new-customer mix ({initial.plans.map(x => `${x.share}% ${x.name.toLowerCase()}`).join(', ')}) and the renewal losses are example assumptions, not category data: revenue share by plan is not the same as the share of customers who pick each plan. Replace them with your own numbers before reading the result.</p></details></div>
    </section>
    <PricingCalculator roster={PERSONA_ROSTER.map(x => x.slug)} initial={initial} initialName={`${c} median prices`} />
    <section className="decision-reading">
      <h2>Go further</h2>
      <p><Link href={'/benchmarks/' + p.slug}>All {c} app benchmarks</Link>: conversion, trials, cancellations and LTV.</p>
      {niche && <p><Link href={'/paywalls/' + niche.id}>{c} paywall examples</Link> and the <Link href={'/templates/paywall#niche=' + niche.id}>paywall template</Link> for this niche.</p>}
      <p><Link href="/tools/subscription-pricing">Start from a blank comparison</Link> · Other categories: {others.map((x, i) => <span key={x}>{i > 0 && ', '}<Link href={'/tools/subscription-pricing/' + categorySlug(x)}>{x}</Link></span>)}</p>
    </section>
  </main>;
}

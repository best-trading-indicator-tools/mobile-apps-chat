import type { Metadata } from 'next';
import Link from '@/components/Link';
import { RetentionDoctor } from '@/components/retention/RetentionDoctor';
import { retentionReference } from '@/lib/retention/data';
import { STAGE_ADVICE } from '@/lib/retention/advice';
import { roastRoster } from '@/lib/roast/roster';
import { GROWTH_TOOLS } from '@/lib/growth-tools';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/decision-tools/decision-tools.css';
import '@/components/retention/retention-doctor.css';

const title = 'Retention Doctor: Compare Your D1, D7 and D30 Retention With Benchmarks';
const description = 'Enter your D1, D7 and D30 retention. See them against published benchmarks for your category with the same definition, find where users leak, and get three sourced tests from founders.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/retention-doctor' }, openGraph: { title, description, url: '/tools/retention-doctor', images: [{ url: '/tool-art/retention-doctor.png', width: 1200, height: 750, alt: 'A retention curve drawn against a benchmark curve, with the leak between day 7 and day 30 marked.' }] } };

export default function Page() {
  const reference = retentionReference();
  const mentors = new Set(Object.values(STAGE_ADVICE).flatMap(a => a.mentors));
  const roster = roastRoster().filter(m => mentors.has(m.slug));
  const onboardingRoast = GROWTH_TOOLS.some(t => (t.slug as string) === 'onboarding-roast');
  const s = reference.sources;
  return <main className="decision rd-page">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: 'Retention Doctor', description, url: ORIGIN + '/tools/retention-doctor', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Retention Doctor', path: '/tools/retention-doctor' }]),
    ]} />
    <div className="rd-hero">
      <div>
        <p className="decision-kicker">Free tool · Retention</p>
        <h1>Where do your users <em>leak?</em></h1>
        <p className="decision-intro">Your D1, D7 and D30 against published benchmarks for your category, counted the same way. Then three tests from founders who fixed the same leak.</p>
      </div>
      <div className="rd-hero-art">
        {/* eslint-disable-next-line @next/next/no-img-element -- static tool art */}
        <img src="/tool-art/retention-doctor.svg" alt="" width={600} height={375} />
      </div>
    </div>
    <RetentionDoctor reference={reference} roster={roster} onboardingRoast={onboardingRoast} />
    <section className="decision-method">
      <div><p className="decision-kicker">How it works</p><h2>Judged against published numbers, not opinion.</h2>
        <p>Every comparison is computed from dated benchmarks: no AI decides your verdict. A point counts as on par within 15% of the benchmark, or between the quartiles a source publishes. The leak is the stage where your curve falls furthest behind the benchmark’s own shape.</p></div>
      <div><details open><summary>Why the definition matters</summary><p>Classic retention counts users active on day N. Rolling retention counts users active on day N or any day after, so it is always higher. Every source here publishes classic day-N retention, so rolling numbers are shown but never compared.</p></details></div>
    </section>
    <section className="rd-evidence-wrap decision-reading">
      <h2>The evidence</h2>
      <div className="rd-evidence">
        <div><b>Games</b><a href={s['gameanalytics-2026'].url} target="_blank" rel="noopener noreferrer">GameAnalytics 2026 benchmarks</a>: 16,000+ mobile games in 2025, quartiles for D1, D7 and D30. Plus <a href={s['appsflyer-gaming-q3-2026'].url} target="_blank" rel="noopener noreferrer">AppsFlyer Q3 2026</a> D1 and D7 for US paid users by genre.</div>
        <div><b>Other apps</b><a href={s['adjust-2024'].url} target="_blank" rel="noopener noreferrer">Adjust (April 2024)</a>: D1 for nine verticals, D7 and D30 medians across all verticals and by platform. Categories without a published figure fall back to the all-vertical median, labeled.</div>
        <div><b>Subscriptions</b><a href={s['adapty-paywalls-2026'].url} target="_blank" rel="noopener noreferrer">Adapty State of Paywalls 2026</a> for trial → paid and day-one cancellations by category; <a href={s['adapty-subscriptions-2026'].url} target="_blank" rel="noopener noreferrer">State of In-App Subscriptions 2026</a> for the first renewal.</div>
      </div>
      <p className="rd-note">No published D60, D90 or rolling-retention benchmark by category was found, so those points are drawn without a comparison.</p>
    </section>
    <section className="decision-reading"><h2>Go further</h2>
      {onboardingRoast && <p><Link href="/tools/onboarding-roast">Roast your onboarding</Link></p>}
      <p><Link href="/tools/ltv">Find what one paying customer is worth</Link></p>
      <p><Link href="/benchmarks">Subscription app benchmarks by category</Link></p>
    </section>
  </main>;
}

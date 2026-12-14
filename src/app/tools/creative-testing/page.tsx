import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { isReleasedToolPath } from '@/lib/tool-calendar';
import { CreativeTestingCalculator } from '@/components/decision-tools/CreativeTestingCalculator';
import { PERSONA_ROSTER } from '@/lib/founders';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/decision-tools/decision-tools.css';

const title = 'How Many Ad Creatives Should I Test? Creative Testing Calculator';
const description = 'Your budget alone does not say how many creatives you can test. Enter your CPA, the conversions you need per test and your win rate to see tests per week, the budget they need and a week-by-week plan.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/creative-testing' }, openGraph: { title, description, url: '/tools/creative-testing', images: [{ url: '/tool-art/creative-testing.png', width: 1200, height: 750, alt: 'Same testing budget, two CPAs: 7 tests a week at $40, less than one at $400.' }] } };
export const instant = false;

export default async function Page() {
  await connection();
  if (!isReleasedToolPath('/tools/creative-testing')) notFound();
  return <main className="decision">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: title, description, url: ORIGIN + '/tools/creative-testing', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Creative Testing', path: '/tools/creative-testing' }]),
    ]} />
    <p className="decision-kicker">Paid acquisition · free calculator</p><h1>How many creatives <span className="text-sauce">can you test?</span></h1><p className="decision-intro">“$5K a day = 10–15 new creatives a week” ignores the one number that decides it: what each test costs. Enter your CPA and how many conversions you need before you call a test.</p><p className="decision-note">Hypothetical USD inputs. Your scenario stays in this browser until you send a mentor chat.</p>
    <CreativeTestingCalculator roster={PERSONA_ROSTER.map(p => p.slug)} />
    <section className="decision-method"><div><p className="decision-kicker">A worked example</p><h2>Same budget, 10× apart.</h2><p>Two apps each spend $5,000 a day and keep 20% for testing: $1,000 a day, $7,000 a week. Both call a test after 25 conversions.</p><p>App A pays $40 per trial, so one test costs 25 × $40 = $1,000: 7 tests a week. App B judges on purchases at $400, so one test costs $10,000: less than one test a week. A budget-only table gives both the same plan.</p></div><div><details open><summary>How it is calculated</summary><p>Cost per test = CPA on the event you judge by × conversions before you call the test. Tests a month = testing budget ÷ cost per test, rounded down. Tests you need = winners you need ÷ win rate, rounded up. If you are short, the tool solves for the testing share, the CPA and the conversions per test that would let you run every needed test, one lever at a time. Weeks use 52 ÷ 12 per month.</p></details></div></section>
    <section className="decision-reading"><h2>Next calculations</h2><p>Found a winner? See when scaling it pays back with <Link href="/tools/ads-to-payback">Ads → Payback</Link>. Want stronger hooks before you spend the test budget? Try the <Link href="/tools/hook-roast">Hook Roast</Link>.</p></section>
  </main>;
}

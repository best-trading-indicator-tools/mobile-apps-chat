import type { Metadata } from 'next';
import Link from '@/components/Link';
import { PaywallRoast } from '@/components/roast/PaywallRoast';
import { roastRoster } from '@/lib/roast/roster';
import { PAYWALL_NICHES } from '@/lib/roast/paywall';
import { paywallGalleryData } from '@/lib/seo/paywall-library';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/roast/roast.css';

const title = 'Paywall Roast: Free Paywall Review Against Top-Earning Apps';
const description = 'Upload your paywall, one screenshot or every step. Sauce compares it with the paywalls of the highest-earning apps in your category and 2026 iOS benchmarks, then AI founders roast what to fix.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/paywall-roast' }, openGraph: { title, description, url: '/tools/paywall-roast', images: [{ url: '/tool-art/paywall-roast.png', width: 1200, height: 750, alt: 'A paywall shown beside the paywalls of top-earning apps in its category.' }] } };

export default function Page() {
  const tops = Object.fromEntries(PAYWALL_NICHES.map(n => [n.id, paywallGalleryData(n.id, 3).map(p => ({ app: p.app, image: p.image, width: p.width, height: p.height, revenue: p.revenue.replace(/, Adapty estimate$/, ' est.') }))]));
  return <main className="roast-page">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: 'Paywall Roast', description, url: ORIGIN + '/tools/paywall-roast', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Paywall Roast', path: '/tools/paywall-roast' }]),
    ]} />
    <section className="roast-intro roast-intro-split">
      <div className="roast-intro-copy">
        <p className="roast-kicker">Free tool · Paywall Roast</p>
        <h1>Your paywall,<br /><em>next to the ones making millions.</em></h1>
        <p className="roast-lede">Add your paywall, one screen or every step. We line it up with the top-earning apps in your category and 2026 iOS benchmarks, then AI founders roast the leak.</p>
      </div>
      <PaywallRoast roster={roastRoster()} niches={PAYWALL_NICHES} tops={tops} />
    </section>
    <section className="roast-method">
      <div><p className="roast-kicker">How the Sauce Score works</p><h2>Half measured, half roasted.</h2></div>
      <div className="roast-method-steps">
        <p><b>1 · Measured.</b> Your screens are read element by element, the same way as the 300+ paywalls in the Sauce library, then counted against the top earners in your category: default plan, trial, proof, button copy, close button. Its language and currency are read too: each plan is set against the 2026 median price of its region, and a second-country version or your App Store link shows whether you localize copy and prices.</p>
        <p><b>2 · Roasted.</b> The review uses dated 2026 iOS subscription benchmarks (prices, trial lengths, plan mix) and notes from founders in the Sauce library, cited beside each point. Its checklist is the paywall feedback David Attias repeats across 20 recorded live app roasts, each rule linked to a session.</p>
        <p><b>3 · Your next step.</b> One leak, one A/B test, and the mentors to argue with in chat, screenshots included. Re-roast after you ship.</p>
      </div>
    </section>
    <section className="roast-reading"><h2>Go further</h2>
      <p><Link href="/paywalls">Browse paywalls of top-earning apps</Link></p>
      <p><Link href="/tools/app-store-roast">Roast your App Store page</Link></p>
      <p><Link href="/tools/trial-to-paid">Forecast trials into MRR</Link></p>
    </section>
  </main>;
}

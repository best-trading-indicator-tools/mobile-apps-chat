import type { Metadata } from 'next';
import Link from 'next/link';
import { AppStoreRoast } from '@/components/roast/AppStoreRoast';
import { roastRoster } from '@/lib/roast/roster';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/roast/roast.css';

const title = 'App Store Roast: Free ASO Review Against Top-Grossing Apps';
const description = 'Paste your App Store link. Sauce compares your title, screenshots, ratings and updates with today’s top-grossing apps in your category, then AI founders roast what to fix first.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/app-store-roast' }, openGraph: { title, description, url: '/tools/app-store-roast', images: [{ url: '/tool-art/app-store-roast.png', width: 1200, height: 750, alt: 'An App Store listing scored against the top-grossing apps of its category.' }] } };

// Measured on 21 November 2026: Cal AI against the US top-grossing Health & Fitness chart.
const ANATOMY = [
  { label: 'Title + subtitle', you: '44 of 60 characters', peers: 'leaders use 53' },
  { label: 'Keyword in the title', you: 'Yes: “Calorie Tracker”', peers: '13 of 19 leaders do it' },
  { label: 'Ratings', you: '377K · 4.8★', peers: 'median 450K · 4.8★' },
  { label: 'Last update', you: '2 days ago', peers: 'median 2 days' },
];

const SHOT = (path: string) => `https://is1-ssl.mzstatic.com/image/thumb/${path}/392x0w.jpg`;
const STAGE = [
  { name: 'Cal AI', note: 'the app roasted', image: SHOT('PurpleSource221/v4/12/f9/10/12f91008-6760-b4a7-788a-c15aa265442e/1.png') },
  { name: 'MyFitnessPal', note: '#1 top grossing', image: SHOT('PurpleSource211/v4/4e/ca/6c/4eca6c37-086d-caeb-ebe3-d83f7de5bae7/MFP_iOS_US_6.5_Screen_1.jpg') },
  { name: 'LADDER', note: '#2 top grossing', image: SHOT('PurpleSource211/v4/18/84/1a/18841a05-d51e-ffbc-acbf-f077cf57215c/1st__1242_x_2688px.jpg') },
  { name: 'Flo', note: '#3 top grossing', image: SHOT('PurpleSource221/v4/88/b7/34/88b7345d-5521-5ba0-a3bf-bc96ba564333/EN_2-25_PP_9g_68-V17_1_1242x2688.jpg') },
];

export default function Page() {
  return <main className="roast-page">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: 'App Store Roast', description, url: ORIGIN + '/tools/app-store-roast', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'App Store Roast', path: '/tools/app-store-roast' }]),
    ]} />
    <section className="roast-intro roast-intro-split">
      <div className="roast-intro-copy">
        <p className="roast-kicker">Free tool · App Store Roast</p>
        <h1>Your App Store page,<br /><em>next to the ones that win.</em></h1>
        <p className="roast-lede">Paste your link. We pull today’s top-grossing apps in your category, measure you against them, then AI versions of founders who ship apps roast what to fix first.</p>
      </div>
      <figure className="roast-store-stage roast-aside" aria-label="Example: Cal AI's first screenshot next to the top 3 grossing Health & Fitness apps">
        <div className="roast-paywall-stage">
          {STAGE.map((p, i) => <div key={p.name} className={`roast-phone ${i ? `roast-phone-${i - 1}` : 'roast-phone-you'}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- public App Store screenshots */}
            <img src={p.image} alt="" width={392} height={848} loading={i ? 'lazy' : 'eager'} />
            <p className="roast-phone-caption">{p.name}<small>{p.note}</small></p>
          </div>)}
        </div>
        <ol className="roast-measures">{ANATOMY.map((a, i) => <li key={a.label} style={{ animationDelay: `${300 + i * 120}ms` }}><span>{a.label}</span><b>{a.you}</b><small>{a.peers}</small></li>)}</ol>
        <figcaption>Real example: Cal AI vs the US top-grossing Health &amp; Fitness apps, 21 Nov 2026. Screenshots from the App Store.</figcaption>
      </figure>
      <AppStoreRoast roster={roastRoster()} />
    </section>
    <section className="roast-method">
      <div><p className="roast-kicker">How the Sauce Score works</p><h2>Half measured, half roasted.</h2></div>
      <div className="roast-method-steps">
        <p><b>1 · Measured.</b> Your listing against the top-grossing apps of your category in your store, read from Apple today: characters used, keyword in the title, screenshots, video, ratings, update rhythm, how screenshot 1 opens and your search rank for your own keywords. Then 8 storefronts: is your page translated, are your screenshots, and is the same purchase priced for local wallets, with the country to localize first. Your reviews too: stars counted, complaints quoted word for word.</p>
        <p><b>2 · Roasted.</b> An AI reads your screenshots and writes the review from notes by founders and ASO practitioners in the Sauce library, cited beside each point. Its checklist is the feedback David Attias repeats across 20 recorded live app roasts, each rule linked to a session.</p>
        <p><b>3 · Your next step.</b> One leak to fix today, one test to run, and the mentors to argue with in chat. Re-roast after you ship to see the score move.</p>
      </div>
    </section>
    <section className="roast-reading"><h2>Go further</h2>
      <p><Link href="/tools/paywall-roast">Roast your paywall next</Link></p>
      <p><Link href="/tools/hook-roast">Roast your TikTok hook</Link></p>
      <p><Link href="/paywalls">Paywalls of top-earning apps, by niche</Link></p>
      <p><Link href="/tools/app-store-fees">What you keep after App Store fees</Link></p>
    </section>
  </main>;
}

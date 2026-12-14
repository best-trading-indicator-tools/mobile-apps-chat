import type { Metadata } from 'next';
import Link from '@/components/Link';
import { OnboardingRoast } from '@/components/roast/OnboardingRoast';
import { roastRoster } from '@/lib/roast/roster';
import { ONBOARDING_CATEGORIES, ONBOARDING_REF } from '@/lib/roast/onboarding-data';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/roast/roast.css';
import '@/components/roast/onboarding.css';

const title = 'Onboarding Roast: Free First-Session Review Against Top Apps';
const description = 'Upload your onboarding screens in order, or a screen recording. Sauce counts every question, permission ask, sign-up and paywall before real value, compares them with the top 50 apps in your category, then AI founders roast what kills day 1.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/onboarding-roast' }, openGraph: { title, description, url: '/tools/onboarding-roast', images: [{ url: '/tool-art/onboarding-roast.png', width: 1200, height: 750, alt: 'A real top app’s onboarding laid out screen by screen up to its first lesson, beside a slot for yours.' }] } };

export default function Page() {
  const f = ONBOARDING_REF.filmstrip;
  const film = { frames: f.frames.map(({ image, screen, caption }) => ({ image, screen, caption })), total: f.screensToFirstLesson, width: f.width, height: f.height, capturedAt: f.capturedAt, url: f.url };
  const ref = ONBOARDING_REF.sources.adapty;
  return <main className="roast-page">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: 'Onboarding Roast', description, url: ORIGIN + '/tools/onboarding-roast', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Onboarding Roast', path: '/tools/onboarding-roast' }]),
    ]} />
    <section className="roast-intro roast-intro-split">
      <div className="roast-intro-copy">
        <p className="roast-kicker">Free tool · Onboarding Roast</p>
        <h1>Your first session,<br /><em>next to the top 50.</em></h1>
        <p className="roast-lede">Add your onboarding screens in order, or just a screen recording. We count every question, ask and paywall before real value, line them up with the top apps in your category, then AI founders roast what kills day 1.</p>
      </div>
      <OnboardingRoast roster={roastRoster()} categories={ONBOARDING_CATEGORIES} film={film} />
    </section>
    <section className="roast-method">
      <div><p className="roast-kicker">How the Sauce Score works</p><h2>Judged against proof, not taste.</h2></div>
      <div className="roast-method-steps">
        <p><b>1 · Measured.</b> A recording is cut into its screens frame by frame in your browser. Each screen is read and labelled, then code counts what comes before the first real value: questions, permission asks, the account wall, the paywall. Scored rows compare you with what the top 50 US apps of your category show (<a href={ref.url} target="_blank" rel="noopener noreferrer">{ref.publisher}, {ref.title}</a>, ScreensDesign library). Rows with no benchmark stay for context.</p>
        <p><b>2 · Roasted.</b> Founders’ notes from the Sauce library, cited beside each point. Only numbers we computed from the reference set, never a made-up retention rate.</p>
        <p><b>3 · Limits.</b> Top-app patterns are not proof they lift retention, and no public dataset here measures day-1 return for subscription apps. Test the fix: new users who open the app again the next day.</p>
      </div>
    </section>
    <section className="roast-reading"><h2>Go further</h2>
      <p><Link href="/tools/paywall-roast">Roast the paywall at the end of it</Link></p>
      <p><Link href="/tools/app-store-roast">Roast the App Store page before it</Link></p>
      <p><Link href="/tools/trial-to-paid">Forecast trials into MRR</Link></p>
    </section>
  </main>;
}

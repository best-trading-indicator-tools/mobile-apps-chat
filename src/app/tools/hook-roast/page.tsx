import type { Metadata } from 'next';
import Link from 'next/link';
import { HookRoast } from '@/components/roast/HookRoast';
import { roastRoster } from '@/lib/roast/roster';
import { HOOK_BASE, HOOK_CATEGORIES, allHooks, recentHooks, viewsLabel } from '@/lib/roast/hook-data';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/roast/roast.css';

const title = 'Hook Roast: Free TikTok & Reels Hook Review Against Viral App Hooks';
const description = 'Paste the first line of your TikTok or Reels video. Sauce compares it with real app hooks that got millions of views, scores it, rewrites it three ways and hands it to AI founders.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/hook-roast' }, openGraph: { title, description, url: '/tools/hook-roast', images: [{ url: '/tool-art/hook-roast.png', width: 1200, height: 750, alt: 'Your first line beside viral app hooks with their views.' }] } };

const short = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

export default function Page() {
  const month = recentHooks(30, 1_000_000);
  // One tile per app so the stage shows three different hooks.
  const clean = month.filter(h => h.cover && h.language === 'English' && !/fuck|shit|bitch/i.test(h.hook));
  const tiles = clean.filter((h, i, a) => a.findIndex(x => x.brand === h.brand) === i).slice(0, 3)
    .map(h => ({ hook: h.hook, brand: h.brand.split(/\s[-–—:]\s|:\s/)[0], views: viewsLabel(h.views), platform: h.platform, url: h.page, image: h.cover }));
  const total = allHooks().length;
  return <main className="roast-page">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: 'Hook Roast', description, url: ORIGIN + '/tools/hook-roast', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Hook Roast', path: '/tools/hook-roast' }]),
    ]} />
    <section className="roast-intro roast-intro-split">
      <div className="roast-intro-copy">
        <p className="roast-kicker">Free tool · Hook Roast</p>
        <h1>Your hook,<br /><em>next to the ones that hit 1M.</em></h1>
        <p className="roast-lede">Paste your first line. We put it next to {total} real app hooks with measured views, then rewrite it three ways.</p>
      </div>
      <HookRoast roster={roastRoster()} categories={HOOK_CATEGORIES} tiles={tiles} />
    </section>
    <section className="roast-method">
      <div><p className="roast-kicker">How the Sauce Score works</p><h2>Judged against proof, not taste.</h2></div>
      <div className="roast-method-steps">
        <p><b>1 · Measured.</b> Counted like the most-viewed app hooks of your category. Views from DarkUGC, read {short(HOOK_BASE.checkedAt)}.</p>
        <p><b>2 · Roasted.</b> Founders’ notes from the Sauce library, cited. Only numbers we computed.</p>
        <p><b>3 · Rewritten.</b> Three hooks, each modelled on a real viral one you can watch.</p>
      </div>
    </section>
    <section className="roast-reading"><h2>Go further</h2>
      <p><Link href="/tools/app-store-roast">Roast your App Store page</Link></p>
      <p><Link href="/tools/paywall-roast">Roast your paywall</Link></p>
      <p><Link href="/tools/views-to-mrr">Turn views into an MRR forecast</Link></p>
    </section>
  </main>;
}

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
  const clean = month.filter(h => h.language === 'English' && !/fuck|shit|bitch/i.test(h.hook));
  const tiles = clean.filter((h, i, a) => a.findIndex(x => x.brand === h.brand) === i).slice(0, 3)
    .map(h => ({ hook: h.hook, brand: h.brand.split(/\s[-–—:]\s|:\s/)[0], views: viewsLabel(h.views), platform: h.platform, url: h.page }));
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
        <p className="roast-lede">Paste your first line. We line it up with {total} real app hooks and their measured views, including the {month.length} that passed 1M views in the last 30 days, then rewrite it three ways.</p>
      </div>
      <HookRoast roster={roastRoster()} categories={HOOK_CATEGORIES} tiles={tiles} />
    </section>
    <section className="roast-method">
      <div><p className="roast-kicker">How the Sauce Score works</p><h2>Judged against proof, not taste.</h2></div>
      <div className="roast-method-steps">
        <p><b>1 · Measured.</b> Your hook is counted the same way as the most-viewed app hooks in your category: type, length, “you”, first person, numbers, naming the app. Views come from DarkUGC, app videos posted {short(HOOK_BASE.window.from)} to {short(HOOK_BASE.window.to)}, read on {short(HOOK_BASE.checkedAt)}.</p>
        <p><b>2 · Roasted.</b> An AI reviews the words with notes from short-form founders in the Sauce library, cited beside each point. It only quotes numbers we computed.</p>
        <p><b>3 · Rewritten.</b> Three new hooks, each borrowing the pattern of a real viral hook you can open and watch. Then take it to the mentors in chat.</p>
      </div>
    </section>
    <section className="roast-reading"><h2>Go further</h2>
      <p><Link href="/tools/app-store-roast">Roast your App Store page</Link></p>
      <p><Link href="/tools/paywall-roast">Roast your paywall</Link></p>
      <p><Link href="/tools/views-to-mrr">Turn views into an MRR forecast</Link></p>
    </section>
  </main>;
}

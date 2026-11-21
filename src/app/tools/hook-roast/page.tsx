import type { Metadata } from 'next';
import Link from 'next/link';
import { HookRoast, type WallCategory, type WallHook } from '@/components/roast/HookRoast';
import { roastRoster } from '@/lib/roast/roster';
import { HOOK_BASE, HOOK_CATEGORIES, allHooks, hooksFor, recentHooks, viewsLabel } from '@/lib/roast/hook-data';
import { median } from '@/lib/roast/score';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbs, ORIGIN } from '@/lib/seo/site';
import '@/components/roast/roast.css';

const title = 'Hook Roast: Free TikTok & Reels Hook Review Against Viral App Hooks';
const description = 'Paste the first line of your TikTok or Reels video. Sauce compares it with real app hooks that got millions of views, scores it, rewrites it three ways and hands it to AI founders.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/tools/hook-roast' }, openGraph: { title, description, url: '/tools/hook-roast', images: [{ url: '/tool-art/hook-roast.png', width: 1200, height: 750, alt: 'Your first line beside viral app hooks with their views.' }] } };

const short = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const appName = (brand: string) => brand.split(/\s[-–—:]\s|:\s/)[0];
const SAFE = (h: { hook: string }) => !/fuck|shit|bitch/i.test(h.hook);

export default function Page() {
  const hooks = allHooks();
  const wall: WallHook[] = hooks.filter(h => h.cover).map(h => ({ id: h.id, hook: h.hook, views: h.views, viewsLabel: viewsLabel(h.views), app: appName(h.brand), platform: h.platform, page: h.page, image: h.cover!, category: h.category }));
  // The month tab leads with English, clean hooks so the hero reads at a glance; every hook stays in the category tabs.
  const recent = recentHooks(30, 1_000_000).filter(h => h.cover);
  const month = [...recent.filter(h => h.language === 'English' && SAFE(h)), ...recent.filter(h => !(h.language === 'English' && SAFE(h)))].map(h => h.id);
  const categories: WallCategory[] = HOOK_CATEGORIES.map(c => { const top = hooksFor(c.id)[0]; return { id: c.id, label: c.label, count: hooksFor(c.id).length, image: top?.cover ?? '' }; })
    .sort((a, b) => b.count - a.count);
  const apps = new Set(hooks.map(h => h.brand)).size;
  const intro = <>
    <p className="roast-kicker">Free tool · Hook Roast</p>
    <h1 className="hk-title">Your hook,<br /><em>next to the ones that hit 1M.</em></h1>
    <p className="hk-stats"><b>{hooks.length}</b> app hooks<i>•</i><b>{viewsLabel(median(hooks.map(h => h.views)) ?? 0)}</b> median views<i>•</i><b>{apps}</b> apps<i>•</i>read {short(HOOK_BASE.checkedAt)}</p>
  </>;
  return <main className="roast-page hk-page">
    <JsonLd nodes={[
      { '@type': 'WebApplication', name: 'Hook Roast', description, url: ORIGIN + '/tools/hook-roast', applicationCategory: 'BusinessApplication', operatingSystem: 'Web browser', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Tools', path: '/tools' }, { name: 'Hook Roast', path: '/tools/hook-roast' }]),
    ]} />
    <HookRoast roster={roastRoster()} categories={categories} wall={wall} month={month} intro={intro} />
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

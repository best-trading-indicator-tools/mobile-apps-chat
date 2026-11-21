import 'server-only';
import { parseStoreUrl } from '../app-profile';
import { regionalPriceMedian } from '../paywall-reference';
import { GALLERY_NICHES } from '../seo/paywall-library';
import { creditsFor, LOCALIZATION_EVIDENCE, PRICING, storeLocalization } from './localization';
import { loadStorefronts } from './storefronts';

const REGIONS = ['US', 'Europe', 'APAC', 'LATAM', 'MEA'];
export const LOCAL_PRICING_NICHES = GALLERY_NICHES.filter(n => n.id !== 'saas').map(n => n.id) as [string, ...string[]];

/**
 * The MCP twin of the roasts' localization strip: an app across App Store storefronts (listing
 * language, screenshot set, ratings, the same in-app purchase vs its US price in local Big Macs),
 * and the 2026 regional median subscription prices for a category. Code only, no model call; the
 * AI read of screenshot languages stays on the website.
 */
export async function localPricingCheck(input: { url?: string; niche?: string }, signal?: AbortSignal) {
  const out: Record<string, unknown> = {
    website: { appStoreRoast: 'https://gimmethesauce.com/tools/app-store-roast', paywallRoast: 'https://gimmethesauce.com/tools/paywall-roast' },
    method: 'Store rows come from Apple’s lookup per storefront and its public pages. Description language is detected by code; a different screenshot-1 file means an own screenshot set (its language is read by AI only on the website). Prices compare one in-app purchase whose name appears exactly once in both the US list and the local list; no unambiguous match means no comparison. “Big Macs” = the price divided by the local Big Mac price; above 1.25× the US count, locals pay more in real terms. Regional medians are copied from the dated 2026 iOS benchmark (European prices include VAT); the country-to-region mapping is Sauce’s.',
    anchors: { fx: { date: PRICING.fx.date, source: PRICING.fx.source }, bigMac: { date: PRICING.bigMac.date, source: PRICING.bigMac.source }, netflix: { checkedAt: PRICING.netflix.checkedAt, source: PRICING.netflix.source } },
    evidence: LOCALIZATION_EVIDENCE,
    rules: 'Quote prices, ratios and counts exactly as returned. These are observations and dated anchors, not proof that localizing or a price change lifts revenue for this app; propose a per-country test with revenue per viewer as the metric.',
  };
  if (input.niche) {
    out.regionalMedians = Object.fromEntries(['week', 'month', 'year'].map(plan => [plan, Object.fromEntries(REGIONS.map(r => {
      const m = regionalPriceMedian(input.niche!, plan, r); return [r, m ? { usd: m.value, category: m.category } : null];
    }))]));
  }
  if (input.url) {
    const link = parseStoreUrl(input.url);
    if (link.platform !== 'apple') throw new Error('Only App Store links (apps.apple.com) can be checked across storefronts.');
    const s = await loadStorefronts(link.appId, link.country, null, AbortSignal.any([signal ?? new AbortController().signal, AbortSignal.timeout(25_000)]), { shots: false });
    const { localization, facts } = storeLocalization(link.country, s.fronts, s.appLangs, new Date().toISOString());
    out.app = { rows: localization.rows.map(r => { const row: Partial<typeof r> = { ...r }; delete row.flag; return row; }), summary: localization.summary, localizeFirst: localization.priority ?? [], facts, priceItem: localization.anchor ?? 'no unambiguous in-app purchase to compare', appLanguages: s.appLangs, sources: creditsFor(true) };
  }
  if (!input.url && !input.niche) out.hint = 'Pass an App Store url, a paywall category (niche), or both.';
  return out;
}

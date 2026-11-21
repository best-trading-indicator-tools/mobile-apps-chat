// Localization and local pricing for the free roasts. Pure helpers (language detection, price
// parsing, purchasing-power math, the rows the page shows) are exported for tests; the store I/O
// at the bottom is server-only by import of its callers. Every number shown is computed here from
// Apple's storefront data and the dated anchors in content/research/localized-pricing-benchmarks.json.
import benchmarks from '../../../content/research/localized-pricing-benchmarks.json';
import type { RoastLocale, RoastLocalization } from './types';

export const PRICING = benchmarks;
type Market = { country: string; name: string; lang: string; currency: string; region: Region };
export type Region = 'US' | 'Europe' | 'APAC' | 'LATAM' | 'MEA' | 'Other';
export const MARKETS: Market[] = [
  { country: 'us', name: 'United States', lang: 'en', currency: 'USD', region: 'US' },
  { country: 'gb', name: 'United Kingdom', lang: 'en', currency: 'GBP', region: 'Europe' },
  { country: 'fr', name: 'France', lang: 'fr', currency: 'EUR', region: 'Europe' },
  { country: 'de', name: 'Germany', lang: 'de', currency: 'EUR', region: 'Europe' },
  { country: 'es', name: 'Spain', lang: 'es', currency: 'EUR', region: 'Europe' },
  { country: 'it', name: 'Italy', lang: 'it', currency: 'EUR', region: 'Europe' },
  { country: 'br', name: 'Brazil', lang: 'pt', currency: 'BRL', region: 'LATAM' },
  { country: 'mx', name: 'Mexico', lang: 'es', currency: 'MXN', region: 'LATAM' },
  { country: 'jp', name: 'Japan', lang: 'ja', currency: 'JPY', region: 'APAC' },
  { country: 'kr', name: 'South Korea', lang: 'ko', currency: 'KRW', region: 'APAC' },
];
/** Storefronts the App Store Roast reads (lookup) and the ones whose page it fetches for in-app prices. */
export const STORE_MARKETS = ['us', 'gb', 'fr', 'de', 'es', 'br', 'jp', 'kr'];
export const PRICE_MARKETS = ['us', 'fr', 'de', 'br', 'jp', 'kr'];
export const market = (country: string) => MARKETS.find(m => m.country === country.toLowerCase());
export const LANGUAGE_NAME: Record<string, string> = { en: 'English', fr: 'French', de: 'German', es: 'Spanish', pt: 'Portuguese', it: 'Italian', ja: 'Japanese', ko: 'Korean', zh: 'Chinese', ru: 'Russian', ar: 'Arabic', tr: 'Turkish', nl: 'Dutch', pl: 'Polish', hi: 'Hindi' };
export const flag = (country: string) => country.length === 2 ? String.fromCodePoint(...[...country.toUpperCase()].map(c => 0x1f1a5 + c.charCodeAt(0))) : '🇪🇺';

const WORDS: Record<string, string[]> = {
  en: ['the', 'and', 'your', 'you', 'with', 'for', 'our', 'this', 'from', 'are', 'will', 'get', 'track', 'free'],
  fr: ['les', 'des', 'et', 'vous', 'votre', 'pour', 'avec', 'une', 'est', 'dans', 'sur', 'qui', 'aux', 'vos', 'plus', 'le'],
  de: ['der', 'die', 'das', 'und', 'sie', 'ihre', 'mit', 'für', 'ein', 'eine', 'ist', 'nicht', 'auf', 'dich', 'deine', 'dein', 'zu'],
  es: ['el', 'los', 'las', 'y', 'para', 'con', 'tu', 'tus', 'una', 'del', 'que', 'por', 'más', 'cómo', 'aprende', 'es'],
  pt: ['os', 'para', 'com', 'seu', 'sua', 'uma', 'é', 'do', 'da', 'não', 'você', 'seus', 'mais', 'como', 'no', 'na', 'aprenda'],
  it: ['il', 'gli', 'per', 'con', 'tuo', 'tua', 'una', 'è', 'del', 'della', 'che', 'non', 'più', 'come', 'di', 'impara'],
};
/** Language of a store text: script first, then distinctive function words. null when unsure. */
export function detectLanguage(text: string): string | null {
  const t = text.slice(0, 1500);
  const count = (re: RegExp) => (t.match(re) ?? []).length;
  const letters = count(/\p{L}/gu) || 1;
  if (count(/[぀-ヿ]/g) / letters > 0.05) return 'ja';
  if (count(/[가-힯]/g) / letters > 0.1) return 'ko';
  if (count(/[一-鿿]/g) / letters > 0.2) return 'zh';
  if (count(/[Ѐ-ӿ]/g) / letters > 0.3) return 'ru';
  if (count(/[؀-ۿ]/g) / letters > 0.3) return 'ar';
  const words = t.toLowerCase().match(/\p{L}+/gu) ?? [];
  if (words.length < 12) return null;
  const scores = Object.entries(WORDS).map(([lang, list]) => [lang, words.filter(w => list.includes(w)).length] as const).sort((a, b) => b[1] - a[1]);
  const [best, second] = scores;
  return best[1] >= 4 && best[1] >= second[1] * 1.4 ? best[0] : null;
}

/** "34,99 €", "¥4,500", "￦44,000", "R$ 149,90", "$599.00", "£24.99" → amount. Zero-decimal currencies keep thousands commas. */
export function parsePrice(text: string, currency?: string): number | null {
  const raw = text.replace(/ /g, ' ').replace(/[^\d.,]/g, '');
  if (!raw || !/\d/.test(raw)) return null;
  let n: string;
  if (currency === 'JPY' || currency === 'KRW') n = raw.replace(/[.,]/g, '');
  else if (/[.,]\d{2}$/.test(raw)) n = raw.slice(0, -3).replace(/[.,]/g, '') + '.' + raw.slice(-2);
  else n = raw.replace(/[.,](?=\d{3}(\D|$))/g, '').replace(',', '.');
  const v = Number(n);
  return Number.isFinite(v) && v > 0 ? v : null;
}
const MONEY = /(?:R\$|MX\$|US\$|CA\$|A\$|[$€£¥₩￦₹₺])\s?\d(?:[\d.,\s]*\d)?|\d(?:[\d.,\s]*\d)?\s?(?:€|£|zł|kr|₺|円|원)/g;
/**
 * The recurring amount in a plan's price text as read from a paywall: "$0 for 3 months, then
 * $12.99 / month" → 12.99. The last non-zero money token wins; a bare number counts only when
 * it is the whole text.
 */
const THEN = /\b(?:then|after|afterwards|puis|ensuite|depois|después|luego|danach|dann|poi|dopo)\b/i;
/**
 * The recurring price in a plan's text as read from a paywall: the first amount after "then"
 * ("$0 for 3 months, then $12.99 / month" → 12.99), else the first non-zero amount
 * ("$79.99/yr. ($6.67/mo.)" → 79.99). A bare number counts only when it is the whole text.
 */
function planToken(text: string, currency: string): { raw: string; value: number } | null {
  const tokens = [...text.matchAll(MONEY)].map(m => ({ raw: m[0].trim(), at: m.index ?? 0, value: parsePrice(m[0].trim(), currency) ?? 0 })).filter(t => t.value > 0);
  const then = THEN.exec(text);
  const pick = (then && tokens.find(t => t.at > then.index)) || tokens[0];
  if (pick) return { raw: pick.raw, value: pick.value };
  const bare = /^\s*[\d.,\s]+\s*$/.test(text) ? parsePrice(text, currency) : null;
  return bare ? { raw: text.trim(), value: bare } : null;
}
export const planAmount = (text: string, currency: string) => planToken(text, currency)?.value ?? null;
/** The amount as printed, for display ("R$ 23,90"). */
export const planAmountText = (text: string, currency: string) => planToken(text, currency)?.raw ?? text.slice(0, 24);
const SYMBOLS: [RegExp, string][] = [[/R\$/, 'BRL'], [/MX\$|MXN/, 'MXN'], [/€|EUR/, 'EUR'], [/£|GBP/, 'GBP'], [/[¥￥]|JPY|円/, 'JPY'], [/[₩￦]|KRW|원/, 'KRW'], [/₹|INR/, 'INR'], [/₺|TRY/, 'TRY'], [/CA\$|CAD/, 'CAD'], [/A\$|AUD/, 'AUD'], [/CHF/, 'CHF'], [/\$|USD/, 'USD']];
export const currencyOf = (text: string) => SYMBOLS.find(([re]) => re.test(text))?.[1] ?? null;

const rates = PRICING.fx.rates as Record<string, number>;
/** Amount in USD through the dated ECB euro reference rates. */
export function toUsd(amount: number, currency: string): number | null {
  if (currency === 'USD') return amount;
  const perEur = currency === 'EUR' ? 1 : rates[currency];
  return perEur ? amount / perEur * rates.USD : null;
}
type BigMac = { local: number; currency: string; name: string };
const bigMacs = PRICING.bigMac.prices as Record<string, BigMac>;
const netflix = PRICING.netflix.prices as Record<string, { currency: string; monthly: number }>;
/** The Big Mac row for a storefront, or for a currency when the country is unknown (EUR → Euro area). */
export function bigMacFor(country: string | null, currency: string): BigMac | null {
  if (country && bigMacs[country]?.currency === currency) return bigMacs[country];
  return Object.values(bigMacs).find(b => b.currency === currency) ?? null;
}
const round = (n: number, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

/**
 * Purchasing power check: how many local Big Macs the price costs, against the same price
 * in the US. FX cancels out, so the ratio does not depend on the exchange rate. 1.0 = the same
 * burden as in the US; above 1.25 locals pay more in burgers, below 0.8 less.
 */
export function affordability(local: number, currency: string, country: string | null, usPrice: number | null) {
  const mac = bigMacFor(country, currency), us = bigMacs.us;
  if (!mac) return null;
  const count = local / mac.local;
  const parity = usPrice ? count / (usPrice / us.local) : null;
  const verdict = parity === null ? null : parity >= 1.25 ? 'pricier' as const : parity <= 0.8 ? 'cheaper' as const : 'parity' as const;
  const nf = country && netflix[country]?.currency === currency ? local / netflix[country].monthly : null;
  return { bigMacs: round(count), usBigMacs: usPrice ? round(usPrice / us.local) : null, parity: parity === null ? null : round(parity, 2), verdict, netflix: nf === null ? null : round(nf), macPlace: mac.name };
}

export type Iap = { name: string; price: string };
/** In-app purchases from a storefront page in any language: the dd whose items are name/price pairs. */
export function parseIaps(html: string): Iap[] {
  const out: Iap[] = [];
  for (const m of html.matchAll(/<div class="text-pair[^"]*"><span>([^<]{1,80})<\/span>\s*<span>([^<]{1,30})<\/span>/g)) {
    const name = m[1].replace(/&amp;/g, '&').trim(), price = m[2].replace(/&nbsp;/g, ' ').trim();
    if (/\d/.test(price) && currencyOf(price) !== null) out.push({ name, price });
  }
  return out.slice(0, 10);
}
/**
 * The same product in two storefronts: a name listed exactly once in both lists (Apple shows
 * up to ten in-app purchases, and several plans often share one name). Among those, the one that
 * costs most at home. null when no name is unambiguous: then prices are not compared.
 */
export function matchIap(home: Iap[], other: Iap[], currency = 'USD'): { home: Iap; other: Iap } | null {
  const once = (list: Iap[], name: string) => list.filter(i => i.name === name).length === 1;
  const pairs = home.filter(i => once(home, i.name) && once(other, i.name)).map(i => ({ home: i, other: other.find(o => o.name === i.name)! }));
  return pairs.sort((a, b) => (parsePrice(b.home.price, currency) ?? 0) - (parsePrice(a.home.price, currency) ?? 0))[0] ?? null;
}

/** Region medians from table D apply to these storefront regions; the country-to-region mapping is ours. */
export const regionOfCurrency = (currency: string): Region => ({ USD: 'US', EUR: 'Europe', GBP: 'Europe', CHF: 'Europe', JPY: 'APAC', KRW: 'APAC', AUD: 'APAC', INR: 'APAC', BRL: 'LATAM', MXN: 'LATAM', TRY: 'Other' } as Record<string, Region>)[currency] ?? 'Other';

/** One storefront as Apple's lookup and page expose it. */
export type Storefront = {
  country: string; available: boolean; name?: string; description?: string; shot?: string; rating?: number; ratings?: number;
  iaps?: Iap[]; pageRead?: boolean; shotLang?: string | null;
};
const shotKey = (url?: string) => url ? url.replace(/\/[^/]*\d+x\d+[^/]*$/, '') : '';

/** The localization rows the page shows and the facts the roast may quote. Pure. */
export function storeLocalization(home: string, fronts: Storefront[], appLangs: string[], checkedAt: string): { localization: RoastLocalization; facts: string[] } {
  const base = fronts.find(f => f.country === home);
  const us = fronts.find(f => f.country === 'us');
  const usList = us?.iaps ?? [];
  const names = new Set<string>();
  const rows: RoastLocale[] = [];
  for (const f of fronts) {
    const m = market(f.country);
    if (!m) continue;
    const row: RoastLocale = { country: f.country, flag: flag(f.country), name: m.name, lang: m.lang, listing: 'unknown', shots: 'unknown' };
    if (!f.available) { rows.push({ ...row, listing: 'unavailable', shots: 'none' }); continue; }
    const descLang = f.description ? detectLanguage(f.description) : null;
    row.listing = f.country === home ? 'home' : descLang === null ? 'unknown' : descLang === m.lang ? (m.lang === 'en' ? 'native' : 'translated') : 'untranslated';
    if (descLang) row.listingLang = descLang;
    row.appSpeaks = appLangs.length ? appLangs.includes(m.lang) : undefined;
    const same = f.country !== home && !!f.shot && shotKey(f.shot) === shotKey(base?.shot);
    row.shots = !f.shot ? 'none' : f.country === home ? 'home' : same ? 'same' : f.shotLang ? (f.shotLang === m.lang ? 'translated' : 'own') : 'own';
    if (f.shotLang) row.shotLang = f.shotLang;
    if (f.ratings) { row.ratings = f.ratings; row.rating = f.rating ? round(f.rating) : undefined; }
    const pair = f.country !== 'us' && f.iaps?.length && usList.length ? matchIap(usList, f.iaps) : null;
    const amount = pair ? parsePrice(pair.other.price, m.currency) : null, usPrice = pair ? parsePrice(pair.home.price, 'USD') : null;
    const usd = amount ? toUsd(amount, m.currency) : null;
    // Apple's price equalization keeps one product within a few times its US price; a wider gap means two different products.
    if (pair && amount && usPrice && usd !== null && usd / usPrice > 0.2 && usd / usPrice < 4) {
      const a = affordability(amount, m.currency, f.country, usPrice);
      if (a) { names.add(pair.home.name); row.price = { local: pair.other.price, usd: round(usd, 2), bigMacs: a.bigMacs, usBigMacs: a.usBigMacs ?? undefined, usPrice: pair.home.price, item: pair.home.name, parity: a.parity ?? undefined, verdict: a.verdict ?? undefined, netflix: a.netflix ?? undefined, vsUs: round(usd / usPrice, 2) }; }
    }
    rows.push(row);
  }
  const foreign = rows.filter(r => r.lang !== 'en' && r.listing !== 'unavailable' && r.listing !== 'home' && r.listing !== 'unknown');
  const translated = foreign.filter(r => r.listing === 'translated');
  const shotRows = rows.filter(r => r.lang !== 'en' && r.shots !== 'home' && r.shots !== 'none' && r.shots !== 'unknown');
  const speaks = foreign.filter(r => r.appSpeaks && r.listing === 'untranslated');
  const priced = rows.filter(r => r.price?.parity !== undefined && r.country !== 'us');
  const usRow = rows.find(r => r.country === 'us'), baseItem = priced[0]?.price;
  if (usRow && baseItem?.usPrice && [...names].length === 1) usRow.baseline = `${baseItem.usPrice} · “${baseItem.item}”`;
  const facts = [
    foreign.length ? `${translated.length} of ${foreign.length} non-English storefronts checked show a description in the local language (${foreign.map(r => `${r.country.toUpperCase()}: ${r.listing === 'translated' ? 'translated' : `in ${LANGUAGE_NAME[r.listingLang ?? ''] ?? 'another language'}`}`).join(', ')}).` : '',
    shotRows.length ? `Screenshot 1 in local-language storefronts: ${shotRows.map(r => `${r.country.toUpperCase()} ${r.shots === 'same' ? 'same as home' : r.shots === 'translated' ? 'translated' : 'own set, not in the local language'}`).join(', ')}.` : '',
    speaks.length ? `The app itself supports ${speaks.map(r => LANGUAGE_NAME[r.lang]).join(', ')}, but those store pages are not translated.` : '',
    ...priced.map(r => `${r.name}: in-app purchase “${r.price!.item}” costs ${r.price!.local} (≈ $${r.price!.usd.toFixed(2)}; ${r.price!.usPrice} in the US), ${r.price!.bigMacs} local Big Macs vs ${r.price!.usBigMacs} in the US: ${r.price!.parity}× the US burden${r.price!.verdict === 'pricier' ? ', pricier for local wallets' : r.price!.verdict === 'cheaper' ? ', cheaper for local wallets' : ', close to parity'}.`),
  ].filter(Boolean);
  const pricier = priced.filter(r => r.price!.verdict === 'pricier').map(r => r.name);
  // Where to localize first: what each non-English storefront still lacks, most existing ratings first.
  const priority = foreign.map(r => {
    const noDesc = r.listing === 'untranslated', noShots = r.shots === 'same' || (r.shots === 'own' && !!r.shotLang && r.shotLang !== r.lang);
    return noDesc || noShots ? { country: r.country, name: r.name, flag: r.flag, ratings: r.ratings ?? 0, missing: noDesc && noShots ? 'both' as const : noDesc ? 'description' as const : 'screenshots' as const } : null;
  }).filter((p): p is NonNullable<typeof p> => !!p && p.ratings > 0).sort((a, b) => b.ratings - a.ratings).slice(0, 4);
  if (priority.length) facts.push(`Storefronts still to localize, most existing ratings first: ${priority.map(p => `${p.name} (${p.ratings.toLocaleString('en-US')} ratings; missing ${p.missing === 'both' ? 'description and screenshots' : p.missing})`).join(', ')}.`);
  const summary = [
    foreign.length ? `${translated.length}/${foreign.length} descriptions translated` : '',
    shotRows.some(r => r.shotLang) ? `${shotRows.filter(r => r.shots === 'translated').length}/${shotRows.length} screenshot sets translated` : '',
    speaks.length ? `the app already speaks ${speaks.length} of those languages` : '',
    pricier.length ? `pricier than the US for local wallets in ${pricier.join(', ')}` : priced.length ? 'prices near or below US purchasing power' : '',
  ].filter(Boolean);
  return {
    facts,
    localization: { kind: 'store', title: 'Localization and local prices', rows, summary, anchor: names.size ? `the same in-app purchase in each store (${[...names].map(n => `“${n}”`).join(', ')}), against its US price` : undefined, checkedAt,
      credits: creditsFor(priced.length > 0), ...(priority.length ? { priority } : {}) },
  };
}

export function creditsFor(prices: boolean) {
  return [
    { label: 'Apple App Store storefronts, read today', url: 'https://apps.apple.com' },
    ...(prices ? [
      { label: `Big Mac index, ${PRICING.bigMac.date.slice(0, 7)} (The Economist)`, url: PRICING.bigMac.url },
      { label: `Netflix Standard prices, checked ${PRICING.netflix.checkedAt}`, url: PRICING.netflix.url },
      { label: `ECB reference rates, ${PRICING.fx.date}`, url: PRICING.fx.url },
    ] : []),
  ];
}

/** What the knowledge base supports about localizing paywalls and prices (checked 2026-11-21). */
export const LOCALIZATION_EVIDENCE = [
  { text: 'Of A/B tests that changed localization, 62% raised LTV and 45% raised conversion: the best win rate of any change, yet most did not lift conversion.', who: 'Adapty, State of In-App Subscriptions 2026 (vendor test outcomes)', url: 'https://adapty.io/state-of-in-app-subscriptions-report/' },
  { text: 'Localized paywalls converted 27% better on average than untranslated ones, in a vendor aggregate without a stated method.', who: 'Kirill Potekhin (Adapty), via Growth Gems', url: 'https://www.youtube.com/watch?v=h2z6RbZER6k&t=321s' },
  { text: 'No controlled test in the library isolates a country price cut. Test it per market and watch revenue per viewer, not conversion alone.', who: 'Sauce knowledge check', url: undefined },
];

/** Paywall locales read from screenshots: language, currency, a plan price vs the regional median and local wallets. Pure. */
export function paywallLocale(read: { language: string | null; currency: string | null; plan?: { period: string; price: string | null } }, usPrice: number | null, median: { region: string; value: number; label: string } | null): RoastLocale | null {
  if (!read.currency && !read.language) return null;
  const cur = read.currency ?? '';
  const m = MARKETS.find(x => x.currency === cur && (cur !== 'EUR' || x.lang === read.language)) ?? (cur === 'EUR' ? null : MARKETS.find(x => x.currency === cur));
  const country = cur === 'EUR' ? (m?.country ?? 'eu') : m?.country ?? '';
  const row: RoastLocale = { country: country || (read.language ?? '?'), flag: country ? flag(country) : '🌐', name: m?.name ?? (cur === 'EUR' ? 'Euro area' : cur || 'Unknown market'), lang: m?.lang ?? read.language ?? '',
    listing: read.language ? (m && read.language === m.lang ? (m.lang === 'en' ? 'native' : 'translated') : m ? 'untranslated' : 'unknown') : 'unknown', listingLang: read.language ?? undefined, shots: 'unknown', currency: cur || undefined };
  const amount = read.plan?.price && cur ? planAmount(read.plan.price, cur) : null;
  if (amount && cur) {
    const usd = toUsd(amount, cur), a = affordability(amount, cur, m?.country ?? null, usPrice);
    if (usd !== null) row.price = { local: planAmountText(read.plan!.price!, cur), usd: round(usd, 2), bigMacs: a?.bigMacs ?? 0, parity: a?.parity ?? undefined, verdict: a?.verdict ?? undefined, netflix: a?.netflix ?? undefined, plan: read.plan!.period,
      median: median ? { region: median.region, value: median.value, label: median.label, gap: Math.round((usd / median.value - 1) * 100) } : undefined };
  }
  return row;
}

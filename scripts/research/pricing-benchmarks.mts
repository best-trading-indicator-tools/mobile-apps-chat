// Refreshes content/research/localized-pricing-benchmarks.json: euro reference FX rates (ECB),
// the latest Big Mac index rows (The Economist) and Netflix Standard monthly prices per country
// (Netflix Help Center). The roasts read only this dated file at runtime, never these sites.
// Run: node --import tsx scripts/research/pricing-benchmarks.mts [--check]
import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../../content/research/localized-pricing-benchmarks.json', import.meta.url);
const MARKETS = ['us', 'gb', 'fr', 'de', 'es', 'it', 'br', 'mx', 'jp', 'kr'] as const;
const CURRENCY: Record<string, string> = { us: 'USD', gb: 'GBP', fr: 'EUR', de: 'EUR', es: 'EUR', it: 'EUR', br: 'BRL', mx: 'MXN', jp: 'JPY', kr: 'KRW' };
const BIG_MAC: Record<string, string> = { us: 'USA', gb: 'GBR', fr: 'EUZ', de: 'EUZ', es: 'EUZ', it: 'EUZ', br: 'BRA', mx: 'MEX', jp: 'JPN', kr: 'KOR' };
const UA = { 'User-Agent': 'Mozilla/5.0 (compatible; SauceResearch/1.0)' };

async function text(url: string) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.text();
}

async function ecb() {
  const xml = await text('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml');
  const date = /time=['"](\d{4}-\d{2}-\d{2})['"]/.exec(xml)?.[1];
  const rates: Record<string, number> = { EUR: 1 };
  for (const m of xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)) rates[m[1]] = Number(m[2]);
  if (!date || !rates.USD) throw new Error('ECB file had no date or USD rate.');
  return { date, rates };
}

async function bigMac() {
  const csv = await text('https://raw.githubusercontent.com/TheEconomist/big-mac-data/master/output-data/big-mac-full-index.csv');
  const [head, ...lines] = csv.trim().split('\n');
  const cols = head.split(',');
  const rows = lines.map(l => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v])));
  const date = rows.map(r => r.date).sort().at(-1)!;
  const prices: Record<string, { iso3: string; name: string; currency: string; local: number }> = {};
  for (const [country, iso3] of Object.entries(BIG_MAC)) {
    const r = rows.find(x => x.date === date && x.iso_a3 === iso3);
    if (!r) throw new Error(`Big Mac index ${date} has no ${iso3} row.`);
    prices[country] = { iso3, name: r.name, currency: r.currency_code, local: Number(r.local_price) };
  }
  return { date, prices };
}

/** "Standard: $19.99 / month", "Standard: 14.99€ / month", "Standard: R$ 44,90 / mês"… */
export function netflixStandard(html: string): number | null {
  const plain = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');
  const m = /\bStandard\s*:\s*([^/]{1,24}?)\s*\/\s*\w+/.exec(plain.replace(/Standard with ads\s*:[^/]+\/\s*\w+/g, ' '));
  if (!m) return null;
  const digits = m[1].replace(/[^\d.,]/g, '');
  const n = /,\d{2}$/.test(digits) ? Number(digits.replace(/\./g, '').replace(',', '.')) : Number(digits.replace(/,/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}

async function netflix() {
  const prices: Record<string, { currency: string; monthly: number }> = {};
  for (const c of MARKETS) {
    const monthly = netflixStandard(await text(`https://help.netflix.com/en/node/24926/${c}`));
    if (monthly) prices[c] = { currency: CURRENCY[c], monthly };
    else console.warn(`Netflix: no Standard price read for ${c}; left out.`);
    await new Promise(r => setTimeout(r, 400));
  }
  return prices;
}

const check = process.argv.includes('--check');
const [fx, mac, nf] = await Promise.all([ecb(), bigMac(), netflix()]);
const today = new Date().toISOString().slice(0, 10);
const data = {
  version: 1,
  checkedAt: today,
  markets: MARKETS.map(c => ({ country: c, currency: CURRENCY[c] })),
  fx: { source: 'European Central Bank euro foreign exchange reference rates', url: 'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html', date: fx.date, base: 'EUR',
    rates: Object.fromEntries(['USD', 'GBP', 'BRL', 'MXN', 'JPY', 'KRW', 'INR', 'CAD', 'AUD', 'CHF', 'TRY', 'PLN', 'SEK'].filter(k => fx.rates[k]).map(k => [k, fx.rates[k]])) },
  bigMac: { source: 'The Economist, Big Mac index (local price of a Big Mac)', url: 'https://github.com/TheEconomist/big-mac-data', date: mac.date,
    note: 'The index has one Euro area row: France, Germany, Spain and Italy use it.', prices: mac.prices },
  netflix: { source: 'Netflix Help Center, Plans and Pricing (Standard plan, monthly)', url: 'https://help.netflix.com/en/node/24926', checkedAt: today, prices: nf },
  limits: 'Big Mac and Netflix are purchasing-power anchors, not benchmarks for app prices. FX is one day’s ECB reference rate. App Store prices include VAT where the storefront does.',
};
if (check) {
  const old = JSON.parse(await readFile(OUT, 'utf8'));
  console.log(JSON.stringify({ fx: [old.fx.date, data.fx.date], bigMac: [old.bigMac.date, data.bigMac.date], netflix: Object.keys(data.netflix.prices).length }));
} else {
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`Wrote ${OUT.pathname}: FX ${fx.date}, Big Mac ${mac.date}, Netflix ${Object.keys(nf).length} markets.`);
}

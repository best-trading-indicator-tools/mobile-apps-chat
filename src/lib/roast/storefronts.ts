import 'server-only';
import { get, put } from '@vercel/blob';
import type { ImageAttachment } from '../chat-types';
import { boundedFetch } from '../store-import';
import { freeAllowanceDay } from '../free-allowance';
import { arr, num, obj, str } from './clean';
import { callCost, estimateTokens, roastJson, type RoastModel } from './llm';
import { parseIaps, PRICE_MARKETS, STORE_MARKETS, type Storefront } from './localization';

// One app across storefronts: Apple's lookup per country (title, description, first screenshot,
// ratings) and, for a few markets, the public page for in-app purchase prices. Cached per app
// per day so a second roast of the same app (App Store or Paywall) costs no extra fetch.
type Cache = { version: 1; day: string; appId: string; home: string; fronts: Storefront[]; appLangs: string[]; read: boolean };
const memory = new Map<string, Cache>();
const path = (appId: string, home: string, day: string) => `roast-cache/v1/storefronts/${appId}-${home}-${day}.json`;
async function readCache(p: string): Promise<Cache | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return memory.get(p) ?? null;
  try {
    const r = await get(p, { access: 'private', useCache: false, abortSignal: AbortSignal.timeout(4000) });
    if (!r || r.statusCode !== 200 || r.blob.size > 200_000) return null;
    const v = await new Response(r.stream).json() as Cache;
    return v?.version === 1 && Array.isArray(v.fronts) ? v : null;
  } catch { return null; }
}
async function writeCache(p: string, value: Cache) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) { memory.set(p, value); return; }
  try { await put(p, JSON.stringify(value), { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', abortSignal: AbortSignal.timeout(5000) }); }
  catch { /* Next roast rebuilds it. */ }
}

const decode = (r: { bytes: Uint8Array }) => new TextDecoder().decode(r.bytes);
/** Apple rate-limits bursts of page loads: one retry after a short pause. */
async function fetchText(url: string, signal: AbortSignal): Promise<string | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try { return decode(await boundedFetch(url, AbortSignal.any([signal, AbortSignal.timeout(9000)]), 'listing')); }
    catch { if (signal.aborted) return null; await new Promise(r => setTimeout(r, 700)); }
  }
  return null;
}

async function front(appId: string, country: string, page: boolean | string, signal: AbortSignal): Promise<Storefront & { langs?: string[] }> {
  const [lookup, html] = await Promise.all([
    fetchText(`https://itunes.apple.com/lookup?id=${appId}&country=${country}&entity=software`, signal),
    typeof page === 'string' ? Promise.resolve(page || null) : page ? fetchText(`https://apps.apple.com/${country}/app/id${appId}`, signal) : Promise.resolve(null),
  ]);
  let app: Record<string, unknown> | undefined;
  try { app = arr(obj(JSON.parse(lookup ?? '{}')).results).map(obj).find(a => String(a.trackId) === appId); } catch { /* unreadable lookup */ }
  if (!app) return { country, available: lookup !== null ? false : true, pageRead: false };
  const shots = arr(app.screenshotUrls).filter((s): s is string => typeof s === 'string');
  return {
    country, available: true, name: str(app.trackName, 120), description: str(app.description, 1500), shot: shots[0],
    rating: num(app.averageUserRating) ?? undefined, ratings: num(app.userRatingCount) ?? undefined,
    iaps: html ? parseIaps(html) : undefined, pageRead: !!html,
    langs: arr(app.languageCodesISO2A).map(l => String(l).toLowerCase()),
  };
}

/** Storefront data for one app. `read()` adds the AI read of each distinct screenshot 1's language (once a day). */
export async function loadStorefronts(appId: string, home: string, model: RoastModel | null, signal: AbortSignal, opts: { prices?: boolean; shots?: boolean; homeHtml?: string } = {}) {
  const day = freeAllowanceDay(), p = path(appId, home, day);
  const cached = await readCache(p);
  const markets = [home, ...STORE_MARKETS.filter(c => c !== home)];
  let base = cached;
  if (!base) {
    const got = await Promise.all(markets.map(c => front(appId, c, c === home && opts.homeHtml ? opts.homeHtml : opts.prices !== false && (PRICE_MARKETS.includes(c) || c === home), signal)));
    const langs = got.find(f => f.langs?.length)?.langs ?? [];
    base = { version: 1, day, appId, home, read: false, appLangs: langs, fronts: got.map(f => { const copy = { ...f }; delete copy.langs; return copy; }) };
    if (got.some(f => f.available && f.name)) await writeCache(p, base);
  }
  const distinct = [...new Map(base.fronts.filter(f => f.shot).map(f => [f.shot!.replace(/\/[^/]*\d+x\d+[^/]*$/, ''), f])).values()].slice(0, 8);
  const text = `Each image is the FIRST App Store screenshot of the same app in a different country store (${distinct.map((f, i) => `${i + 1}: ${f.country.toUpperCase()}`).join(', ')}). For each, give the ISO 639-1 language of its caption text, or null if it has no readable caption. Never guess from the country.
Return JSON {"shots":[{"index":1,"lang":"en"}]}`;
  const wantRead = !!model && opts.shots !== false && !base.read && distinct.length > 1;
  const cost = wantRead ? callCost(model!, estimateTokens(text, distinct.length), 300) : 0;
  const current = base;
  return {
    fronts: current.fronts, appLangs: current.appLangs, cost,
    read: async (): Promise<Storefront[]> => {
      if (!wantRead) return current.fronts;
      try {
        const images = (await Promise.all(distinct.map(async (f, i): Promise<ImageAttachment | null> => {
          try {
            const r = await boundedFetch(f.shot!.replace(/\/[^/]+$/, '/300x0w.jpg'), signal, 'asset');
            return { id: `loc-${i + 1}`, name: `Store ${f.country}`, mediaType: 'image/jpeg' as const, dataUrl: `data:image/jpeg;base64,${Buffer.from(r.bytes).toString('base64')}` };
          } catch { return null; }
        }))).filter((x): x is ImageAttachment => !!x);
        if (images.length !== distinct.length) return current.fronts;
        const reads = arr(obj(await roastJson(model!, { system: 'You read screenshot captions precisely and never guess.', text, images, maxOutputTokens: 300, signal })).shots).map(obj);
        const byKey = new Map(distinct.map((f, i) => [f.shot!.replace(/\/[^/]*\d+x\d+[^/]*$/, ''), reads.find(r => num(r.index) === i + 1)]));
        const fronts = current.fronts.map(f => {
          const r = f.shot ? byKey.get(f.shot.replace(/\/[^/]*\d+x\d+[^/]*$/, '')) : undefined;
          const lang = r && typeof r.lang === 'string' && /^[a-z]{2}$/.test(r.lang) ? r.lang : null;
          return { ...f, shotLang: lang };
        });
        await writeCache(p, { ...current, fronts, read: true });
        return fronts;
      } catch { return current.fronts; }
    },
  };
}

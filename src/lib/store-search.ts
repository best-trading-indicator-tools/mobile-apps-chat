import 'server-only';
import { load } from 'cheerio';
import { parseStoreUrl, storeAssetUrl, type StorePlatform } from './app-profile';
import { boundedFetch } from './store-import';
import type { StoreSearchApp, StoreSearchInput, StoreSearchResponse } from './store-search-types';

const text = (v: unknown, max = 160) => typeof v === 'string' ? v.trim().slice(0, max) : '';
const object = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {};

export function parseAppleSearch(raw: unknown, country: string): StoreSearchApp[] {
  const data = object(raw);
  if (!Array.isArray(data.results)) throw new Error('Unreadable App Store results.');
  const apps: StoreSearchApp[] = [];
  for (const value of data.results) {
    const app = object(value);
    if (app.kind !== 'software' || !text(app.trackName) || !/^\d{5,15}$/.test(String(app.trackId))) continue;
    const link = parseStoreUrl(`https://apps.apple.com/${country}/app/id${app.trackId}`);
    if (apps.some(a => a.appId === link.appId)) continue;
    apps.push({ ...link, name: text(app.trackName), developer: text(app.sellerName || app.artistName),
      icon: storeAssetUrl(app.artworkUrl100 || app.artworkUrl512), category: text(app.primaryGenreName) });
  }
  return apps.slice(0, 20);
}

export function parseGoogleSearch(html: string, country: string): StoreSearchApp[] {
  const $ = load(html); const apps: StoreSearchApp[] = [];
  // Both ordinary result cards and the featured exact-match card are public HTML.
  // Keep these selectors isolated: Play can change its markup independently of us.
  $('a[href*="/store/apps/details"]').each((_, element) => {
    try {
      const anchor = $(element);
      const link = parseStoreUrl(new URL(anchor.attr('href') || '', 'https://play.google.com').href, country);
      if (link.platform !== 'google' || apps.some(a => a.appId === link.appId)) return;
      const card = anchor.find('.DdYX5').length ? anchor : anchor.parent('.ipRz4');
      if (!card.length) return;
      const name = text(card.find('.DdYX5, .vWM94c').first().text() || anchor.attr('aria-label'));
      if (!name) return;
      apps.push({ ...link, name, developer: text(card.find('.wMUdtb, .LbQbAe').first().text()), category: '',
        icon: storeAssetUrl(card.find('img[alt="Thumbnail image"], img[alt="Icon image"]').first().attr('src')) });
    } catch { /* Ignore malformed/non-app links without fetching their destinations. */ }
  });
  if (!apps.length && !/No results found|We couldn.t find/i.test($('body').text())) throw new Error('Google Play search is temporarily unavailable.');
  return apps.slice(0, 20);
}

export function rankStoreApps(apps: StoreSearchApp[], query: string) {
  const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const term = normalize(query);
  const score = (app: StoreSearchApp) => {
    const name = normalize(app.name);
    return name === term ? 4 : name.startsWith(term + ' ') ? 3 : name.includes(term) ? 2 : 0;
  };
  return [...apps].sort((a, b) => score(b) - score(a)).slice(0, 20);
}

export async function searchStoreApps(input: StoreSearchInput, signal: AbortSignal, request: typeof fetch = fetch): Promise<StoreSearchResponse> {
  const stores: StorePlatform[] = input.store === 'all' ? ['apple', 'google'] : [input.store];
  const combined = AbortSignal.any([signal, AbortSignal.timeout(18_000)]);
  const responses = await Promise.allSettled(stores.map(async store => {
    const params = store === 'apple'
      ? new URLSearchParams({ term: input.query, entity: 'software', country: input.country, limit: '20' })
      : new URLSearchParams({ q: input.query, c: 'apps', hl: 'en', gl: input.country.toUpperCase() });
    const url = store === 'apple' ? `https://itunes.apple.com/search?${params}` : `https://play.google.com/store/search?${params}`;
    const response = await boundedFetch(url, combined, 'listing', request);
    const body = new TextDecoder().decode(response.bytes);
    return store === 'apple' ? parseAppleSearch(JSON.parse(body), input.country) : parseGoogleSearch(body, input.country);
  }));
  signal.throwIfAborted();
  const results: StoreSearchApp[] = []; const unavailable: StorePlatform[] = [];
  responses.forEach((response, i) => {
    if (response.status === 'fulfilled') results.push(...response.value);
    else unavailable.push(stores[i]);
  });
  return { results: rankStoreApps(results, input.query), unavailable };
}

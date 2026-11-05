import 'server-only';
import { load } from 'cheerio';
import { applePageMedia, googlePagePreviews, mergeStoreScreenshots } from './store-page-media';
import { cleanListing, parseStoreUrl, storeAssetUrl, type StoreListing } from './app-profile';

const USER_AGENT = 'Mozilla/5.0 (compatible; SauceAppProfile/1.0)';
export async function boundedFetch(url: string, signal: AbortSignal, kind: 'listing' | 'asset', request: typeof fetch = fetch): Promise<{ bytes: Uint8Array; contentType: string }> {
  const allowed = (value: string) => {
    if (kind === 'asset') return !!storeAssetUrl(value);
    try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && !u.port && ['itunes.apple.com', 'apps.apple.com', 'play.google.com'].includes(u.hostname); } catch { return false; }
  };
  let current = url;
  const max = kind === 'asset' ? 8_000_000 : 4_000_000;
  for (let redirect = 0; redirect < 3; redirect++) {
    if (!allowed(current)) throw new Error('Unsupported store address.');
    const res = await request(current, { signal, redirect: 'manual', cache: 'no-store', headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'en-US,en;q=0.9', Accept: kind === 'asset' ? 'image/png,image/jpeg,image/webp' : 'application/json,text/html' } });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = res.headers.get('location'); await res.body?.cancel();
      if (!location) throw new Error('The store redirected without a destination.');
      current = new URL(location, current).href; continue;
    }
    if (!res.ok || !res.body) throw new Error('This listing or image could not be fetched. Check the link and storefront, or try again later.');
    if (Number(res.headers.get('content-length')) > max) { await res.body.cancel(); throw new Error('The store response is too large to import.'); }
    const reader = res.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
    try {
      while (true) {
        const { done, value } = await reader.read(); if (done) break;
        size += value.byteLength; if (size > max) throw new Error('The store response is too large to import.');
        chunks.push(value);
      }
    } finally { await reader.cancel().catch(() => {}); }
    const bytes = new Uint8Array(size); let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    return { bytes, contentType: (res.headers.get('content-type') || '').split(';')[0].toLowerCase() };
  }
  throw new Error('Too many redirects from the store.');
}

function plain(html: string) { const $ = load(html); $('script,style').remove(); $('br').replaceWith('\n'); return $.text().trim(); }
function softwareJson(html: string): Record<string, unknown> {
  const $ = load(html); let result: Record<string, unknown> = {};
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const parsed = JSON.parse($(el).text());
      for (const item of Array.isArray(parsed) ? parsed : [parsed, ...(parsed['@graph'] || [])]) if (item?.['@type'] === 'SoftwareApplication') result = item;
    } catch { /* A broken optional schema block is not executable code. */ }
  });
  return result;
}
const str = (value: unknown) => typeof value === 'string' || typeof value === 'number' ? String(value) : '';

// Apple's lookup can omit an app that still has a public product page. Only
// accept structured data tied to the exact requested app and storefront.
export function parseApplePageListing(html: string, link: ReturnType<typeof parseStoreUrl>): StoreListing {
  const $ = load(html), app = softwareJson(html);
  const canonical = parseStoreUrl($('link[rel="canonical"]').attr('href'));
  if (canonical.platform !== 'apple' || canonical.appId !== link.appId || canonical.country !== link.country || !str(app.name) || !str(app.description) || $('h1').first().text().trim() !== str(app.name).trim()) {
    throw new Error('The public page did not identify the requested app.');
  }
  if (app.url && parseStoreUrl(app.url).appId !== link.appId) throw new Error('The public page describes a different app.');
  const category = $('dt').filter((_, el) => $(el).text().trim() === 'Category').next('dd').text().trim();
  if (!category || category.length > 100) throw new Error('The public page did not expose a category.');
  const author = app.author as Record<string, unknown> | undefined;
  const image = typeof app.image === 'string' ? app.image : '';
  const result = parseAppleListing({ results: [{ kind: 'software', trackId: link.appId,
    trackName: app.name, description: app.description, primaryGenreName: category,
    sellerName: author?.name, artworkUrl512: image,
  }] }, html, link);
  result.warnings.push('Apple’s lookup did not return this app. Details were read from its matching public App Store page.');
  return result;
}

export function parseAppleListing(raw: unknown, html: string, link: ReturnType<typeof parseStoreUrl>, now = new Date().toISOString()): StoreListing {
  const results = (raw as { results?: Record<string, unknown>[] })?.results;
  const app = results?.find(a => String(a.trackId) === link.appId && a.kind === 'software');
  if (!app) throw new Error('No app found in that App Store country. Check the link or try another storefront.');
  const $ = load(html);
  const purchases = $('dt').filter((_, el) => $(el).text().trim() === 'In-App Purchases').next('dd').find('li').map((_, el) => {
    const spans = $(el).find('span'); return spans.length >= 2 ? `${spans.first().text().trim()}: ${spans.last().text().trim()}` : '';
  }).get().filter(Boolean);
  const pageMedia = applePageMedia(html, link.appId);
  const screenshots = mergeStoreScreenshots(pageMedia.screenshots, ...[app.screenshotUrls, app.ipadScreenshotUrls, app.appletvScreenshotUrls].map(value => Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []));
  return cleanListing({ ...link, language: 'Store locale; English requested', fetchedAt: now, name: str(app.trackName), developer: str(app.sellerName || app.artistName), description: str(app.description), category: str(app.primaryGenreName), icon: app.artworkUrl512 || app.artworkUrl100, screenshots, previews: pageMedia.previews,
    downloadPrice: `${str(app.formattedPrice) || str(app.price) || 'Not exposed'}${app.currency ? ` (${app.currency})` : ''}`,
    purchases, pricingNote: 'Download price and publicly listed in-app purchases only. Offers may differ by user, region or date. Billing periods, active trials and the live paywall require confirmation.',
    rating: app.averageUserRating ? `${app.averageUserRating}/5 (${app.userRatingCount} ratings)` : '', version: str(app.version),
    warnings: [...(!screenshots.length ? ['No screenshots were exposed by this lookup. You can still upload them in chat.'] : []), ...(!purchases.length ? ['In-app purchase prices were not exposed by this import. Add current plans or a paywall screenshot if relevant.'] : []), ...(str(app.description).length > 8000 ? ['The imported description is truncated at 8,000 characters.'] : [])],
  });
}

export function parseGoogleListing(html: string, link: ReturnType<typeof parseStoreUrl>, now = new Date().toISOString()): StoreListing {
  const $ = load(html); const app = softwareJson(html);
  if (!app.name || !app.url || new URL(String(app.url), 'https://play.google.com').searchParams.get('id') !== link.appId) throw new Error('Google Play did not expose this app listing. Check its country or create the profile manually.');
  const description = plain($('[data-g-id="description"]').first().html() || str(app.description));
  const offers = (Array.isArray(app.offers) ? app.offers[0] : app.offers) as Record<string, unknown> | undefined;
  const author = app.author as Record<string, unknown> | undefined;
  const rating = app.aggregateRating as Record<string, unknown> | undefined;
  const screenshots = $('img[alt="Screenshot image"]').map((_, el) => {
    const url = $(el).attr('src') || ''; return storeAssetUrl(url) ? url.replace(/=w\d+-h\d+.*$/, '=w1080') : '';
  }).get().filter(Boolean);
  const body = $('body').clone(); body.find('script,style').remove();
  const iap = body.text().includes('In-app purchases');
  return cleanListing({ ...link, language: 'en', fetchedAt: now, name: str(app.name), developer: str(author?.name), description, category: str(app.applicationCategory), icon: app.image, screenshots, previews: googlePagePreviews(html),
    downloadPrice: offers?.price !== undefined ? `${Number(offers.price) === 0 ? 'Free' : str(offers.price)}${offers.priceCurrency ? ` (${offers.priceCurrency})` : ''}` : 'Not exposed', purchases: [],
    pricingNote: iap ? 'In-app purchases are advertised. Google Play did not expose individual subscription plans or trials in the public structured listing. Confirm current prices with the app owner or a paywall screenshot.' : 'Public download price only. Absence of listed purchases does not prove that the app has no subscriptions or paid plans.',
    rating: rating?.ratingValue ? `${Number(rating.ratingValue).toFixed(1)}/5 (${str(rating.ratingCount)} ratings)` : '', version: '',
    warnings: [...(!screenshots.length ? ['No screenshots were exposed by this listing. Upload them in chat if needed.'] : []), ...(description.length > 8000 ? ['The imported description is truncated at 8,000 characters.'] : [])],
  });
}

export async function importStoreListing(input: unknown, country: string, signal: AbortSignal, request: typeof fetch = fetch) {
  const link = parseStoreUrl(input, country);
  const combined = AbortSignal.any([signal, AbortSignal.timeout(25_000)]);
  const decode = (result: { bytes: Uint8Array }) => new TextDecoder().decode(result.bytes);
  if (link.platform === 'google') return parseGoogleListing(decode(await boundedFetch(link.url, combined, 'listing', request)), link);
  const [lookup, page] = await Promise.allSettled([
    boundedFetch(`https://itunes.apple.com/lookup?id=${link.appId}&country=${link.country}&entity=software`, combined, 'listing', request),
    boundedFetch(link.url, combined, 'listing', request),
  ]);
  let raw: unknown;
  if (lookup.status === 'fulfilled') {
    try { raw = JSON.parse(decode(lookup.value)); } catch { /* The public page can still supply verified details. */ }
    const results = (raw as { results?: Record<string, unknown>[] })?.results;
    if (Array.isArray(results) && results.some(app => String(app.trackId) === link.appId && app.kind === 'software')) {
      return parseAppleListing(raw, page.status === 'fulfilled' ? decode(page.value) : '', link);
    }
  }
  if (page.status === 'fulfilled') {
    try { return parseApplePageListing(decode(page.value), link); } catch { /* Never substitute a recommendation or another app. */ }
  }
  if ((raw as { resultCount?: number })?.resultCount === 0) {
    throw new Error(`Apple returned no listing for app ID ${link.appId} in the ${link.country.toUpperCase()} storefront, and its public page could not verify the app. It may be unavailable there. Try a current listing URL or select a category manually.`);
  }
  throw new Error('Apple’s listing services could not be read right now. Retry later or select a category manually.');
}

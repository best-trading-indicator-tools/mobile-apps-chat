// Snapshot of the public App Store data behind /ideas: for every app named in
// src/lib/ideas/catalog.ts, its listing (ratings, category, icon), its rank today in Apple's US
// Top Free and Top Grossing charts for its own category, and the reviews Apple shows on its page.
// No paid calls and no model: everything is copied from Apple's public endpoints.
//
//   node --import tsx scripts/research/ideas-evidence.mts          refresh the snapshot
//   node --import tsx scripts/research/ideas-evidence.mts --icons  also re-download icons
//
// Each run keeps the previous chart ranks under `history`, so movement appears once two
// snapshots exist.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { IDEAS } from '../../src/lib/ideas/catalog';

const OUT = 'content/research/app-ideas-evidence.json';
const ICONS = 'public/ideas/icons';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function get(url: string, tries = 3): Promise<Response> {
  for (let i = 0; ; i++) {
    const r = await fetch(url, { headers: { 'user-agent': UA, accept: '*/*' } });
    if (r.ok || i >= tries - 1) return r;
    await sleep(1500 * (i + 1));
  }
}
const json = async (url: string) => { const r = await get(url); if (!r.ok) throw new Error(`${r.status} ${url}`); return r.json(); };

type Review = { id: string; rating: number; date: string; title: string; text: string };
type AppRecord = {
  id: string; name: string; seller: string; genre: string; genreId: string; rating: number | null; ratingCount: number | null;
  released: string | null; updated: string | null; url: string; icon: string | null; topFree: number | null; topGrossing: number | null;
  reviews: { shown: number; byStars: Record<string, number>; low: Review[] };
};

const ids = [...new Set(IDEAS.flatMap(i => i.apps.map(a => a.id)))];
const previous = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : null;
const checkedAt = new Date().toISOString().slice(0, 10);

// 1. Listings.
const listings = new Map<string, Record<string, unknown>>();
for (let i = 0; i < ids.length; i += 40) {
  const batch = ids.slice(i, i + 40);
  const d = await json(`https://itunes.apple.com/lookup?id=${batch.join(',')}&country=us&entity=software`);
  for (const r of d.results) listings.set(String(r.trackId), r);
  await sleep(400);
}
const missing = ids.filter(id => !listings.has(id));
if (missing.length) console.warn('Not on the US App Store today:', missing.join(', '));

// 2. Charts, one pair per category.
const genres = [...new Set([...listings.values()].map(r => String(r.primaryGenreId)))];
const charts: Record<string, { name: string; topFree: string[]; topGrossing: string[]; updated: string }> = {};
for (const g of genres) {
  const feed = async (kind: string) => {
    const d = await json(`https://itunes.apple.com/us/rss/${kind}/limit=100/genre=${g}/json`);
    return { ids: (d.feed.entry ?? []).map((e: { id: { attributes: { 'im:id': string } } }) => e.id.attributes['im:id']) as string[], updated: String(d.feed.updated?.label ?? '') };
  };
  const free = await feed('topfreeapplications'); await sleep(300);
  const grossing = await feed('topgrossingapplications'); await sleep(300);
  const name = String([...listings.values()].find(r => String(r.primaryGenreId) === g)?.primaryGenreName ?? g);
  charts[g] = { name, topFree: free.ids, topGrossing: grossing.ids, updated: grossing.updated || free.updated };
}

// 3. Reviews shown on each App Store page.
function pageReviews(html: string): Review[] {
  const m = html.match(/<script[^>]*id="serialized-server-data"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return [];
  const seen = new Map<string, Review>();
  const walk = (node: unknown) => {
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (!node || typeof node !== 'object') return;
    const o = node as Record<string, unknown>;
    if (o.$kind === 'Review' && typeof o.id === 'string' && typeof o.rating === 'number') {
      seen.set(o.id, { id: o.id, rating: o.rating, date: String(o.date ?? '').slice(0, 10), title: String(o.title ?? ''), text: String(o.contents ?? '') });
    }
    Object.values(o).forEach(walk);
  };
  try { walk(JSON.parse(m[1])); } catch { return []; }
  return [...seen.values()];
}

const apps: Record<string, AppRecord> = {};
mkdirSync(ICONS, { recursive: true });
for (const id of ids) {
  const r = listings.get(id);
  if (!r) continue;
  const genreId = String(r.primaryGenreId);
  const chart = charts[genreId];
  const rank = (list: string[]) => { const i = list.indexOf(id); return i < 0 ? null : i + 1; };
  let reviews: Review[] = [];
  try {
    const page = await get(`https://apps.apple.com/us/app/id${id}?see-all=reviews`);
    if (page.ok) reviews = pageReviews(await page.text());
  } catch (e) { console.warn('reviews', id, (e as Error).message); }
  await sleep(700);
  const byStars: Record<string, number> = {};
  for (const rv of reviews) byStars[rv.rating] = (byStars[rv.rating] ?? 0) + 1;
  let icon: string | null = null;
  const art = String(r.artworkUrl100 ?? '');
  if (art) {
    const file = `${ICONS}/${id}.jpg`;
    if (!existsSync(file) || process.argv.includes('--icons')) {
      const img = await get(art.replace(/\/\d+x\d+bb\.(jpg|png)$/, '/128x128bb.jpg'));
      if (img.ok) writeFileSync(file, Buffer.from(await img.arrayBuffer()));
      await sleep(200);
    }
    if (existsSync(file)) icon = `/ideas/icons/${id}.jpg`;
  }
  apps[id] = {
    id, name: String(r.trackName), seller: String(r.sellerName), genre: String(r.primaryGenreName), genreId,
    rating: typeof r.averageUserRating === 'number' ? Math.round(r.averageUserRating * 100) / 100 : null,
    ratingCount: typeof r.userRatingCount === 'number' ? r.userRatingCount : null,
    released: r.releaseDate ? String(r.releaseDate).slice(0, 10) : null,
    updated: r.currentVersionReleaseDate ? String(r.currentVersionReleaseDate).slice(0, 10) : null,
    url: `https://apps.apple.com/us/app/id${id}`, icon,
    topFree: chart ? rank(chart.topFree) : null, topGrossing: chart ? rank(chart.topGrossing) : null,
    reviews: { shown: reviews.length, byStars, low: reviews.filter(rv => rv.rating <= 2).map(rv => ({ ...rv, text: rv.text.slice(0, 700) })) },
  };
  console.log(id, apps[id].name, 'free', apps[id].topFree, 'grossing', apps[id].topGrossing, 'reviews', reviews.length);
}

// Keep earlier chart ranks so later runs can show movement.
const history: { date: string; ranks: Record<string, { topFree: number | null; topGrossing: number | null }> }[] = previous?.history ?? [];
if (previous && previous.checkedAt !== checkedAt) {
  history.push({ date: previous.checkedAt, ranks: Object.fromEntries(Object.values(previous.apps as Record<string, AppRecord>).map(a => [a.id, { topFree: a.topFree, topGrossing: a.topGrossing }])) });
}

writeFileSync(OUT, JSON.stringify({
  id: 'app-ideas-evidence',
  title: 'App Store snapshot behind the Sauce ideas page',
  publisher: 'Apple App Store (public US listings, charts and review pages)',
  url: 'https://apps.apple.com/us/charts/iphone',
  checkedAt,
  method: 'Listings from the iTunes Lookup API; ranks from Apple’s public US Top Free and Top Grossing RSS feeds (top 100) for each app’s primary category; reviews are the ones Apple shows on each app’s public App Store page on the day of the snapshot. Copied by scripts/research/ideas-evidence.mts, no model involved.',
  limits: 'One day’s ranks, US store only, top 100 per chart. The reviews Apple shows on a page are a small selection, not a sample of all reviews. Ratings counts measure how many people rated, not active users or revenue.',
  charts: Object.fromEntries(Object.entries(charts).map(([g, c]) => [g, { name: c.name, updated: c.updated }])),
  apps,
  history,
}, null, 1) + '\n');
console.log(`Wrote ${OUT}: ${Object.keys(apps).length} apps, ${genres.length} categories.`);

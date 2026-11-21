// User reviews for the App Store Roast. Sources: the reviews and the star histogram embedded in
// the public App Store page (already fetched), its "see all reviews" page, and Apple's
// recent-reviews feed when it answers. Code counts the stars; the model only names complaint
// themes, and every quote it returns must be found word for word in a review. Pure, so tests pin it.
import { arr, num, obj, str } from './clean';
import type { RoastReviews } from './types';

export type Review = { id: string; stars: number; title: string; text: string; date: string; source: 'page' | 'recent' };

/** Ratings by stars, 5★ first, from the page's embedded data. */
export function starCounts(html: string): number[] | null {
  const m = /"ratingCounts":\[([\d.,\s]+)\]/.exec(html);
  const v = m ? m[1].split(',').map(n => Math.round(Number(n))) : [];
  return v.length === 5 && v.every(Number.isFinite) && v.some(n => n > 0) ? v : null;
}

/** Reviews Apple embeds in a product page or its see-all page (its own "most helpful" selection). */
export function pageReviews(html: string): Review[] {
  const m = /<script type="application\/json" id="serialized-server-data">([\s\S]*?)<\/script>/.exec(html);
  if (!m) return [];
  let data: unknown;
  try { data = JSON.parse(m[1]); } catch { return []; }
  const seen = new Map<string, Review>();
  const walk = (n: unknown, depth: number) => {
    if (depth > 14 || !n || typeof n !== 'object') return;
    if (Array.isArray(n)) { for (const v of n) walk(v, depth + 1); return; }
    const o = n as Record<string, unknown>;
    const stars = num(o.rating);
    if (typeof o.contents === 'string' && stars && stars >= 1 && stars <= 5 && (typeof o.id === 'string' || typeof o.id === 'number')) {
      const id = String(o.id);
      if (!seen.has(id)) seen.set(id, { id, stars: Math.round(stars), title: str(o.title, 120), text: str(o.contents, 1200), date: typeof o.date === 'string' ? o.date.slice(0, 10) : '', source: 'page' });
    }
    for (const v of Object.values(o)) walk(v, depth + 1);
  };
  walk(data, 0);
  return [...seen.values()];
}

/** Apple's customer-reviews feed (most recent written reviews). Often empty; then there is no recent sample. */
export function feedReviews(json: unknown): Review[] {
  return arr(obj(obj(json).feed).entry).map(obj).map(e => {
    const stars = num(obj(e['im:rating']).label);
    return { id: str(obj(e.id).label, 20), stars: stars ? Math.round(stars) : 0, title: str(obj(e.title).label, 120), text: str(obj(e.content).label, 1200), date: String(obj(e.updated).label ?? '').slice(0, 10), source: 'recent' as const };
  }).filter(r => r.id && r.stars >= 1 && r.stars <= 5 && r.text);
}

export const mergeReviews = (...lists: Review[][]) => [...new Map(lists.flat().map(r => [r.id, r])).values()];

const pct = (count: number, total: number) => total ? Math.round(count / total * 1000) / 10 : 0;
/** Star counts and shares, computed here; the recent sample is kept apart from all-time ratings. */
export function reviewStats(stars: number[] | null, reviews: Review[]): Pick<RoastReviews, 'stars' | 'total' | 'low' | 'recent' | 'sample'> {
  const total = stars ? stars.reduce((a, b) => a + b, 0) : 0;
  const lowCount = stars ? stars[3] + stars[4] : 0;
  const recent = reviews.filter(r => r.source === 'recent');
  const dates = recent.map(r => r.date).filter(Boolean).sort();
  return {
    stars: stars ?? undefined, total, low: stars ? { count: lowCount, share: pct(lowCount, total) } : undefined, sample: reviews.length,
    recent: recent.length >= 10 ? { total: recent.length, low: recent.filter(r => r.stars <= 2).length, from: dates[0] ?? '', to: dates.at(-1) ?? '' } : undefined,
  };
}

/** Numbered facts the roast may quote about ratings and reviews. */
export function reviewFacts(s: ReturnType<typeof reviewStats>, peerLowShares: number[] = []): string[] {
  const med = peerLowShares.length >= 3 ? [...peerLowShares].sort((a, b) => a - b)[Math.floor(peerLowShares.length / 2)] : null;
  return [
    s.stars && s.low ? `${s.low.share}% of this app's ratings are 1–2★ (5★ ${s.stars[0].toLocaleString('en-US')}, 4★ ${s.stars[1].toLocaleString('en-US')}, 3★ ${s.stars[2].toLocaleString('en-US')}, 2★ ${s.stars[3].toLocaleString('en-US')}, 1★ ${s.stars[4].toLocaleString('en-US')}).` : '',
    med !== null ? `Among the top grossing apps read, the median share of 1–2★ ratings is ${med}%.` : '',
    s.recent ? `${s.recent.low} of the ${s.recent.total} most recent written reviews are 1–2★ (${s.recent.from} to ${s.recent.to}). Written reviews lean more negative than ratings.` : '',
  ].filter(Boolean);
}

/** Up to `max` reviews for the model: critical ones first (most recent first), then a few happy ones. */
export function reviewsForPrompt(reviews: Review[], max = 16): Review[] {
  const byDate = (a: Review, b: Review) => b.date.localeCompare(a.date);
  const low = reviews.filter(r => r.stars <= 3).sort(byDate).slice(0, max - 5);
  const high = reviews.filter(r => r.stars >= 4).sort((a, b) => (a.source === b.source ? byDate(a, b) : a.source === 'page' ? -1 : 1)).slice(0, max - low.length);
  return [...low, ...high];
}
export const reviewsText = (list: Review[]) => list.map((r, i) => `R${i + 1} [${r.stars}★${r.date ? ` ${r.date}` : ''}] ${r.title ? `${r.title} — ` : ''}${r.text.slice(0, 300)}`).join('\n');

const norm = (t: string) => t.toLowerCase().replace(/[‘’ʼ`´]/g, "'").replace(/[“”«»]/g, '"').replace(/…/g, '...').replace(/\s+/g, ' ').replace(/^[\s"'.,;:!?…-]+|[\s"'.,;:!?…-]+$/g, '').trim();
/** The review a quote was copied from: the named one, else any review that contains it word for word. */
export function findQuote(quote: string, list: Review[], index: number | null): Review | null {
  const q = norm(quote);
  if (q.split(' ').length < 3) return null;
  const has = (r: Review | undefined) => !!r && norm(`${r.title} ${r.text.slice(0, 300)}`).includes(q);
  if (index !== null && has(list[index])) return list[index];
  return list.find(has) ?? null;
}

/** Model output → what the page shows. A complaint without a verbatim quote from a ≤3★ review is dropped. */
export function cleanReviewInsights(raw: unknown, list: Review[], text: (t: string) => string = t => t): Pick<RoastReviews, 'complaints' | 'praise' | 'caption'> {
  const o = obj(raw);
  const idx = (v: unknown) => { const n = /(\d+)/.exec(String(v ?? ''))?.[1]; return n ? Number(n) - 1 : null; };
  const complaints = arr(o.complaints).map(obj).map(c => {
    const quote = str(c.quote, 160), from = findQuote(quote, list, idx(c.review));
    const theme = text(str(c.theme, 60)), fix = text(str(c.fix, 120));
    return from && from.stars <= 3 && theme ? { theme, quote: quote.replace(/^["“]+|["”]+$/g, ''), stars: from.stars, date: from.date, fix } : null;
  }).filter((c): c is NonNullable<typeof c> => !!c).slice(0, 3);
  const p = obj(o.praise), pq = str(p.quote, 160), pf = pq ? findQuote(pq, list, idx(p.review)) : null;
  const praise = pf && pf.stars >= 4 ? { quote: pq.replace(/^["“]+|["”]+$/g, ''), stars: pf.stars, date: pf.date } : undefined;
  const caption = praise ? text(str(o.caption, 60)) : '';
  return { complaints, praise, caption: caption || undefined };
}

/** Share of 1–2★ ratings, for the comparison with the top apps. */
export const lowShare = (stars: number[] | undefined | null) => stars && stars.length === 5 ? pct(stars[3] + stars[4], stars.reduce((a, b) => a + b, 0)) : null;

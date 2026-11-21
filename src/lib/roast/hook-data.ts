// The dated hook reference base (content/research/app-hook-reference.json) and every comparison the
// Hook Roast shows. Pure: no I/O beyond the bundled JSON, so tests and the verification script can
// recompute each count, median and closest hook.
import base from '../../../content/research/app-hook-reference.json';
import type { RoastComparison } from './types';
import { clamp10, formatCount, infoRow, median, patternRow } from './score';
import { HOOK_TYPE_LABEL, hookFeatures, normalizeHookType, overlap, quantile, type HookFeatures, type HookType } from './hook-features';

export type ReferenceHook = {
  id: string; category: string; hook: string; kind: 'spoken' | 'on-screen'; rawType: string; views: number; likes: number | null;
  platform: 'TikTok' | 'Instagram'; brand: string; creator: string; postedAt: string; language: string | null; measuredAt: string | null; format: string | null; page: string; post: string; cover?: string;
};
export type HookClaim = { author: string; handle: string; url: string; postedAt: string; app: string | null; hook: string; exact: boolean; views: number | null; saves?: number; note: string };
export type NewsletterLine = { publisher: string; title: string; url: string; date: string; app: string | null; hook: string; views: number | null; note: string };
export type HookCategory = { id: string; label: string };

export type TwinPost = { id: string; hook: string; rawType: string; format: string; views: number; postedAt: string; measuredAt: string; ageDays: number; page: string; post: string; cover?: string };
export type TwinAccount = { creator: string; brand: string; category: string; platform: string; posts: TwinPost[] };
type Base = { twins: { checkedAt: string; method: string; limits: string; accounts: TwinAccount[] }; checkedAt: string; window: { from: string; to: string }; categories: HookCategory[]; hooks: ReferenceHook[]; claims: HookClaim[]; newsletter: NewsletterLine[];
  sources: Record<string, { name: string; url: string; evidence: string; method: string; limits: string }> };
export const HOOK_BASE = base as unknown as Base;
export const HOOK_CATEGORIES = HOOK_BASE.categories;

export type TypedHook = ReferenceHook & { type: HookType; features: HookFeatures };
const TYPED: TypedHook[] = HOOK_BASE.hooks.map(h => ({ ...h, type: normalizeHookType(h.rawType), features: hookFeatures(h.hook, h.brand) }));
export const allHooks = () => TYPED;
export const hooksFor = (category: string) => TYPED.filter(h => h.category === category).sort((a, b) => b.views - a.views);
export const categoryLabel = (id: string) => HOOK_CATEGORIES.find(c => c.id === id)?.label ?? id;

/** Hooks over `min` views posted in the `days` before the base was checked (the "this month" set). */
export function recentHooks(days = 30, min = 1_000_000): TypedHook[] {
  const end = Date.parse(HOOK_BASE.checkedAt), start = end - days * 86_400_000;
  return TYPED.filter(h => h.views >= min && Date.parse(h.postedAt) >= start && Date.parse(h.postedAt) <= end).sort((a, b) => b.views - a.views);
}

const share = (k: number, n: number) => n ? k / n : 0;

/** Length against the middle half of the reference hooks: inside it is a match, far outside scores low. */
export function lengthRow(words: number, peers: TypedHook[]): RoastComparison {
  const counts = peers.map(h => h.features.words);
  const lo = Math.round(quantile(counts, 0.25) ?? 0), hi = Math.round(quantile(counts, 0.75) ?? 0);
  const inside = words >= lo && words <= hi;
  const score = inside ? 10 : words < lo ? clamp10(Math.max(4, 10 * words / Math.max(1, lo))) : clamp10(Math.max(2, 10 * hi / words));
  return { id: 'length', label: 'Length of the opening', you: `${words} words`, peers: `middle half: ${lo}–${hi} words`, verdict: inside ? 'match' : 'differs', score };
}

/** How common the user's hook type is among the reference hooks (a pattern, not a cause of views). */
export function typeRow(type: HookType, peers: TypedHook[]): RoastComparison {
  const k = peers.filter(h => h.type === type).length, s = share(k, peers.length);
  return { id: 'type', label: 'Hook type', you: HOOK_TYPE_LABEL[type], peers: `${k} of ${peers.length}`, verdict: s >= 0.2 ? 'match' : s >= 0.1 ? 'split' : 'differs', score: s >= 0.2 ? 10 : s >= 0.1 ? 7 : 4 };
}

export function hookComparisons(you: { type: HookType; features: HookFeatures }, peers: TypedHook[]): RoastComparison[] {
  const n = peers.length, c = (f: (h: TypedHook) => boolean) => peers.filter(f).length;
  const f = you.features;
  return [
    typeRow(you.type, peers),
    lengthRow(f.words, peers),
    patternRow('names-app', 'Names the app in the hook', f.namesApp, c(h => h.features.namesApp), n, { yes: 'Yes', no: 'No' }),
    patternRow('you', 'Talks to the viewer (“you”)', f.you, c(h => h.features.you), n, { yes: 'Yes', no: 'No' }),
    patternRow('first-person', 'First person (I, my, me)', f.firstPerson, c(h => h.features.firstPerson), n, { yes: 'Yes', no: 'No' }),
    patternRow('number', 'A number in the hook', f.number, c(h => h.features.number), n, { yes: 'Yes', no: 'No' }),
    infoRow('views', 'Views of these hooks', '—', `median ${formatCount(median(peers.map(h => h.views)) ?? 0)}`),
  ];
}

/** Closest reference hooks: same type first, then shared words, then similar length. One per identical text. */
export function closestHooks(text: string, type: HookType, peers: TypedHook[], limit = 4): TypedHook[] {
  const words = hookFeatures(text).words, seen = new Set<string>();
  return peers.map((h, i) => ({ h, i, s: (h.type === type ? 2 : 0) + 3 * overlap(text, h.hook) + 1 - Math.min(1, Math.abs(h.features.words - words) / Math.max(words, h.features.words, 1)) }))
    .sort((a, b) => b.s - a.s || b.h.views - a.h.views || a.i - b.i)
    .filter(({ h }) => { const k = h.hook.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); if (seen.has(k)) return false; seen.add(k); return true; })
    .slice(0, limit).map(x => x.h);
}

/** The only counts and view numbers the roast may quote, each built here from the stored base. */
export function hookFactLines(peers: TypedHook[], label: string, closest: TypedHook[]): string[] {
  const n = peers.length, c = (f: (h: TypedHook) => boolean) => peers.filter(f).length;
  const typeCounts = [...new Set(peers.map(h => h.type))].map(t => ({ t, k: c(h => h.type === t), m: median(peers.filter(h => h.type === t).map(h => h.views)) ?? 0 }))
    .sort((a, b) => b.k - a.k);
  const words = peers.map(h => h.features.words);
  const lines = [
    `The reference set is the ${n} most-viewed ${label} app hooks in the base; median views ${formatCount(median(peers.map(h => h.views)) ?? 0)}`,
    ...typeCounts.map(({ t, k, m }) => `${k} of the ${n} top ${label} hooks are ${HOOK_TYPE_LABEL[t]} hooks${k >= 3 ? ` (median views ${formatCount(m)})` : ''}`),
    `${c(h => h.features.namesApp)} of the ${n} top ${label} hooks name the app in the hook`,
    `${c(h => h.features.you)} of the ${n} top ${label} hooks talk to the viewer as "you"`,
    `${c(h => h.features.firstPerson)} of the ${n} top ${label} hooks are in the first person`,
    `${c(h => h.features.number)} of the ${n} top ${label} hooks contain a number`,
    `${c(h => h.features.question)} of the ${n} top ${label} hooks contain a question mark`,
    `Median length of the top ${label} hooks: ${median(words)} words (middle half ${Math.round(quantile(words, 0.25) ?? 0)}–${Math.round(quantile(words, 0.75) ?? 0)} words)`,
  ];
  for (const h of closest) lines.push(`Closest viral hook: "${h.hook}" (${h.brand}, ${h.platform}) has ${formatCount(h.views)} views`);
  return lines;
}

export const viewsLabel = (n: number) => formatCount(n);

// Twin hooks: one account, one app, one format, different opening lines. A line posted several times is one
// line; its value is the median of its posts. The gap between the best and worst line only means something
// next to the spread of the same line reposted on the same account, so both are computed.
const lineKey = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
export type TwinLine = { hook: string; posts: number; views: number; min: number; max: number; url: string; image?: string };
export type TwinStats = { account: TwinAccount; format: string; posts: number; best: TwinLine; worst: TwinLine; gap: number; repost: TwinLine | null; spread: number | null };
const round1 = (n: number) => Math.round(n * 10) / 10;
/** The account's most common format (ties: the one with more views); only those posts are compared. */
export function mainFormat(account: TwinAccount): string {
  const count = new Map<string, { n: number; v: number }>();
  for (const p of account.posts) { const c = count.get(p.format) ?? { n: 0, v: 0 }; count.set(p.format, { n: c.n + 1, v: c.v + p.views }); }
  return [...count.entries()].sort((a, b) => b[1].n - a[1].n || b[1].v - a[1].v || a[0].localeCompare(b[0]))[0][0];
}
export function twinStats(account: TwinAccount): TwinStats | null {
  const format = mainFormat(account);
  const posts = account.posts.filter(p => p.format === format);
  if (posts.length < 3) return null;
  const groups = new Map<string, TwinPost[]>();
  for (const p of posts) groups.set(lineKey(p.hook), [...(groups.get(lineKey(p.hook)) ?? []), p]);
  const lines: TwinLine[] = [...groups.values()].map(ps => {
    const v = ps.map(p => p.views), top = [...ps].sort((a, b) => b.views - a.views)[0];
    return { hook: top.hook, posts: ps.length, views: median(v) ?? 0, min: Math.min(...v), max: Math.max(...v), url: top.post, image: top.cover };
  });
  if (lines.length < 2) return null;
  const sorted = [...lines].sort((a, b) => b.views - a.views || a.hook.localeCompare(b.hook));
  const best = sorted[0], worst = sorted[sorted.length - 1];
  const repost = lines.filter(l => l.posts >= 2).sort((a, b) => b.max / b.min - a.max / a.min)[0] ?? null;
  return { account, format, posts: posts.length, best, worst, gap: round1(best.views / worst.views), repost, spread: repost ? round1(repost.max / repost.min) : null };
}
export const allTwins = () => HOOK_BASE.twins.accounts.map(twinStats).filter((t): t is TwinStats => !!t);
export function twinSummary() {
  const t = allTwins(), spreads = t.map(x => x.spread).filter((x): x is number => x !== null);
  return { accounts: t.length, posts: t.reduce((n, x) => n + x.posts, 0), medianGap: round1(median(t.map(x => x.gap)) ?? 0),
    biggerThanReposts: t.filter(x => x.spread !== null && x.gap > x.spread).length, withReposts: spreads.length, medianSpread: spreads.length ? round1(median(spreads) ?? 0) : null };
}
/** The twin account to show for a category: its own if there is one, else the largest gap anywhere. */
export const twinFor = (category: string) => allTwins().find(t => t.account.category === category) ?? null;
export function twinFactLines(t: TwinStats | null): string[] {
  const s = twinSummary();
  const out = [`Same account, same app, same format, different hook: on ${s.accounts} accounts the best line got a median ${s.medianGap}× the views of the worst line on the same account`];
  if (s.medianSpread !== null) out.push(`The same line reposted on the same account varied by a median ${s.medianSpread}× (on ${s.withReposts} accounts); the hook gap was larger than that on ${s.biggerThanReposts} of ${s.withReposts}`);
  if (t) {
    out.push(`On @${t.account.creator} (${t.account.brand}, ${t.account.platform}, format "${t.format}") the line "${t.best.hook}" got ${formatCount(t.best.views)} views${t.best.posts > 1 ? ` (median of ${t.best.posts} posts)` : ''} and "${t.worst.hook}" got ${formatCount(t.worst.views)}${t.worst.posts > 1 ? ` (median of ${t.worst.posts} posts)` : ''}: ${t.gap}× apart`);
    if (t.repost) out.push(`On the same account, "${t.repost.hook}" posted ${t.repost.posts} times ranged from ${formatCount(t.repost.min)} to ${formatCount(t.repost.max)} views (${t.spread}×)`);
  }
  return out;
}

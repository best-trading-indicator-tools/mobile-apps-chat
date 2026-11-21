// The dated hook reference base (content/research/app-hook-reference.json) and every comparison the
// Hook Roast shows. Pure: no I/O beyond the bundled JSON, so tests and the verification script can
// recompute each count, median and closest hook.
import base from '../../../content/research/app-hook-reference.json';
import type { RoastComparison } from './types';
import { clamp10, formatCount, infoRow, median, patternRow } from './score';
import { HOOK_TYPE_LABEL, hookFeatures, normalizeHookType, overlap, quantile, type HookFeatures, type HookType } from './hook-features';

export type ReferenceHook = {
  id: string; category: string; hook: string; kind: 'spoken' | 'on-screen'; rawType: string; views: number; likes: number | null;
  platform: 'TikTok' | 'Instagram'; brand: string; creator: string; postedAt: string; language: string | null; measuredAt: string | null; format: string | null; page: string; post: string;
};
export type HookClaim = { author: string; handle: string; url: string; postedAt: string; app: string | null; hook: string; exact: boolean; views: number | null; saves?: number; note: string };
export type NewsletterLine = { publisher: string; title: string; url: string; date: string; app: string | null; hook: string; views: number | null; note: string };
export type HookCategory = { id: string; label: string };

type Base = { checkedAt: string; window: { from: string; to: string }; categories: HookCategory[]; hooks: ReferenceHook[]; claims: HookClaim[]; newsletter: NewsletterLine[];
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

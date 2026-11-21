// MCP / HTTP view of the Hook Roast reference base (get_viral_hooks). Same data as the website roast.
import { HOOK_TYPE_LABEL } from './hook-features';
import { HOOK_BASE, HOOK_CATEGORIES, hooksFor, twinFor, twinSummary } from './hook-data';

export const HOOK_CATEGORY_IDS = HOOK_CATEGORIES.map(c => c.id) as [string, ...string[]];
const ORIGIN = 'https://gimmethesauce.com';

export function viralHooks(category?: string, query?: string, limit = 12) {
  const about = { roastUrl: `${ORIGIN}/tools/hook-roast`, checkedAt: HOOK_BASE.checkedAt, window: HOOK_BASE.window, sources: HOOK_BASE.sources,
    rules: 'Views are measured by DarkUGC on the dated page, not live. The most-viewed hooks show what viral hooks look like, not which hook causes views. X claims and newsletter lines are the authors’ numbers and are not part of the counts. Quote counts as returned (k of n); never compute a new percentage. Twin hooks compare lines on one account; show the repost spread next to any gap.' };
  if (!category) return { ...about, categories: HOOK_CATEGORIES.map(c => ({ ...c, hooks: hooksFor(c.id).length })) };
  const all = hooksFor(category);
  const words = (query ?? '').toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const picked = words.length ? all.filter(h => words.every(w => `${h.hook} ${h.brand}`.toLowerCase().includes(w))) : all;
  const types = [...new Set(all.map(h => h.type))].map(t => ({ type: HOOK_TYPE_LABEL[t], count: all.filter(h => h.type === t).length, of: all.length })).sort((a, b) => b.count - a.count);
  return {
    ...about, category: HOOK_CATEGORIES.find(c => c.id === category), total: all.length, types,
    hooks: picked.slice(0, limit).map(h => ({ hook: h.hook, kind: h.kind, type: HOOK_TYPE_LABEL[h.type], views: h.views, app: h.brand, platform: h.platform, postedAt: h.postedAt, measuredAt: h.measuredAt, page: h.page, post: h.post })),
    twinHooks: (() => { const t = twinFor(category); return { summary: twinSummary(), method: HOOK_BASE.twins.method, limits: HOOK_BASE.twins.limits,
      account: t ? { creator: t.account.creator, app: t.account.brand, platform: t.account.platform, format: t.format, best: t.best, worst: t.worst, gap: t.gap, repost: t.repost, repostSpread: t.spread } : null }; })(),
    practitionerClaims: HOOK_BASE.claims, newsletterReported: HOOK_BASE.newsletter,
  };
}

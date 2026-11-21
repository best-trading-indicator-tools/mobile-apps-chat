// MCP / HTTP view of the Hook Roast reference base (get_viral_hooks). Same data as the website roast.
// Dave's rule (21 Nov 2026): the library the views were read from is never named or linked on user-facing
// surfaces. Hooks link their original TikTok or Instagram post; provenance stays in the stored base.
import { HOOK_TYPE_LABEL } from './hook-features';
import { HOOK_BASE, HOOK_CATEGORIES, hooksFor, twinFor, twinSummary } from './hook-data';

export const HOOK_CATEGORY_IDS = HOOK_CATEGORIES.map(c => c.id) as [string, ...string[]];
const ORIGIN = 'https://gimmethesauce.com';
const SOURCES = {
  measured: { evidence: 'measured', method: `The most-viewed app creator videos of each category posted on TikTok and Instagram from ${HOOK_BASE.window.from} to ${HOOK_BASE.window.to} (at least 300K views), plus every app hook over 1M views in the last 30 days. The hook is the spoken opening line when one was transcribed, otherwise the on-screen text. Views were read on ${HOOK_BASE.checkedAt}; the hook type is an automated label.`,
    limits: 'Views are a stored count on the measured date, not live. The set tracks small creator accounts posting for apps, not every app video. A category can be dominated by one app’s creator network. Non-English hooks are kept as posted.' },
  practitionerClaims: { evidence: HOOK_BASE.sources.x.evidence, method: HOOK_BASE.sources.x.method.replace(/\s*\(David's logged-in account\)/, ''), limits: HOOK_BASE.sources.x.limits },
  newsletterReported: { name: HOOK_BASE.sources.sge.name, url: HOOK_BASE.sources.sge.url, evidence: HOOK_BASE.sources.sge.evidence, limits: HOOK_BASE.sources.sge.limits },
};
const TWIN_METHOD = 'Accounts that post many videos for one app in one format. For each, the videos of its main format posted in the 90 days to the check date, with their measured views; videos measured less than 5 days after posting are left out. A line posted several times counts once, at its median.';
const TWIN_LIMITS = 'Same account, same app and same format, but the rest of the video can differ, and posting day, sound and the algorithm also vary. The same line reposted on the same account already varies a lot, so a gap between two hooks only means something when it is larger than that repost spread.';
const line = (l: { hook: string; posts: number; views: number; url: string }) => ({ hook: l.hook, posts: l.posts, views: l.views, post: l.url });

export function viralHooks(category?: string, query?: string, limit = 12) {
  const about = { roastUrl: `${ORIGIN}/tools/hook-roast`, checkedAt: HOOK_BASE.checkedAt, window: HOOK_BASE.window, sources: SOURCES,
    rules: 'Views are a measured count on the dated check, not live. The most-viewed hooks show what viral hooks look like, not which hook causes views. X claims and newsletter lines are the authors’ numbers and are not part of the counts. Quote counts as returned (k of n); never compute a new percentage. Twin hooks compare lines on one account; show the repost spread next to any gap.' };
  if (!category) return { ...about, categories: HOOK_CATEGORIES.map(c => ({ ...c, hooks: hooksFor(c.id).length })) };
  const all = hooksFor(category);
  const words = (query ?? '').toLowerCase().split(/\s+/).filter(w => w.length > 2);
  const picked = words.length ? all.filter(h => words.every(w => `${h.hook} ${h.brand}`.toLowerCase().includes(w))) : all;
  const types = [...new Set(all.map(h => h.type))].map(t => ({ type: HOOK_TYPE_LABEL[t], count: all.filter(h => h.type === t).length, of: all.length })).sort((a, b) => b.count - a.count);
  const twin = twinFor(category);
  return {
    ...about, category: HOOK_CATEGORIES.find(c => c.id === category), total: all.length, types,
    hooks: picked.slice(0, limit).map(h => ({ hook: h.hook, kind: h.kind, type: HOOK_TYPE_LABEL[h.type], views: h.views, app: h.brand, platform: h.platform, postedAt: h.postedAt, measuredAt: h.measuredAt, post: h.post })),
    twinHooks: { summary: twinSummary(), method: TWIN_METHOD, limits: TWIN_LIMITS,
      account: twin ? { creator: twin.account.creator, app: twin.account.brand, platform: twin.account.platform, format: twin.format, best: line(twin.best), worst: line(twin.worst), gap: twin.gap,
        repost: twin.repost ? { hook: twin.repost.hook, posts: twin.repost.posts, min: twin.repost.min, max: twin.repost.max } : null, repostSpread: twin.spread } : null },
    practitionerClaims: HOOK_BASE.claims, newsletterReported: HOOK_BASE.newsletter,
  };
}

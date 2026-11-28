import { FOUNDERS } from '@/data/founders.generated';
import type { Founder } from '@/lib/founders';
import type { KnowledgeSource } from '@/lib/knowledge';
import { mentorDecisions, isPersonProfile, type MentorDecision } from './founder-profile';

export type AppEntity = {
  slug: string;
  name: string;
  founders: { founder: Founder; note?: string }[];
  revenue: { founder: Founder; label: string; asOf: string; source?: string }[];
  exits: { founder: Founder; text: string }[];
  decisions: (MentorDecision & { founder: Founder })[];
  sources: (KnowledgeSource & { founder: Founder })[];
};

// Research reports, portfolios, agencies, roles and placeholder names are not app entities.
const EXCLUDED = new Set([
  'state of paywalls 2026', 'meta ads for subscription apps', 'state of in-app subscriptions 2026', 'appsflyer performance index 2026',
  'appsflyer gaming benchmarks q3 2026', 'app all day portfolio', 'consumer app portfolio', 'consumer apps', 'undisclosed app',
  'calorie-tracker app', 'height-prediction app', 'apple ads playbook', 'x', 'superwall youtube', 'gimmethesauce', 'new elite',
  'icon blueprint', 'the attention playbook', 'my first dollar', "nevo's brain", 'momentum labs', 'prymatica', 'kraken digital',
  'mogul media', 'utopia', 'evo marketing', 'shown media', 'virality', 'consumer club', 'dealroom media', 'zipzap', 'think media',
]);
// Names too common to match inside source titles without false positives.
const TITLE_MATCH_UNSAFE = new Set(['flow', 'squad', 'make', 'dare', 'line', 'gas', 'tabs', 'feather', 'payout', 'celebs', 'persona', 'visible', 'stella', 'bags', 'rift', 'looks']);

export function displayAppName(name: string): string {
  return name.replace(/\s*\((?:formerly|in|exited)[^)]*\)\s*$/i, '').replace(/:.*$/, '').trim();
}

export function appSlug(name: string): string {
  return displayAppName(name).toLowerCase().replace(/&/g, ' and ').replace(/\.com\b/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function mentions(text: string | undefined, name: string): boolean {
  if (!text) return false;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^A-Za-z0-9])${escaped}([^A-Za-z0-9]|$)`, 'i').test(text);
}

function build(): AppEntity[] {
  const byName = new Map<string, AppEntity>();
  for (const founder of FOUNDERS) {
    // The site owner's own projects stay off the public app index.
    if (!isPersonProfile(founder) || founder.slug === 'david-attias') continue;
    for (const app of founder.apps) {
      const name = displayAppName(app.name);
      if (EXCLUDED.has(app.name.toLowerCase()) || EXCLUDED.has(name.toLowerCase())) continue;
      const slug = appSlug(name);
      if (!slug) continue;
      const entity = byName.get(slug) ?? { slug, name, founders: [], revenue: [], exits: [], decisions: [], sources: [] };
      entity.founders.push({ founder, note: app.note || undefined });
      byName.set(slug, entity);
    }
  }
  for (const entity of byName.values()) {
    const safe = !TITLE_MATCH_UNSAFE.has(entity.name.toLowerCase());
    for (const { founder } of entity.founders) {
      const onlyApp = founder.apps.length === 1;
      if (founder.mrr && (mentions(founder.mrr.label, entity.name) || (onlyApp && !/portfolio|current company|undisclosed/i.test(founder.mrr.label)))) {
        entity.revenue.push({ founder, label: founder.mrr.label, asOf: founder.mrr.asOf, source: founder.mrr.source });
      }
      // Co-founders report the same exit in the same words: show it once.
      if (founder.exit && mentions(founder.exit, entity.name) && !entity.exits.some(e => e.text === founder.exit)) entity.exits.push({ founder, text: founder.exit });
      for (const decision of mentorDecisions(founder.slug)) {
        if (safe && [decision.question, decision.guidance, decision.sourceTitle].some(text => mentions(text, entity.name))) entity.decisions.push({ ...decision, founder });
      }
      for (const source of founder.library ?? []) {
        if (safe && mentions(source.title, entity.name) && !entity.sources.some(s => s.url === source.url)) entity.sources.push({ ...source, founder });
      }
    }
    entity.sources.sort((a, b) => (b.publishedAt || b.checkedAt).localeCompare(a.publishedAt || a.checkedAt));
  }
  // Publish only apps with enough sourced material to be useful on their own page.
  return [...byName.values()]
    .filter(entity => {
      const evidence = entity.sources.length + entity.decisions.length;
      const facts = entity.revenue.length + entity.exits.length
        + entity.founders.filter(f => f.note || mentions(f.founder.bio, entity.name)).length;
      return evidence >= 2 || (facts >= 1 && evidence >= 1);
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const APP_ENTITIES: AppEntity[] = build();

export function getApp(slug: string): AppEntity | undefined {
  return APP_ENTITIES.find(app => app.slug === slug);
}

export function appForFounder(founder: Founder): AppEntity[] {
  return APP_ENTITIES.filter(app => app.founders.some(f => f.founder.slug === founder.slug));
}

/** The app profile behind one of a founder's listed apps, when that app has a page. */
export function founderAppProfile(founder: Founder, appName: string): AppEntity | undefined {
  const slug = appSlug(appName);
  return appForFounder(founder).find(app => app.slug === slug);
}

/**
 * Other app profiles to link from an app page: the same founders' apps and the apps whose founders
 * share the most topics first (two at most), then the next apps in the index order. The second
 * half walks the index as a ring, so every app page is linked from other app pages and not only
 * from the /apps index.
 */
export function relatedApps(app: AppEntity, max = 4): AppEntity[] {
  const at = APP_ENTITIES.indexOf(app);
  const others = APP_ENTITIES.filter(other => other.slug !== app.slug);
  if (at < 0 || !others.length) return [];
  const mine = new Set(app.founders.map(f => f.founder.slug));
  const topics = new Set(app.founders.flatMap(f => f.founder.tags));
  const close = others
    .map(other => ({ other, same: other.founders.some(f => mine.has(f.founder.slug)), shared: new Set(other.founders.flatMap(f => f.founder.tags).filter(tag => topics.has(tag))).size }))
    .filter(x => x.same || x.shared > 0)
    .sort((a, b) => Number(b.same) - Number(a.same) || b.shared - a.shared || a.other.name.localeCompare(b.other.name))
    .slice(0, Math.floor(max / 2))
    .map(x => x.other);
  const ring = Array.from({ length: APP_ENTITIES.length - 1 }, (_, step) => APP_ENTITIES[(at + step + 1) % APP_ENTITIES.length]);
  return [...new Set([...close, ...ring])].slice(0, max);
}

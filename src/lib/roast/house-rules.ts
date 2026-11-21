// The feedback David Attias repeats in his live "Roast My App" sessions, as checklists for the
// App Store Roast and the Paywall Roast. The rules, their session counts and their public session
// links come from content/research/david-attias-store-roast-rules.json and
// david-attias-paywall-roast-rules.json (method and limits there). Each rule becomes a citable
// source, so a line that applies one links to a session where he says it.
import data from '../../../content/research/david-attias-store-roast-rules.json';
import paywallData from '../../../content/research/david-attias-paywall-roast-rules.json';
import type { RoastSource } from './sources';

export type HouseRule = { id: string; section: string; rule: string; sessions: number; of: number; sources: { date: string; title: string; url: string }[] };
export const HOUSE_RULES = data.rules as HouseRule[];
export const HOUSE_RULES_META = { sessions: data.sessions, items: data.items, checkedAt: data.checkedAt, author: data.author.name, limits: data.limits, method: data.method };
export const PAYWALL_HOUSE_RULES = paywallData.rules as HouseRule[];
export const PAYWALL_RULES_META = { sessions: paywallData.sessions, items: paywallData.items, checkedAt: paywallData.checkedAt, author: paywallData.author.name, limits: paywallData.limits, method: paywallData.method };

/** What code already knows about the listing; a rule it already follows is not offered to the model. */
export type ListingState = { repeatsKeyword: boolean; screenshots: number; hasVideo: boolean; ratings: number; toLocalize: number; lowercaseName: boolean; emDashes: number };
export function applicableRules(state: ListingState): HouseRule[] {
  const followed: Record<string, boolean> = {
    'no-repeat': !state.repeatsKeyword, 'ten-slots': state.screenshots >= 10, 'preview-video': state.hasVideo,
    ratings: state.ratings >= 1000, localize: state.toLocalize === 0,
  };
  return HOUSE_RULES.filter(r => !followed[r.id]);
}
export const isHouseRule = (s: { title: string }) => s.title.startsWith('Roast My App sessions: ');

/** The rules as sources numbered after the retrieved notes (s10, s11…); the link is the latest session that has the rule. */
export function houseRuleSources(after: number, rules: HouseRule[] = HOUSE_RULES): RoastSource[] {
  return rules.map((r, i) => {
    const latest = r.sources.at(-1)!;
    return { id: `s${after + i + 1}`, title: `Roast My App sessions: ${r.rule.split(/[:.;]/)[0].trim()}`, url: latest.url, who: HOUSE_RULES_META.author, date: latest.date,
      summary: `${r.rule} (His repeated feedback: about ${r.sessions} of ${r.of} recorded sessions, 2026.)`, mentor: 'david-attias' };
  });
}

/** How the roast may use the checklist. A practitioner's repeated judgment, never a measured effect. */
export const HOUSE_RULES_NOTE = `The notes by ${HOUSE_RULES_META.author} titled "Roast My App sessions" are the feedback he repeats when he reviews App Store pages live. Use them as your checklist: check each one against this listing and the numbered facts, and when one is clearly broken, say it and cite its id. Cite one only on the line where the listing breaks it, at most one per section, and keep citing the other notes where they fit. Never say he reviewed this app. They are his judgment, not a measured lift: do not promise a result.
Two of his rules go against what the top apps do: he asks for a 10 to 15 second preview video while few top apps have one, and for all ten screenshot slots. Present those as a test to run, and never file them under "ignore".`;

const STOP = new Set(['the', 'and', 'for', 'with', 'your', 'you', 'app', 'apps', 'our', 'from', 'that', 'this', 'les', 'des', 'pour', 'avec', 'une', 'und', 'der', 'die', 'das', 'para', 'con', 'los', 'las']);
const words = (t: string) => (t.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter(w => !STOP.has(w));
const stem = (w: string) => w.replace(/(?:ing|ers?|s)$/u, '');
/** Keywords the subtitle repeats from the title ("Fit Coach" / "Coach Fitness" → coach). The brand itself, when it opens both, is skipped. */
export function repeatedKeywords(name: string, subtitle: string): string[] {
  const [brand, ...rest] = name.split(/\s[-–—:|]\s|:\s/);
  const title = rest.length ? words(rest.join(' ')) : words(brand);
  const sub = new Set(words(subtitle).map(stem));
  return [...new Set(title.filter(w => sub.has(stem(w))))];
}

/** How the Paywall Roast may use his paywall checklist: rules for new, small apps, several against the top-paywall pattern. */
export const PAYWALL_RULES_NOTE = `The notes by ${PAYWALL_RULES_META.author} titled "Roast My App sessions" are the paywall feedback he repeats when he reviews apps live, mostly new apps with few users. Use them as your checklist: check each one against these screens, and when one is clearly broken, say it and cite its id, at most one per section; keep citing the other notes where they fit. Never say he reviewed this paywall. They are his judgment, not a measured lift: do not promise a result.
Three of his rules go against what most top-earning paywalls in the reference set do: no free trial for a new app, a hard paywall, and no free way out on the screen. When you raise one, say what the top paywalls do (with the numbered fact) and frame his rule as a test for a new app with the metric to watch, never as a sure win. If you cannot tell whether the app is new, say "if the app is new". Never advise hiding the price, the terms or restore, and never suggest invented reviews.`;

/** Keeps at most one session rule per section, so other mentors' notes keep their place. */
export function capHouseCitations<T extends { sources: string[] }>(sections: T[], all: { id: string; title: string }[]): T[] {
  const house = new Set(all.filter(isHouseRule).map(x => x.id));
  return sections.map(x => { const mine = x.sources.filter(id => house.has(id)); return { ...x, sources: [...mine.slice(0, 1), ...x.sources.filter(id => !house.has(id))].slice(0, 3) }; });
}

// Normalizes model JSON into the shapes the page renders. Anything missing becomes empty, never invented.
import type { RoastSection, RoastSlot } from './types';
import { clamp10 } from './score';
import { scrubClaims, type Fact, type GuardOptions } from './verify';

type Obj = Record<string, unknown>;
export const obj = (v: unknown): Obj => v && typeof v === 'object' && !Array.isArray(v) ? v as Obj : {};
/** Trimmed text; anything longer than `n` is cut at a word boundary with an ellipsis. */
export const str = (v: unknown, n = 600) => {
  if (typeof v !== 'string') return '';
  const t = v.replace(/\s+/g, ' ').trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1), space = cut.lastIndexOf(' ');
  return (space > n * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-–—]+$/, '') + '…';
};
export const bool = (v: unknown) => v === true;
export const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'string' && v.trim() && Number.isFinite(Number(v)) ? Number(v) : null;
export const arr = (v: unknown) => Array.isArray(v) ? v : [];

export function cleanSections(raw: unknown, defs: { id: string; title: string }[], sourceIds: Set<string>): RoastSection[] {
  const rows = arr(raw).map(obj);
  return defs.map(def => {
    const r = rows.find(x => str(x.id, 40) === def.id);
    if (!r) return null;
    const roast = str(r.roast, 170), fix = str(r.fix, 200), score = num(r.score);
    if (!roast || score === null) return null;
    return { ...def, score: clamp10(score), roast, fix, sources: arr(r.sources).map(s => str(s, 6)).filter(id => sourceIds.has(id)).slice(0, 3) };
  }).filter((s): s is RoastSection => !!s);
}

export function cleanSlots(raw: unknown, max: number): RoastSlot[] {
  return arr(raw).map(obj).map(r => ({
    slot: Math.round(num(r.slot) ?? 0), headline: str(r.headline, 140),
    verdict: (['keep', 'tweak', 'replace'] as const).find(v => v === r.verdict) ?? 'tweak', reason: str(r.reason, 150),
  })).filter(s => s.slot >= 1 && s.slot <= max && s.reason).slice(0, max);
}

export function cleanCommon(raw: Obj) {
  const leak = obj(raw.leak), actions = obj(raw.actions);
  return {
    verdict: str(raw.verdict, 170),
    leak: { issue: str(leak.issue, 140), why: str(leak.why, 220), fix: str(leak.fix, 220) },
    actions: { fixNow: str(actions.fixNow, 140), testNext: str(actions.testNext, 160), ignore: str(actions.ignore, 140) },
    chatQuestion: str(raw.chatQuestion, 240),
  };
}

/** The opening chat message (team roast limit: 600 characters). */
export function chatBrief(parts: { tool: string; subject: string; score: number; leak: string; fix: string; question: string }): string {
  const base = `I ran the Sauce ${parts.tool} on ${parts.subject}: ${parts.score}/100.`;
  const leak = parts.leak ? ` Biggest leak: ${parts.leak}` : '';
  const fix = parts.fix ? ` Planned fix: ${parts.fix}` : '';
  const question = ` ${parts.question || 'What would you change first, and how should I test it?'}`;
  const room = 600 - base.length - question.length;
  let middle = (leak + fix);
  if (middle.length > room) middle = middle.slice(0, Math.max(0, room - 1)).trimEnd() + '…';
  return (base + middle + question).slice(0, 600);
}

export const ROAST_STYLE = `You are Sauce's roast panel: blunt, funny, specific, never cruel about the person. Every line must point at something visible in the supplied evidence and say what to change. No generic advice ("improve your design"). Short sentences. Plain English.
Brevity is the product: people scan this on a phone. Hard limits: verdict 20 words; every section "roast" one punchline of 15 words max; every "fix" 20 words max, starting with a verb, with the exact new copy when it is copy; leak.issue 15 words; leak.why 25 words; leak.fix 25 words; each action 15 words; each screenshot reason 18 words. No lists of several fixes in one field: pick the one that matters.
Cite mentor or research notes only by their ids (s1, s2…) in "sources" arrays, and only when the note supports that exact point. Never claim a mentor reviewed this app. Never promise a lift or invent metrics, ratings, prices or competitor facts beyond the supplied data. Reference-set counts describe what top-earning apps do, not proof that a pattern causes conversion; say "the top apps in your category do X", not "X converts better".
Numbers: any sentence that states a share, a percentage or a count about other apps or the market must quote a numbered fact and end with its id, e.g. "13 of 22 top Education paywalls preselect a yearly plan [F1]." Copy the fact's meaning exactly (who does what), never invert it, never compute a new share. Prices and text read from the user's own screens need no tag. Untagged or unsupported numbers are deleted before the user sees them.
Scores are 0–10 integers judged against the reference set: 9–10 matches or beats the best apps shown, 5–6 is average, 0–3 is a clear leak.`;

/** Inline source ids ("[s1]") belong in the citation chips, not in the sentence. */
export const stripSourceTags = (t: string) => t.replace(/\s*\[[sH]\d{1,2}(?:,\s*[sH]\d{1,2})*\]/g, '').replace(/\s+([.,;:!?])/g, '$1').trim();

/** Applies the fact guard to every sentence the page shows; sections left empty are dropped. */
export function guardRoast<T extends { verdict: string; leak: { issue: string; why: string; fix: string }; actions: { fixNow: string; testNext: string; ignore: string } }>(
  common: T, sections: RoastSection[], facts: Fact[], opts: GuardOptions = {},
): { common: T; sections: RoastSection[]; removed: string[] } {
  const removed: string[] = [];
  const g = (t: string) => { const r = scrubClaims(t, facts, opts); removed.push(...r.removed); return stripSourceTags(r.text); };
  const out = { ...common, verdict: g(common.verdict), leak: { issue: g(common.leak.issue), why: g(common.leak.why), fix: g(common.leak.fix) },
    actions: { fixNow: g(common.actions.fixNow), testNext: g(common.actions.testNext), ignore: g(common.actions.ignore) } };
  const kept = sections.map(s => ({ ...s, roast: g(s.roast), fix: g(s.fix) })).filter(s => s.roast);
  return { common: out, sections: kept, removed };
}

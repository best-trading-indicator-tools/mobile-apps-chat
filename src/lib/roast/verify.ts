// Fact guard for roast text. The model gets numbered facts (F1, F2…) built by code from the
// reference set and the 2026 benchmark tables. Any sentence that states a share or a count
// must tag the fact it comes from, and its numbers must appear in that fact; otherwise the
// sentence is dropped. Pure, so tests pin it.

export type Fact = { id: string; text: string };
export const numberFacts = (lines: string[]): Fact[] => lines.filter(Boolean).map((text, i) => ({ id: `F${i + 1}`, text }));
export const factsForPrompt = (facts: Fact[]) => facts.map(f => `[${f.id}] ${f.text}`).join('\n');

const QUOTED = /“[^”]*”|"[^"]*"|‘[^’]*’|'[^']{2,}'/g;
const TAG = /\[(F\d{1,3})\]/g;
type Claims = { shares: number[]; counts: [number, number][] };
/** Shares ("44%", "44 percent") and counts ("13 of 22") stated outside quoted copy. */
function claims(text: string): Claims {
  const plain = text.replace(QUOTED, ' ').replace(TAG, ' ');
  return {
    shares: [...plain.matchAll(/(\d+(?:[.,]\d+)?)\s?(?:%|percent\b)/gi)].map(m => Number(m[1].replace(',', '.'))),
    counts: [...plain.matchAll(/\b(\d+)\s+(?:of|out of)\s+(?:the\s+)?(?:top\s+)?(\d+)\b/gi)].map(m => [Number(m[1]), Number(m[2])] as [number, number]),
  };
}
export function claimNumbers(sentence: string): number[] {
  const c = claims(sentence);
  return [...c.shares, ...c.counts.flat()];
}

/** A claimed number matches a fact number exactly or after rounding (44 for 44.2). */
const supported = (n: number, allowed: number[]) => allowed.some(a => a === n || Math.round(a) === n || Math.floor(a) === n || Math.ceil(a) === n);
const DERIVED = /\d\s?%\s+(?:above|below|more|less|higher|lower|cheaper|pricier|over|under)\b/i;

/** Sentences end at . ! ? followed by a space or the end, so prices like $9.99 stay whole. */
export const splitSentences = (text: string) => text.match(/(?:[^.!?]|[.!?](?=\S))+(?:[.!?]+|$)/g) ?? [text];

export function scrubClaims(text: string, facts: Fact[]): { text: string; removed: string[] } {
  if (!text) return { text, removed: [] };
  const byId = new Map(facts.map(f => [f.id, claims(f.text)]));
  const sentences = splitSentences(text);
  const removed: string[] = [];
  const kept = sentences.filter(s => {
    const c = claims(s);
    if (!c.shares.length && !c.counts.length) return true;
    const tagged = [...s.matchAll(TAG)].map(m => byId.get(m[1])).filter((x): x is Claims => !!x);
    const shares = tagged.flatMap(t => t.shares), pairs = tagged.flatMap(t => t.counts);
    // A price gap ("43% above the median") is arithmetic on a tagged price fact.
    const derived = DERIVED.test(s.replace(QUOTED, ' ')) && tagged.length > 0 && !c.counts.length;
    const ok = tagged.length > 0 && (derived || (c.shares.every(n => supported(n, shares)) && c.counts.every(([x, y]) => pairs.some(([a, b]) => a === x && b === y))));
    if (!ok) removed.push(s.trim());
    return ok;
  });
  return { text: kept.join('').replace(TAG, '').replace(/\s+([.,;:!?])/g, '$1').replace(/\s+/g, ' ').trim(), removed };
}

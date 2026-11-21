// Fact guard for roast text. The model gets numbered facts (F1, F2…) built by code from the
// reference set and the 2026 benchmark tables. Any sentence that states a share or a count
// must tag the fact it comes from, and its numbers must appear in that fact; otherwise the
// sentence is dropped. Pure, so tests pin it.

export type Fact = { id: string; text: string };
export const numberFacts = (lines: string[]): Fact[] => lines.filter(Boolean).map((text, i) => ({ id: `F${i + 1}`, text }));
export const factsForPrompt = (facts: Fact[]) => facts.map(f => `[${f.id}] ${f.text}`).join('\n');

const QUOTED = /“[^”]*”|"[^"]*"|‘[^’]*’|'[^']{2,}'/g;
const TAG = /\[(F\d{1,3})\]/g;
type Claims = { shares: number[]; counts: [number, number][]; sizes: number[] };
/** Options: `sizes` also checks view counts ("4.6M", "800K views", "1.2 million"), word counts ("12 words") and multiples ("14×", "3x"). */
export type GuardOptions = { sizes?: boolean };
const SIZE = /(\d+(?:[.,]\d+)?)\s?(?:(k|m|b)\b|(thousand|million|billion)\b|(words?)\b)/gi;
const MULT: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9, thousand: 1e3, million: 1e6, billion: 1e9 };
const UNITS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50 };
/** "Fifteen of 36" and "twenty-one of 40" count as "15 of 36": a count is a claim however it is spelled. */
const spellCounts = (text: string) => text.replace(/\b(twenty|thirty|forty|fifty)(?:[\s-](one|two|three|four|five|six|seven|eight|nine))?\b|\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)\b/gi,
  (_m, tens?: string, unit?: string, single?: string) => String(tens ? TENS[tens.toLowerCase()] + (unit ? UNITS.indexOf(unit.toLowerCase()) : 0) : UNITS.indexOf(single!.toLowerCase())));
/** Shares ("44%", "44 percent") and counts ("13 of 22") stated outside quoted copy; with `sizes`, magnitudes too. */
function claims(text: string, opts: GuardOptions = {}): Claims {
  const plain = text.replace(QUOTED, ' ').replace(TAG, ' ');
  return {
    shares: [...plain.matchAll(/(\d+(?:[.,]\d+)?)\s?(?:%|percent\b)/gi)].map(m => Number(m[1].replace(',', '.'))),
    counts: [...(opts.sizes ? spellCounts(plain) : plain).matchAll(/\b(\d+)\s+(?:of|out of)\s+(?:the\s+)?(?:top\s+)?(\d+)\b/gi)].map(m => [Number(m[1]), Number(m[2])] as [number, number]),
    sizes: opts.sizes ? [...plain.matchAll(SIZE)].map(m => Number(m[1].replace(',', '.')) * (MULT[(m[2] || m[3] || '').toLowerCase()] ?? 1))
      .concat([...plain.matchAll(/(\d+(?:[.,]\d+)?)\s?[×x](?![\p{L}\p{N}])/gu)].map(m => Number(m[1].replace(',', '.')))) : [],
  };
}
export function claimNumbers(sentence: string, opts: GuardOptions = {}): number[] {
  const c = claims(sentence, opts);
  return [...c.shares, ...c.counts.flat(), ...c.sizes];
}
/** A stated size matches a fact's size when equal to two significant figures ("4.6M" for 4,638,029). */
const sameSize = (a: number, b: number) => a === b || (a > 0 && b > 0 && Math.abs(a - b) / Math.max(a, b) < 0.05);

/** A claimed number matches a fact number exactly or after rounding (44 for 44.2). */
const supported = (n: number, allowed: number[]) => allowed.some(a => a === n || Math.round(a) === n || Math.floor(a) === n || Math.ceil(a) === n);
const DERIVED = /\d\s?%\s+(?:above|below|more|less|higher|lower|cheaper|pricier|over|under)\b/i;

/** Sentences end at . ! ? followed by a space or the end, so prices like $9.99 stay whole. */
export const splitSentences = (text: string) => text.match(/(?:[^.!?]|[.!?](?=\S))+(?:[.!?]+|$)/g) ?? [text];

export function scrubClaims(text: string, facts: Fact[], opts: GuardOptions = {}): { text: string; removed: string[] } {
  if (!text) return { text, removed: [] };
  const byId = new Map(facts.map(f => [f.id, claims(f.text, opts)]));
  const sentences = splitSentences(text);
  const removed: string[] = [];
  const kept = sentences.filter(s => {
    const c = claims(s, opts);
    if (!c.shares.length && !c.counts.length && !c.sizes.length) return true;
    const tagged = [...s.matchAll(TAG)].map(m => byId.get(m[1])).filter((x): x is Claims => !!x);
    const shares = tagged.flatMap(t => t.shares), pairs = tagged.flatMap(t => t.counts), sizes = tagged.flatMap(t => t.sizes);
    // A price gap ("43% above the median") is arithmetic on a tagged price fact.
    const derived = DERIVED.test(s.replace(QUOTED, ' ')) && tagged.length > 0 && !c.counts.length;
    const ok = tagged.length > 0 && (derived || (c.shares.every(n => supported(n, shares)) && c.counts.every(([x, y]) => pairs.some(([a, b]) => a === x && b === y))))
      && c.sizes.every(n => sizes.some(a => sameSize(a, n)));
    if (!ok) removed.push(s.trim());
    return ok;
  });
  return { text: kept.join('').replace(TAG, '').replace(/\s+([.,;:!?])/g, '$1').replace(/\s+/g, ' ').trim(), removed };
}

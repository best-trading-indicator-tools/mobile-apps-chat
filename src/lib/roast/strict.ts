// Extra checks on roast text, after the shared fact guard (verify.ts). Pure, so tests pin them.
import { splitSentences, type Fact } from './verify';

/** "F2 says the median is 53" → "the median is 53"; "(F3)" and a stray "F4" disappear. Bracketed tags are removed elsewhere. */
export const dropBareFactIds = (t: string) => t
  .replace(/\b(?:as\s+|per\s+)?F\d{1,3}\s+(?:says|shows|notes|states)(?:\s+that)?\s+/gi, '')
  .replace(/\s*\((?:F\d{1,3}(?:,\s*)?)+\)/g, '')
  .replace(/(^|[\s,;:])F\d{1,3}(?=[\s,.;:!?]|$)/g, '$1')
  .replace(/\s+([.,;:!?])/g, '$1').replace(/\s{2,}/g, ' ').trim();

const BARE = /\b(\d{1,3})\s+(?:of them\s+|others?\s+|leaders?\s+|apps?\s+|top apps?\s+)?(?:use|uses|show|shows|open|opens|have|has|put|puts|offer|offers|lead|leads|preselect|preselects|mention|mentions|list|lists)\b/gi;
/**
 * A bare count about other apps ("7 use a benefit line") must be the first number of an
 * "X of Y" count in some fact; otherwise its sentence is dropped. Counts with "of" are the shared guard's job.
 */
export function checkBareCounts(text: string, facts: Fact[]): string {
  if (!text) return text;
  const allowed = new Set(facts.flatMap(f => [...f.text.matchAll(/\b(\d+)\s+of\s+(?:the\s+)?(?:top\s+)?\d+/gi)].map(m => Number(m[1]))));
  return splitSentences(text).filter(s => {
    const plain = s.replace(/“[^”]*”|"[^"]*"/g, ' ').replace(/\b\d+\s+of\s+(?:the\s+)?(?:top\s+)?\d+/gi, ' ');
    return [...plain.matchAll(BARE)].every(m => allowed.has(Number(m[1])));
  }).join('').trim();
}

const SHORT = /\b(\d+(?:\.\d+)?)\s?([KkM])\b(?!\s?(?:chars|characters|words))/g;
const BIG = /\b\d{1,3}(?:[ ,.\u202f\u00a0]\d{3})+\b|\b\d{4,}\b/g;
/**
 * Exact large numbers ("296,783 ratings"), quoted proposed copy included, must match a number
 * the roast was given; years pass. Rounded forms ("296K") are not checked here.
 */
export function checkBigNumbers(text: string, allowed: number[]): string {
  if (!text || !allowed.length) return text;
  return splitSentences(text).filter(s => [...s.matchAll(SHORT)].every(m => {
    // "296K" or "1.2M": within one unit of the last digit shown.
    const unit = m[2].toUpperCase() === 'M' ? 1e6 : 1e3, decimals = m[1].split('.')[1]?.length ?? 0;
    const n = Number(m[1]) * unit, step = unit / 10 ** decimals;
    return allowed.some(a => Math.abs(n - a) < step);
  }) && [...s.matchAll(BIG)].every(m => {
    const n = Number(m[0].replace(/[ ,.\u202f\u00a0]/g, ''));
    // Exact, or a round figure (ends in 000) within 1%: “296,000 ratings” is fair for 296,265; “296,783” is invented.
    return (n >= 1990 && n <= 2035) || allowed.some(a => a === n || (a > 0 && n % 1000 === 0 && Math.abs(n - a) / a <= 0.01));
  })).join('').trim();
}

const WORD_UNIT: Record<string, number> = { k: 1e3, thousand: 1e3, mille: 1e3, m: 1e6, million: 1e6, millions: 1e6, mio: 1e6, billion: 1e9, milliard: 1e9, milliards: 1e9 };
/** Large numbers a text states itself ("90 MILLIONS D'UTILISATEURS", "1,200 recipes"): the listing's own claims may be quoted back. */
export function numbersIn(text: string): number[] {
  const units = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s?(k|m|mio|thousand|mille|millions?|billion|milliards?)\b/gi)].map(m => Number(m[1].replace(',', '.')) * WORD_UNIT[m[2].toLowerCase()]);
  const plain = [...text.matchAll(BIG)].map(m => Number(m[0].replace(/\D/g, '')));
  return [...units, ...plain].filter(n => Number.isFinite(n) && n >= 1000);
}

/** Em and en dashes used as punctuation become commas: they read as machine-written. Number ranges keep a hyphen. */
export const noEmDash = (t: string) => t.replace(/(\d)\s?[–—]\s?(\d)/g, '$1-$2').replace(/\s*—\s*/g, ', ').replace(/\s+–\s+/g, ', ').replace(/,\s*,/g, ',').replace(/,\s*([.!?])/g, '$1');

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const WORD_COUNT = new RegExp(`\\b(none|no|${NUMBER_WORDS.join('|')}|\\d+)\\s+of\\s+(?:the\\s+)?(?:top\\s+)?(${NUMBER_WORDS.join('|')}|\\d+)\\b`, 'gi');
const toNumber = (w: string) => /^\d+$/.test(w) ? Number(w) : w.toLowerCase() === 'none' || w.toLowerCase() === 'no' ? 0 : NUMBER_WORDS.indexOf(w.toLowerCase());
/** "Three of eight top apps have one" must be an "X of Y" some fact states, like its digit form. Digit pairs are the shared guard's job. */
export function checkSpelledCounts(text: string, facts: Fact[]): string {
  if (!text) return text;
  const pairs = new Set(facts.flatMap(f => [...f.text.matchAll(/\b(\d+)\s+of\s+(?:the\s+)?(?:top\s+)?(\d+)/gi)].map(m => `${m[1]}/${m[2]}`)));
  return splitSentences(text).filter(s => [...s.replace(/“[^”]*”|"[^"]*"/g, ' ').matchAll(WORD_COUNT)].every(m => (/^\d+$/.test(m[1]) && /^\d+$/.test(m[2])) || pairs.has(`${toNumber(m[1])}/${toNumber(m[2])}`))).join('').trim();
}

/** Lines the guards emptied are refilled from lines that passed them: the weakest section speaks for the verdict, the leak's fix for "fix now". */
export function fillEmpty<C extends { verdict: string; leak: { issue: string; why: string; fix: string }; actions: { fixNow: string; testNext: string; ignore: string } }>(common: C, sections: { score: number; roast: string; fix: string }[]): C {
  const weakest = [...sections].sort((a, b) => a.score - b.score)[0];
  const fixNow = common.actions.fixNow || common.leak.fix || weakest?.fix || '';
  return { ...common, verdict: common.verdict || weakest?.roast || '', leak: common.leak.issue ? common.leak : { issue: weakest?.roast ?? '', why: '', fix: weakest?.fix ?? '' },
    actions: { fixNow, testNext: common.actions.testNext || 'Test that fix against the current version and watch the conversion rate.', ignore: common.actions.ignore || 'Everything below the first screen until that fix is live.' } };
}

/** Both checks on every field a roast shows. */
export function strictRoast<C extends { verdict: string; leak: { issue: string; why: string; fix: string }; actions: { fixNow: string; testNext: string; ignore: string } }, S extends { roast: string; fix: string }>(common: C, sections: S[], facts: Fact[], numbers?: number[]) {
  const g = (t: string) => { const x = checkSpelledCounts(checkBareCounts(dropBareFactIds(noEmDash(t)), facts), facts); return numbers ? checkBigNumbers(x, numbers) : x; };
  return {
    common: { ...common, verdict: g(common.verdict), leak: { issue: g(common.leak.issue), why: g(common.leak.why), fix: g(common.leak.fix) }, actions: { fixNow: g(common.actions.fixNow), testNext: g(common.actions.testNext), ignore: g(common.actions.ignore) } },
    sections: sections.map(s => ({ ...s, roast: g(s.roast), fix: g(s.fix) })).map(s => s.roast ? s : { ...s, roast: s.fix, fix: '' }).filter(s => s.roast),
    text: g,
  };
}

// Statements about the listing that code can prove false. A model reviewing a page sometimes says
// "an English subtitle" on a French one, or "the title is the brand only" when a keyword follows it.
// Each check below fires only on wording that names the field and on a fact code holds, so a
// sentence is dropped only when it is certainly wrong. An earlier model-based second pass caught
// such errors but also rewrote true lines (2 of 9 live runs, 21 Nov 2026); this replaced it.
// Pure, so tests pin every rule.
import { detectLanguage } from './localization';
import { splitSentences } from './verify';

export type ListingTruth = { name: string; subtitle: string; description: string; hasDescriptor: boolean; hasVideo: boolean; ratings: number; screenshots: number; daysSinceUpdate: number | null };

const LANGS: Record<string, string> = { english: 'en', french: 'fr', german: 'de', spanish: 'es', portuguese: 'pt', italian: 'it', japanese: 'ja', korean: 'ko' };
const SHORT: Record<string, string[]> = {
  en: ['the', 'and', 'your', 'for', 'with', 'of', 'to', 'in', 'my', 'you'],
  fr: ['de', 'du', 'la', 'le', 'les', 'des', 'et', 'pour', 'vos', 'votre', 'en', 'un', 'une'],
  es: ['de', 'el', 'la', 'los', 'las', 'y', 'para', 'tu', 'tus', 'en', 'un', 'una'],
  pt: ['de', 'do', 'da', 'os', 'as', 'e', 'para', 'seu', 'sua', 'em', 'um', 'uma'],
  de: ['der', 'die', 'das', 'und', 'für', 'dein', 'deine', 'mit', 'ein', 'eine'],
  it: ['di', 'il', 'la', 'e', 'per', 'tuo', 'tua', 'con', 'un', 'una'],
};
const tokens = (t: string) => t.toLowerCase().match(/\p{L}+/gu) ?? [];
/** A short text (a subtitle) carries function words of that language. */
const looksLike = (text: string, lang: string) => tokens(text).some(w => SHORT[lang]?.includes(w));
const NUMBER: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };

/** Why the sentence is certainly false, or null. Quoted proposed copy is ignored. */
export function contradiction(sentence: string, t: ListingTruth): string | null {
  const s = sentence.replace(/“[^”]*”|"[^"]*"/g, ' ').toLowerCase();
  if (t.subtitle && /\b(no|without a|missing a?|lacks a|has no|there is no|doesn't have a) subtitle\b/.test(s)) return 'the listing has a subtitle';
  if (t.hasDescriptor && /(title|name)[^.]{0,30}\b(brand[- ]only|just the brand|only the brand|nothing but the brand)|\b(brand[- ]only|just the brand)[^.]{0,12}\b(title|name)\b|\b(title|name) is (just |only )?(the|a|your) brand\b|\bno keyword (in|after) (the |your )?(title|name|brand)\b/.test(s)) return 'the title has a keyword after the brand';
  if (t.hasVideo && /\b(no|without an?|missing an?|lacks an?) (app )?preview( video)?\b|\bno (app |preview )?video\b/.test(s)) return 'the listing has a preview video';
  if (t.daysSinceUpdate !== null && t.daysSinceUpdate <= 45 && /\babandon|\bstale\b|(hasn't|has not|not) been updated|\bno updates?\b|\b(year|month)s? (since|without) (an? |the last )?update|updated (over|more than) (a|\d+) (year|month)/.test(s)) return 'the app was updated in the last 45 days';
  if (t.ratings >= 1000 && /\b(no|zero|few|a handful of|barely any|hardly any|almost no) ratings\b/.test(s)) return 'the app has over a thousand ratings';
  const shots = /\b(?:only|just) (\d+|one|two|three|four|five|six|seven|eight|nine|ten) screenshots?\b/.exec(s);
  if (shots && (NUMBER[shots[1]] ?? Number(shots[1])) !== t.screenshots) return `the listing has ${t.screenshots} screenshots`;
  // Language of the subtitle or the description, never of the screenshots (code cannot read those).
  const m = /\b(subtitle|description)\b[^.]{0,40}\b(?:in|is|an?)? ?(english|french|german|spanish|portuguese|italian|japanese|korean)\b|\b(english|french|german|spanish|portuguese|italian|japanese|korean)[- ](subtitle|description)\b/.exec(s);
  if (m) {
    const field = m[1] ?? m[4], claimed = LANGS[m[2] ?? m[3]], page = detectLanguage(t.description);
    if (field === 'description' && page && page !== claimed) return `the description is not in that language`;
    // A subtitle is too short to detect on its own: it must carry function words of the page's language and none of the claimed one.
    if (field === 'subtitle' && t.subtitle && page && page !== claimed && looksLike(t.subtitle, page) && !looksLike(t.subtitle, claimed)) return 'the subtitle is in the page’s own language';
  }
  return null;
}

/** Drops the sentences code can prove false; everything else is left as written. */
export function dropContradictions(text: string, t: ListingTruth): { text: string; removed: string[] } {
  if (!text) return { text, removed: [] };
  const removed: string[] = [];
  const kept = splitSentences(text).filter(s => { const why = contradiction(s, t); if (why) removed.push(`${s.trim()} (${why})`); return !why; });
  return { text: kept.join('').trim(), removed };
}

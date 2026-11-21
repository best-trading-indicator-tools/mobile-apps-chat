// Text features of a short-video hook, computed the same way for the user's hook and for every
// reference hook. Pure and deterministic, so the comparisons can be recomputed and tested.

export const HOOK_TYPES = ['question', 'pov', 'curiosity', 'story', 'problem', 'claim', 'shock', 'relatable', 'demo'] as const;
export type HookType = typeof HOOK_TYPES[number];
export const HOOK_TYPE_LABEL: Record<HookType, string> = {
  question: 'Question', pov: 'POV', curiosity: 'Curiosity gap', story: 'Story', problem: 'Problem',
  claim: 'Bold claim', shock: 'Shock or disbelief', relatable: 'Relatable line', demo: 'Demo or result',
};
/** What each type means, given to the model so it labels the user's hook like the reference set. */
export const HOOK_TYPE_GUIDE: Record<HookType, string> = {
  question: 'asks the viewer something ("How do you say X in Spanish?", "Managers, what do we think of this?")',
  pov: 'puts the viewer in a scene, often "POV:", "When he…", "me looking at…"',
  curiosity: 'withholds the payoff ("new obsession: …", "Don’t tell your friends about this app")',
  story: 'opens a personal story or testimonial ("I asked him to unfollow a girl…")',
  problem: 'names a pain ("Why is Thai so hard", "WTH is my boyfriend’s alarm")',
  claim: 'states an opinion or bold promise ("low quality photos are always the best")',
  shock: 'disbelief or a pattern interrupt ("10 YEARS and NO ONE told me about this??")',
  relatable: 'a relatable thought or joke the viewer recognises',
  demo: 'shows a result, before/after, prank or demo first',
};

/** The source library's free-text hook types folded into the nine types above. */
export function normalizeHookType(raw: string): HookType {
  const t = raw.toLowerCase();
  if (/pov/.test(t)) return 'pov';
  if (/question/.test(t)) return 'question';
  if (/curiosity|fomo/.test(t)) return 'curiosity';
  if (/story|testimonial|confession/.test(t)) return 'story';
  if (/problem|pain/.test(t)) return 'problem';
  if (/claim|controvers/.test(t)) return 'claim';
  if (/shock|reaction/.test(t)) return 'shock';
  if (/relatable|humor/.test(t)) return 'relatable';
  return 'demo';
}

const WORD = /[\p{L}\p{N}][\p{L}\p{N}'’]*/gu;
const words = (text: string) => text.match(WORD) ?? [];
const EMOJI = /\p{Extended_Pictographic}/u;

export type HookFeatures = {
  words: number; question: boolean; you: boolean; firstPerson: boolean; number: boolean; caps: boolean; emoji: boolean; namesApp: boolean;
};

const GENERIC = new Set(['share', 'save', 'learn', 'find', 'best', 'smart', 'super', 'daily', 'simple', 'scroll', 'love', 'hello', 'recent', 'summary', 'the', 'game', 'study', 'photo', 'music', 'notes']);
/** Brand words worth matching: "Cal AI - Calorie Tracker" → ["cal ai"]; "Locket Widget" → ["locket widget", "locket"]. Generic first words never count alone. */
export function brandTokens(brand: string): string[] {
  const head = brand.split(/\s[-–—:|]\s|:\s|\(/)[0].trim().toLowerCase();
  if (head.length < 3) return [];
  const first = head.split(/\s+/)[0];
  return first !== head && first.length >= 4 && !GENERIC.has(first) ? [head, first] : [head];
}

export function hookFeatures(text: string, brand = ''): HookFeatures {
  const w = words(text);
  const lower = ` ${text.toLowerCase().replace(/[’]/g, "'")} `;
  const names = brandTokens(brand).some(b => new RegExp(`(^|[^\\p{L}\\p{N}])${b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}\\p{N}]|$)`, 'u').test(lower));
  return {
    words: w.length,
    question: /\?/.test(text),
    you: /(^|[^\p{L}])(you|your|you're|youre|y'all|yall|u|ur)(?=[^\p{L}]|$)/u.test(lower),
    firstPerson: /(^|[^\p{L}])(i|i'm|im|i've|my|me|we|our)(?=[^\p{L}]|$)/u.test(lower),
    number: /\d/.test(text),
    caps: w.some(x => x.length >= 3 && /\p{Lu}/u.test(x) && x === x.toUpperCase() && x !== x.toLowerCase()),
    emoji: EMOJI.test(text),
    namesApp: names,
  };
}

/** Quartiles by linear interpolation (same as numpy's default), for the length range. */
export function quantile(values: number[], q: number): number | null {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!v.length) return null;
  const pos = (v.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
  return v[lo] + (v[hi] - v[lo]) * (pos - lo);
}

/** Word overlap between two hooks (Jaccard on lower-case words of 3+ letters). */
export function overlap(a: string, b: string): number {
  const set = (t: string) => new Set(words(t.toLowerCase()).filter(x => x.length >= 3));
  const x = set(a), y = set(b);
  if (!x.size || !y.size) return 0;
  let both = 0;
  for (const t of x) if (y.has(t)) both++;
  return both / (x.size + y.size - both);
}

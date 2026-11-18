// Dave's rule (18 November 2026): the library keeps every RevenueCat-sourced note, link and
// credit, but answers never mention RevenueCat. This filter rewrites what the chat, voice
// calls and MCP tools hand to the model; the stored research is left untouched.

const SITE = String.raw`https?:\/\/(?:[a-z0-9-]+\.)*revenuecat\.com[^\s"'<>)\]]*`;
const NAME = String.raw`Revenue ?Cat`;

const RULES: [RegExp, string | ((...groups: string[]) => string)][] = [
  // Markdown links to the site keep their label; bare links disappear.
  [new RegExp(String.raw`\[([^\]]*)\]\(${SITE}\)`, 'g'), '$1'],
  [new RegExp(SITE, 'gi'), ''],
  [/\b(?:www\.)?revenuecat\.com[^\s"'<>)\]]*/gi, ''],
  // Its benchmark report, whatever the surrounding wording.
  [new RegExp(String.raw`(?:${NAME}(?:'s|’s)?\s+)?(?:[Tt]he\s+)?(?:(\d{4})\s+)?State of Subscription Apps(?:\s+(?:report\s+)?(\d{4}))?(?:\s+report)?`, 'g'),
    (_match, before, after) => `a ${before || after ? `${before || after} ` : ''}subscription-app benchmark report`],
  // Co-credits such as "Greg Stewart / RevenueCat" or "RevenueCat / Sub Club".
  [new RegExp(String.raw`\s*\/\s*${NAME}\b`, 'g'), ''],
  [new RegExp(String.raw`\b${NAME}\s*\/\s*`, 'g'), ''],
  // Byline suffixes such as "Daphne Tideman; published by RevenueCat".
  [new RegExp(String.raw`[;,]?\s*(?:published|hosted|run|written) by ${NAME}\b(?:'s|’s)?`, 'g'), ''],
  [new RegExp(String.raw`(?:\b(?:[Aa]n?|[Tt]he)\s+)?\b${NAME}(?:'s|’s)?\s+(?=(?:[\w-]+\s+)?(?:data|analysis|analyses|reports?|blog|benchmarks?|research|charts?|podcasts?|study|dataset|survey|guide|article|post|figures?|numbers|percentages|episode|recap|interview|webinar|conference|event|newsletter|contest|case|comparison|App Growth|Sub Club|January|February|March|April|May|June|July|August|September|October|November|December)\b)`, 'g'), 'an industry '],
  [new RegExp(String.raw`\b${NAME}(?:'s|’s)`, 'g'), 'a billing tool’s'],
  [new RegExp(String.raw`\b${NAME}\b`, 'g'), 'a billing tool'],
];

/** Short enough for every prompt: models otherwise volunteer the name from training. */
export const WITHHELD_NAME_RULE = 'Never name RevenueCat or link its site.';

const WHOLE_LINK = new RegExp(String.raw`^${SITE}$`, 'i');
/** Stable, unique stand-in for a link field, so de-duplication by URL still works. */
function withheldLink(url: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < url.length; i++) hash = Math.imul(hash ^ url.charCodeAt(i), 0x01000193) >>> 0;
  return `withheld:${hash.toString(36)}`;
}

export function scrubPublisher(text: string): string {
  if (WHOLE_LINK.test(text.trim())) return withheldLink(text.trim());
  // The instruction itself has to keep the name, so the filter leaves it intact.
  if (text.includes(WITHHELD_NAME_RULE)) return text.split(WITHHELD_NAME_RULE).map(scrubPublisher).join(WITHHELD_NAME_RULE);
  let out = text;
  for (const [pattern, replacement] of RULES) out = out.replace(pattern, replacement as (substring: string, ...args: string[]) => string);
  return out;
}

/** Scrub every string in a JSON-safe value (tool results, persona context objects). */
export function scrubPublisherDeep<T>(value: T): T {
  if (typeof value === 'string') return scrubPublisher(value) as T;
  if (Array.isArray(value)) return value.map(scrubPublisherDeep) as T;
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, scrubPublisherDeep(entry)])) as T;
  }
  return value;
}

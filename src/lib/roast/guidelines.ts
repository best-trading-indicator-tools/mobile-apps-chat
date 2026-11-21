// Apple App Review Guideline checks for the free roasts. Only guidelines from this fixed list can
// appear; titles and links come from the dated snapshot in content/policies/apple-review.json.
// Code checks what it can measure (metadata length, prices in metadata); the model may flag the
// rest only by id, with what it saw. Pure, so tests pin it.
import snapshot from '../../../content/policies/apple-review.json';
import { arr, obj, str } from './clean';
import type { RoastGuideline } from './types';

const BASE = 'https://developer.apple.com/app-store/review/guidelines/';
const SECTIONS = snapshot.sections as { number: string; title: string; anchor: string; text: string }[];
export const STORE_GUIDELINES: Record<string, string> = {
  '2.3.2': 'In-app purchases must be clear in the description and screenshots',
  '2.3.3': 'Screenshots must show the app in use',
  '2.3.7': 'No prices or irrelevant terms in the name, subtitle or screenshots',
  '2.3.8': 'Store images must suit a 4+ audience',
  '2.3.10': 'No other platforms or app stores in the metadata',
  '5.2.1': 'No third-party trademarks or copycat names',
};
export const PAYWALL_GUIDELINES: Record<string, string> = {
  '3.1.2': 'Subscriptions: say what the user gets and what it costs',
  '3.1.1': 'Digital unlocks go through in-app purchase',
  '2.3.2': 'Say clearly which features need a purchase',
};
export const guidelineUrl = (id: string) => `${BASE}#${SECTIONS.find(s => s.number === id)?.anchor ?? id}`;
export const GUIDELINES_DATE = snapshot.sourceDate;

/** "Free", "$4.99", "50% off" in the app name or subtitle: guideline 2.3.7 bans prices in metadata. */
export function metadataRules(name: string, subtitle: string): RoastGuideline[] {
  const out: RoastGuideline[] = [];
  const hit = (t: string) => /\bfree\b|\bgratuit|\bgratis\b|\bkostenlos|[$€£¥]\s?\d|\d\s?[$€£¥]|\d+\s?% off\b|\bdiscount\b|\bsale\b/i.exec(t)?.[0];
  const where = [['name', name], ['subtitle', subtitle]].map(([k, t]) => [k, hit(t)] as const).filter(([, h]) => h);
  if (where.length) out.push({ id: '2.3.7', title: STORE_GUIDELINES['2.3.7'], source: 'rule', url: guidelineUrl('2.3.7'),
    evidence: where.map(([k, h]) => `“${h}” in the ${k}`).join(', '), fix: 'Remove price words from the name and subtitle; say it on the paywall instead.' });
  if (name.length > 30) out.push({ id: '2.3.7', title: 'App names must be 30 characters or fewer', source: 'rule', url: guidelineUrl('2.3.7'), evidence: `The name has ${name.length} characters.`, fix: 'Cut the name to 30 characters.' });
  return out;
}

/** What each guideline is about: a flagged risk whose evidence never mentions it is a mislabeled id and is dropped. */
const TOPIC: Record<string, RegExp> = {
  '2.3.2': /purchase|subscri|paid|price|premium|unlock|\bpro\b|requires|free/i,
  '2.3.3': /screenshot|slide|image|splash|login|photo|frame|mockup|stock/i,
  '2.3.7': /name|title|subtitle|keyword|price|free|trademark/i,
  '2.3.8': /age|4\+|mature|sexual|nud|violen|appropriate|kids|alcohol|gambl/i,
  '2.3.10': /android|google|play store|platform|marketplace/i,
  '5.2.1': /trademark|brand|copy|logo|name|celebrit|third-party/i,
  '3.1.2': /subscri|renew|price|period|trial|cancel|billing|charge|terms/i,
  '3.1.1': /purchase|unlock|pay|payment|link|external|web/i,
};
/** Model-flagged risks, kept only for listed ids with concrete evidence. At most three. */
export function cleanGuidelineRisks(raw: unknown, list: Record<string, string>, already: RoastGuideline[] = []): RoastGuideline[] {
  const seen = new Set(already.map(g => g.id));
  const out = [...already];
  for (const r of arr(raw).map(obj)) {
    const evidence = str(r.evidence, 140), fix = str(r.fix, 140);
    let id = str(r.id, 12).replace(/^Guideline\s*/i, '');
    // A missing price or subscription notice is 2.3.2 (purchases must be clear), not 2.3.3 (screenshots show the app in use).
    if (id === '2.3.3' && list['2.3.2'] && /subscri|pric|purchase|paid|premium/i.test(evidence)) id = '2.3.2';
    // A "keep it" flag is a pass, not a risk.
    if (!list[id] || seen.has(id) || evidence.length < 8 || !fix || /^(keep|no change|none|nothing)\b/i.test(fix) || (TOPIC[id] && !TOPIC[id].test(evidence))) continue;
    seen.add(id);
    out.push({ id, title: list[id], evidence, fix, url: guidelineUrl(id), source: 'review' });
  }
  return out.slice(0, 3);
}

export const guidelinesForPrompt = (list: Record<string, string>) => Object.entries(list).map(([id, t]) => `${id}: ${t}`).join('; ');

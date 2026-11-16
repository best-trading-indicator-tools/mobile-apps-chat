import type { KnowledgeQuery } from './knowledge';
import type { AppleGuidelines } from './apple-policy-parser';

// Source text remains intact on disk. Select whole sections, never slice a table,
// strip its denominator, or turn a retrieval miss into permission to invent data.
const STOP = new Set('the and for with from this that what how should would could about your have app apps please does can you are'.split(' '));
const terms = (text: string) => [...new Set((text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []).filter(t => !STOP.has(t)))];
export function queryText(query: KnowledgeQuery): string { return `${query.focus}\n${query.previous}\n${query.app}`; }
export function researchTerms(query: KnowledgeQuery): string {
  let text = queryText(query);
  const aliases: [RegExp, string][] = [
    [/paywall|pricing|price|offer|subscription|monthly|annual|weekly|monetiz/i, 'pricing packaging paywall plan subscription revenue'],
    [/trial|cancel|churn|retention|renew/i, 'trial paid conversion cancellation retention renewal'],
    [/ugc|influencer|creator|ads|marketing/i, 'creator content marketing distribution acquisition'],
    [/onboard|activation|first.screen|permission/i, 'onboarding activation placement timing'],
    [/benchmark|conversion|funnel/i, 'baseline conversion paid trial median'],
    [/ltv|cac|payback|arpu/i, 'ltv cac revenue acquisition cost calculation projection'],
  ];
  for (const [pattern, expansion] of aliases) if (pattern.test(text)) text += ` ${expansion}`;
  return text;
}
export type ResearchSection = { heading: string; text: string; index: number };
const sectionCache = new Map<string, ResearchSection[]>();
export function researchSections(markdown: string): ResearchSection[] {
  const cached = sectionCache.get(markdown);
  if (cached) return cached;
  const parts = markdown.split(/(?=^#{1,4} )/m);
  const parents: string[] = [];
  const sections = parts.map((text, index) => {
    const match = /^(#{1,4}) (.+)/.exec(text);
    if (match) { parents.length = match[1].length - 1; parents[match[1].length - 1] = match[2]; }
    return { heading: parents.filter(Boolean).join(' > '), text: text.trim(), index };
  }).filter(s => s.text).flatMap(section => {
    // Older dossiers collect many full posts under one heading. Split at prose
    // boundaries, keeping each post and its URL intact. Never split table rows.
    if (section.text.length <= 6000 || /^\|/m.test(section.text) || section.text.includes('```')) return [section];
    const blocks = section.text.split(/\n\s*\n/).flatMap(p => p.length > 5500 ? p.split('\n') : [p]);
    const chunks: string[] = []; let chunk = '';
    for (const block of blocks) {
      if (chunk && chunk.length + block.length > 5500) { chunks.push(chunk); chunk = ''; }
      chunk += (chunk ? '\n\n' : '') + block;
    }
    if (chunk) chunks.push(chunk);
    return chunks.map((text, part) => ({ ...section, text, index: section.index + part / chunks.length }));
  });
  if (sectionCache.size >= 64) sectionCache.delete(sectionCache.keys().next().value!);
  sectionCache.set(markdown, sections);
  return sections;
}
const CORE = /identity|who (he|she|they) is|voice|style guide|boundaries|evidence limits|how to advise|methodology|how to (answer|respond)|paywall design audit|benchmarking\)/i;
// Automated source notes are appended at the end of persona.md, which places them under the
// last section (often "How to advise"). Each one is also a library document, retrieved as a
// knowledge note with its own budget and provenance. Here they are neither core voice nor
// persona research: duplicating them would crowd curated evidence out of the 12,000 budget.
const FOLLOW_UP = /^Checked source follow-up\b/;
export const followUp = (section: ResearchSection) => FOLLOW_UP.test(section.heading.split(' > ').at(-1) || '');
export function isCore(section: ResearchSection) {
  const title = section.heading.split(' > ').at(-1) || '';
  if (followUp(section)) return false;
  return section.index === 0 || title === 'Data appendix' || (!/public.post research|research, frameworks/i.test(section.heading) && CORE.test(section.heading));
}
export function personaCore(markdown: string): string {
  return researchSections(markdown).filter(isCore).map(s => s.text).join('\n\n');
}
export function relevantResearch(markdown: string, query: KnowledgeQuery, maxChars = 12000, omitCore = false): string {
  const focus = terms(researchTerms({ focus: query.focus, previous: '', app: '' }));
  const previous = terms(query.previous), app = terms(query.app);
  const score = (s: ResearchSection, words: string[]) => words.reduce((n, word) => n + (s.heading.toLowerCase().includes(word) ? 6 : 0) + (s.text.toLowerCase().includes(word) ? 1 : 0), 0) / Math.sqrt(Math.max(1, words.length));
  const metricMatch = (s: ResearchSection) => {
    const title = s.heading.split(' > ').at(-1) || '';
    if (/trial.*(duration|length)|(?:duration|length).*trial|how many days/i.test(query.focus) && /^K\. Trial length/.test(title)) return 50;
    if (/trial.*(?:paid|convert|conversion)/i.test(query.focus) && /^C\. Trial/.test(title)) return 30;
    return 0;
  };
  const ranked = researchSections(markdown).filter(s => !followUp(s) && (!omitCore || !isCore(s)))
    .map(s => ({ ...s, score: metricMatch(s) + 5 * score(s, focus) + score(s, previous) + .5 * score(s, app) }))
    .filter(s => s.score > 0).sort((a, b) => b.score - a.score || a.index - b.index);
  const chosen: ResearchSection[] = []; let size = 0;
  for (const s of ranked) {
    const length = s.text.length + s.heading.length + 30;
    if (size + length > maxChars) continue;
    chosen.push(s); size += length;
  }
  return chosen.sort((a,b) => a.index - b.index).map(s => `[Source section: ${s.heading}]\n${s.text}`).join('\n\n');
}
export function needsPaywallData(query: KnowledgeQuery, hasVisuals = false) {
  const topic = /paywall|subscription|monetiz|pricing|price|trial|renew|retention|churn|ltv|arpu|monthly|annual|weekly|benchmark|paid conversion|offer/i;
  if (topic.test(query.focus)) return true;
  // A new concrete topic wins over the saved app's subscription business model.
  if (/ugc|influencer|creator|launch.video|marketing.video|seo|aso|tweet|first.*customers/i.test(query.focus)) return false;
  return hasVisuals || topic.test(queryText(query));
}

/** Include complete rule families, so a child never loses its parent or exceptions. */
export function selectAppleSections(policy: AppleGuidelines, query: KnowledgeQuery, hasVisuals = false) {
  const text = queryText(query);
  const families = new Set(['2.3.1', '5.6']);
  const add = (...values: string[]) => values.forEach(v => families.add(v));
  if (needsPaywallData(query, hasVisuals) || /purchas|paid.feature|payment|refund|checkout|storefront|entitlement|external.link/i.test(text)) add('3.1');
  if (hasVisuals || /onboard|privacy|permission|consent|tracking|account.delet|data|login|sign.in|health|ai\b/i.test(text)) add('5.1', '4.8');
  if (hasVisuals || /aso|metadata|screenshot|store.listing|review|reject|terminat|suspend|appeal/i.test(text)) add('2.3', '4.3');
  if (/terminat|suspend|appeal|proceeds|withheld|abandon|dark.pattern/i.test(text)) add('3.1');
  if (/ugc|user.generated|social|moderation|chat|child|kid|minor|safety/i.test(text)) add('1.1', '1.2', '1.3');
  if (/medical|health|diagnos|fitness|harm/i.test(text)) add('1.4');
  if (/crypto|gambl|lottery|contest|finance|trading/i.test(text)) add('3.2', '5.3');
  if (/minimum.function|copycat|spam|template|duplicate/i.test(text)) add('4.1', '4.2', '4.3');
  if (/complete|comprehensive|all (the )?(rules|guidelines)/i.test(text) && /audit|review|guideline/i.test(text)) add('1','2','3','4','5');
  for (const match of text.matchAll(/\b([1-5]\.\d+(?:\.\d+)*(?:\([a-z]+\))?)/g)) add(match[1].split('.').slice(0,2).join('.'));
  // Unknown specific topics still get a lexical lookup into the entire current source.
  const words = terms(query.focus);
  const best = policy.sections.map(s => ({ s, score: words.reduce((n,w) => n + (s.title.toLowerCase().includes(w) ? 4 : 0) + (s.text.toLowerCase().includes(w) ? 1 : 0), 0) }))
    .filter(s => s.score >= 3).sort((a,b) => b.score-a.score).slice(0,2);
  best.forEach(({s}) => add(s.number.split('.').slice(0,2).join('.')));
  return policy.sections.filter(s => [...families].some(p => s.number === p || s.number.startsWith(p+'.') || s.number.startsWith(p+'(') || p.startsWith(s.number+'.')));
}

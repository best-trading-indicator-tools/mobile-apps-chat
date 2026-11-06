import { knowledgeTokens, type KnowledgeQuery } from './knowledge';

// Resolve references conservatively. A concrete new question must not inherit an
// old campaign/topic merely because it shares a generic word such as "search".
const followupWords = new Set('and what would change changed your mind other experiment experiments should compare comparison this that those these with it how test measure decide decision evidence example examples more next why which one first second instead about tell give make practical plan do we i our could can you convince otherwise result results recommendation enough certain sure different option options long wait run stop know working prove proof stronger detail expand so'.split(' '));
export function resolvedKnowledgeQuery(input: KnowledgeQuery): KnowledgeQuery {
  const terms = knowledgeTokens(input.focus);
  const refersBack = /\b(?:this|that|those|these|it|your mind|more|next|instead|other|otherwise|second)\b|^(?:go on|continue)[.!?\s]*$/i.test(input.focus);
  const continuation = Boolean(input.previous) && input.focus.trim().length > 0 && input.focus.length <= 300
    && (refersBack || /^(?:why|how|what|which|should|can)\b/i.test(input.focus.trim()))
    && terms.every(term => followupWords.has(term) || ['continue', 'go'].includes(term));
  return { ...input, focus: continuation ? `${input.previous}\n${input.focus}` : input.focus, previous: '' };
}

type DecisionFacet = { id: string; question: RegExp; source: RegExp; metaAds?: boolean };
// These describe decisions/mechanisms, never particular authors or source IDs.
// Phrase aliases bridge ordinary wording and French to the English index.
const facets: DecisionFacet[] = [
  { id: 'onboarding',
    question: /\bonboarding\b|welcome (?:flow|questions)|setup (?:flow|questions)|questionnaire d['’]accueil|parcours d['’](?:accueil|inscription)/i,
    source: /onboarding|activation|first experience/i },
  { id: 'offer',
    question: /(?:free|paid|day|days|short|long)[ -]+trial|\bintro(?:ductory|duction)?\b|offre (?:payante|d['’]essai)/i,
    source: /paid intro|introductory|free trial|trial versus|trial duration|trial length|trial.*cohort/i },
  { id: 'paywall-placement',
    question: /paywall.{0,60}(?:appear|trigger|place|timing)|(?:move|where|trigger|moment|timing).{0,65}(?:paywall|subscription screen|ask.{0,20}pay)|when.{0,35}(?:show|display|present|ask).{0,35}(?:paywall|pay|subscription)|subscription screen.{0,60}(?:when|pops? up)|moment.{0,40}abonn/i,
    source: /paywall trigger|paywall placement|trigger placement/i },
  { id: 'in-app-ads',
    question: /commercial breaks?|interstitial|rewarded ads?|ad[ -]supported|in[ -]app (?:ads?|advertising)|ads? (?:for|to) (?:non[ -]?payer|free user)|(?:show|add|put|insert)(?:ing)?\b.{0,35}\bads?\b|publicit[eé]s?.{0,30}(?:gratu|application)/i,
    source: /interstitial|hybrid monetization|ad revenue|rewarded ad/i },
  { id: 'acquisition-conversion', metaAds: true,
    question: /trial.{0,80}(?:paid|paying|customer)|(?:cheap|cost).{0,40}trial|trial.to.paid|paying.customer cost/i,
    source: /trial cost|paying.customer cost|breakdown reporting/i },
  { id: 'acquisition-segments', metaAds: true,
    question: /\bage\b|demographic|value rules|split.{0,40}campaign/i,
    source: /value rules|consolidation|segmentation/i },
];

export function knowledgeDecisionFacets(question: string, metaAds = false) {
  return facets.filter(facet => (!facet.metaAds || metaAds) && facet.question.test(question));
}

export function sharedKnowledgeQuestion(question: string) {
  const aliases: string[] = [];
  // Keep literal technical requests literal; expansion must not outweigh a
  // specific request for (for example) native versus rewarded ad formats.
  if (/commercial breaks?/i.test(question)) aliases.push('interstitial ads hybrid monetization ad revenue trial starts');
  if (knowledgeDecisionFacets(question).some(f => f.id === 'paywall-placement')) aliases.push('paywall trigger placement');
  if (/\bintroduction\b/i.test(question)) aliases.push('paid introductory offer');
  if (/\b(?:raccourci|raccourcir)\b/i.test(question)) aliases.push('shorter onboarding length paywall reach');
  if (/questionnaire d['’]accueil|parcours d['’](?:accueil|inscription)/i.test(question)) aliases.push('onboarding');
  if (/essai gratuit/i.test(question)) aliases.push('free trial');
  if (/moins.{0,45}(?:essai|commencent)|fewer.{0,35}(?:trial|paid offer)/i.test(question)) aliases.push('fewer trial starts');
  return `${question}\n${aliases.join(' ')}`;
}

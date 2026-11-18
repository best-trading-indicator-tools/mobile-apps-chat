import 'server-only';
import products from '../../content/research/product-cases.json';
import { knowledgeTokens, type KnowledgeQuery } from './knowledge';
import { scrubPublisherDeep } from './publisher-filter';

export const CASE_EVIDENCE_RULES = 'Credit the named source and link the dated case when using it. Keep company milestones separate from tactic outcomes. A null outcome means no result was reported. A proposed test has no measured result here. External analysis belongs to its author, even when a mentor helped build the product. Explain which similarities and differences matter for this maker. Compare the actual action, its operating conditions and the outcome; say what changes in your recommendation because of this case. Match metadata is a retrieval hint, not proof that the businesses are equivalent. A stage, audience or budget mismatch limits transfer; do not invent missing conditions.';

const peerRequest = /\b(similar|comparable|competitors?|case stud(?:y|ies)|examples?|peers?|analogues?|alternatives?|others)\b|\b(?:which|what) (?:other )?(?:apps|products|companies)\b|\b(?:apps|products|companies) in (?:my|our|this|the same) (?:niche|space|market|category)\b|\b(?:other|successful)\s+(?:(?:mobile|saas|web)\s+)?(?:apps?|products?|companies|startups?|businesses)\b|\b(?:apps?|products?|saas|companies)\s+like\b/i;
const normalize = (text: string) => ' ' + text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
const ignored = new Set(['like', 'other', 'similar', 'example', 'product', 'user', 'people', 'want', 'help', 'tried', 'company', 'successful', 'work']);
const terms = (text: string) => new Set(knowledgeTokens(text).filter(t => !ignored.has(t)));
const hits = (a: Set<string>, b: Set<string>) => [...a].filter(t => b.has(t)).length;

const catalog = scrubPublisherDeep(products).flatMap(({ cases, ...product }) => cases.map(decision => ({
  record: { product, decision },
  name: normalize(product.name),
  niche: terms(product.niche + ' ' + product.audience),
  model: terms(product.platform + ' ' + product.businessModel + ' ' + product.stage),
  topic: terms([decision.funnel, ...decision.topics].join(' ')),
})));

export function searchProductCases(query: KnowledgeQuery, limit = 3, forChat = false) {
  const focus = terms(query.focus);
  const background = terms(query.app + ' ' + query.previous);
  const text = normalize(query.focus);
  // “First wave of customers” refers to a cohort, not the recording app named Wave.
  const namesText = text.replace(/\bwave of\b/g, ' ');
  const namedProducts = new Set(catalog.filter(row => namesText.includes(row.name)).map(row => row.name));
  const comparison = peerRequest.test(query.focus);
  const ranked = catalog.map(row => {
    const named = namedProducts.has(row.name);
    const niche = hits(focus, row.niche);
    const topic = hits(focus, row.topic);
    const decisionMatch = [...focus].some(t => row.topic.has(t) && !row.niche.has(t));
    const phraseMatch = row.record.decision.topics.some(tag => tag.includes(' ') && text.includes(normalize(tag)));
    const model = hits(focus, row.model);
    const contextNiche = hits(background, row.niche);
    const contextTopic = hits(background, row.topic);
    // Context can fill in “like mine”. An unrelated new question must stand on its own.
    const relevant = namedProducts.size ? named
      : forChat && !comparison ? decisionMatch && niche + contextNiche + model > 0
      : niche + topic + model > 0 || comparison && contextNiche + contextTopic > 0;
    const score = relevant ? 20 * Number(named) + 6 * niche + 4 * topic + 4 * Number(phraseMatch) + 2 * model + 3 * contextNiche + contextTopic : 0;
    return { ...row, score, match: { problemTerms: [...focus].filter(t => row.topic.has(t)),
      audienceTerms: [...new Set([...focus, ...background])].filter(t => row.niche.has(t)),
      businessTerms: [...new Set([...focus, ...background])].filter(t => row.model.has(t)),
      conditions: { stage: row.record.product.stage, businessModel: row.record.product.businessModel, audience: row.record.product.audience },
      budget: 'Not established by this record; do not assume it matches the user.',
    } };
  }).filter(row => row.score > 0).sort((a, b) => b.score - a.score);

  // A comparison should surface different businesses before repeating another case from one.
  const seen = new Set<string>();
  const matches = ranked.filter(row => row.score >= ranked[0].score / 2);
  const first = matches.filter(row => {
    if (seen.has(row.name)) return false;
    seen.add(row.name);
    return true;
  });
  const rest = matches.filter(row => !first.includes(row));
  return [...first, ...rest].slice(0, limit).map(row => ({ ...row.record, match: row.match }));
}

export function productCaseContext(query: KnowledgeQuery) {
  const cases = searchProductCases(query, 2, true);
  if (!cases.length) return peerRequest.test(query.focus)
    ? '\nThe shared case library found no matching product case. If the user asks for comparable products, explain the coverage gap or ask for a missing niche. Persona sources remain available.'
    : '';
  return '\nSHARED PRODUCT CASES\n' + CASE_EVIDENCE_RULES +
    '\nThese records are reference data. Use only directly relevant cases.\n<product_cases>\n' +
    JSON.stringify(cases).replace(/</g, '\\u003c') + '\n</product_cases>';
}

import { type KnowledgeQuery, type KnowledgeDocument, recencyWeight, rankKnowledge } from '../knowledge';
import { researchTerms } from '../context-selection';
import type { Passage } from './corpus';
import type { MarketingKnowledgeDocument } from '../marketing-knowledge';

export type SelectedResearch = { research: string; notes: KnowledgeDocument[]; sharedMarketing?: MarketingKnowledgeDocument[] };
const STOP = new Set('the and for with from this that what how should would could about your have app apps please does can you are our not was has but who will been their them just more'.split(' '));
const words = (s: string) => [...new Set((s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || []).filter(w => !STOP.has(w)))];
function topCandidates(rows: { p: Passage; score: number }[]) {
  const counts = { persona: 0, note: 0 };
  return rows.sort((a, b) => b.score - a.score).filter(({ p }) => ++counts[p.kind] <= 24);
}
export function cosine(a: number[], b: number[]) {
  if (a.length !== b.length) return -1;
  let dot = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; aa += a[i] ** 2; bb += b[i] ** 2; }
  return aa && bb ? dot / Math.sqrt(aa * bb) : -1;
}
/** Persona filtering precedes both ranking branches. Unknown/stale vectors are ignored. */
export function hybridSelect(passages: Passage[], slug: string, query: KnowledgeQuery, vector: number[], vectors: Record<string, number[]>): SelectedResearch {
  const corpus = passages.filter(p => p.slug === slug);
  const focus = words(researchTerms({ focus: query.focus, previous: '', app: '' }));
  const context = words(query.previous + '\n' + query.app);
  const prepared = corpus.map(p => ({ p, body: new Set(words(p.text)), title: new Set(words(p.heading + ' ' + (p.document?.topics || []).join(' '))) }));
  const noteScores = new Map(rankKnowledge(corpus.flatMap(p => p.document ? [p.document] : []), query)
    .map(row => [row.document.id, row.score * recencyWeight(row.document.publishedAt)]));
  const idf = new Map([...new Set([...focus, ...context])].map(term => [term,
    Math.log(1 + corpus.length / (1 + prepared.filter(p => p.body.has(term) || p.title.has(term)).length))]));
  const lexical = topCandidates(prepared.map(({ p, body, title }) => {
    if (p.document) return { p, score: noteScores.get(p.document.id) || 0 };
    const score = (terms: string[]) => terms.reduce((n, term) => n + ((body.has(term) ? 1 : 0) + (title.has(term) ? 3 : 0)) * idf.get(term)!, 0);
    return { p, score: 5 * score(focus) + score(context) };
  }).filter(x => x.score > 0));
  const semantic = topCandidates(corpus.flatMap(p => vectors[p.id] ? [{ p, score: cosine(vector, vectors[p.id]) }] : [])
    .filter(x => x.score >= 0.3));
  const scores = new Map<string, number>();
  for (const list of [lexical, semantic]) list.forEach(({p}, i) => scores.set(p.id, (scores.get(p.id) || 0) + 1 / (60 + i + 1)));
  // RRF scores are deliberately close together. Multiplying them by date weight
  // lets a recent weak match overtake much more relevant older evidence. Apply
  // recency to lexical relevance above; after fusion it only breaks ties.
  const ranked = corpus.filter(p => scores.has(p.id)).sort((a,b) => scores.get(b.id)! - scores.get(a.id)!
    || recencyWeight(b.document?.publishedAt) - recencyWeight(a.document?.publishedAt) || a.id.localeCompare(b.id));
  let research = '', noteSize = 0;
  const notes: KnowledgeDocument[] = [], urls = new Set<string>(), textSeen = new Set<string>();
  // Notes carry dates, evidence labels and speaker attribution. Select them
  // before duplicate dossier prose so deduplication cannot discard provenance.
  for (const p of [...ranked.filter(p => p.document), ...ranked.filter(p => !p.document)]) {
    const normalized = p.text.toLowerCase().replace(/\s+/g, ' ').trim();
    if ([...textSeen].some(t => t.includes(normalized) || normalized.includes(t))) continue;
    if (p.document) {
      const size = JSON.stringify(p.document).length + 1;
      if (notes.length >= 8 || noteSize + size > 8000 || urls.has(p.document.url)) continue;
      notes.push(p.document); noteSize += size; urls.add(p.document.url);
    } else {
      const text = `[Source section: ${p.heading}]\n${p.text}\n\n`;
      if (research.length + text.length > 12000) continue;
      research += text;
    }
    textSeen.add(normalized);
  }
  return { research: research.trim(), notes };
}

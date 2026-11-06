import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { PERSONAS } from '@/data/personas.generated';
import { KNOWLEDGE } from '@/data/knowledge.generated';
import { knowledgeQuery } from '../knowledge';
import type { ChatTurn } from '../chat-types';
import { contentId, personaPassages, type Passage } from './corpus';
import { EMBEDDING_DIMENSIONS, EMBEDDING_MODEL, embed, embeddingTokens, validVector } from './embeddings';
import { hybridSelect, type SelectedResearch } from './hybrid';
import { reserveEmbeddingTokens, blobBudgetStore, type SearchActors } from './budget';
import { queryEmbeddingCache } from './query-cache';
import { searchIndex } from './index-store';
import { measureKnowledge, startKnowledgeTiming } from '../knowledge-health/runtime';
import { sharedKnowledgePassages, sharedSemanticScores } from './shared';
import { retrieveMarketingKnowledge } from '../marketing-knowledge';
import { resolvedKnowledgeQuery } from '../knowledge-intent';

const passages = new Map<string, Passage[]>();
function corpus(slug: string) {
  if (!passages.has(slug)) passages.set(slug, measureKnowledge('corpus_prepare', () => personaPassages(slug, PERSONAS[slug], KNOWLEDGE[slug] || [])));
  return passages.get(slug)!;
}
const signature = (data: string, secret: string) => createHmac('sha256', secret).update(data).digest('base64url');
export function mintSearchToken(vector: number[], hash: string, secret: string, now = Date.now()): string {
  const data = Buffer.from(JSON.stringify({ model: EMBEDDING_MODEL, hash, expires: now + 600_000, vector })).toString('base64url');
  return `${data}.${signature(data, secret)}`;
}
export function readSearchToken(token: unknown, hash: string, secret: string, now = Date.now()): number[] | null {
  if (typeof token !== 'string' || token.length > 24_000) return null;
  try {
    const [data, sig, extra] = token.split('.'), expected = signature(data, secret);
    if (extra || !sig || sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const value = JSON.parse(Buffer.from(data, 'base64url').toString());
    if (value.hash !== hash || value.model !== EMBEDDING_MODEL || !Number.isSafeInteger(value.expires) || value.expires <= now || value.expires > now + 600_000 || !validVector(value.vector)) return null;
    return value.vector;
  } catch { return null; }
}
export async function retrieveHybrid(slug: string, messages: ChatTurn[], participants: string[], userKey: string, token: unknown, signal?: AbortSignal, actors?: SearchActors): Promise<{ selection?: SelectedResearch; token?: string }> {
  const secret = process.env.SAUCE_RETRIEVAL_SECRET;
  if (process.env.SAUCE_HYBRID_SEARCH !== 'enabled' || !secret || !process.env.SAUCE_EMBEDDING_API_KEY || !PERSONAS[slug] || !actors) return {};
  const finish = startKnowledgeTiming('hybrid_total');
  let outcome: 'ok' | 'fallback' | 'error' = 'fallback';
  try {
    const index = searchIndex();
    if (!index || index.model !== EMBEDDING_MODEL || index.dimensions !== EMBEDDING_DIMENSIONS || !index.vectors) return {};
    const candidates = corpus(slug);
    if (![...candidates, ...sharedKnowledgePassages()].some(p => index.vectors[p.id])) return {};
    const query = resolvedKnowledgeQuery(knowledgeQuery(messages));
    for (const participant of participants) query.focus = query.focus.replaceAll(`@${participant}`, '');
    const tokens = queryTokens(query.focus, query.previous);
    if (!tokens.length) return {};
    const hash = contentId(`${contentId(userKey)}\n${JSON.stringify(tokens)}`);
    const vectorTimer = startKnowledgeTiming('query_vector');
    let vector = readSearchToken(token, hash, secret);
    try {
      if (!vector) vector = await queryEmbeddingCache.get(hash, async () => (await embed([tokens], { signal,
        reserve: count => reserveEmbeddingTokens(count, blobBudgetStore, Date.now(), actors) }))?.[0] || null);
    } finally { vectorTimer(vector ? 'ok' : 'fallback'); }
    if (!vector) return {};
    const selection = measureKnowledge('hybrid_rank', () => hybridSelect(candidates, slug, query, vector!, index.vectors), { passages: candidates.length });
    selection.sharedMarketing = retrieveMarketingKnowledge(query, undefined, sharedSemanticScores(vector, index.vectors));
    const searchToken = mintSearchToken(vector, hash, secret);
    outcome = 'ok';
    return { selection, token: searchToken };
  } catch { outcome = 'error'; return {}; }
  finally { finish(outcome); }
}

export function queryTokens(focus: string, previous: string): number[] {
  // Strip application-added attachment/profile annotations. Never include
  // uploads, transcripts, assistant replies or saved app profile fields.
  const clean = (text: string) => text.replace(/\n\[(?:App discussed in this turn:|Earlier video is no longer attached:|Earlier screenshots are no longer attached:|No saved app profile is selected)[^\n]*\]/g, '').trim();
  const question = clean(focus);
  if (!question) return [];
  return embeddingTokens(`${question.slice(0, 4000)}\nRecent questions: ${clean(previous).slice(0, 1000)}`).slice(0, 512);
}

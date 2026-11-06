import 'server-only';
import { sharedMarketingDocuments } from '../marketing-knowledge';
import { personaPassages } from './corpus';
import { cosine } from './hybrid';

export const SHARED_KNOWLEDGE_SCOPE = '__shared-marketing';
let passages: ReturnType<typeof personaPassages> | undefined;
export function sharedKnowledgePassages() {
  return passages ??= personaPassages(SHARED_KNOWLEDGE_SCOPE, '', sharedMarketingDocuments());
}

/** Same query vector and budget reservation as mentor search; no second call. */
export function sharedSemanticScores(vector: number[], vectors: Record<string, number[]>) {
  return new Map(sharedKnowledgePassages().flatMap(p => {
    const stored = vectors[p.id];
    if (!stored || !p.document) return [];
    const score = cosine(vector, stored);
    return Number.isFinite(score) && score >= 0.38 ? [[p.document.id, score] as const] : [];
  }));
}

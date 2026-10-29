import { embeddingText, type Passage, type SearchIndex } from './corpus';
import { EMBEDDING_MODEL, EMBEDDING_DIMENSIONS, embeddingTokens, validVector } from './embeddings';

export function compatibleIndex(index: SearchIndex | undefined): index is SearchIndex {
  return !!index && index.version === 1 && index.model === EMBEDDING_MODEL && index.dimensions === EMBEDDING_DIMENSIONS
    && !!index.vectors && typeof index.vectors === 'object' && !Array.isArray(index.vectors);
}

export function planIndex(entries: Passage[], old: SearchIndex, checkpoint?: SearchIndex) {
  if (!compatibleIndex(old)) throw new Error('Embedding model or index format changed. Review an explicit reindex first.');
  const vectors: SearchIndex['vectors'] = {};
  const currentIds = new Set(entries.map(entry => entry.id));
  const missing: { id: string; tokens: number[] }[] = [];
  let reused = 0, recovered = 0, skipped = 0;
  for (const entry of entries) {
    if (validVector(old.vectors[entry.id])) { vectors[entry.id] = old.vectors[entry.id]; reused++; continue; }
    if (compatibleIndex(checkpoint) && validVector(checkpoint.vectors[entry.id])) { vectors[entry.id] = checkpoint.vectors[entry.id]; recovered++; continue; }
    const tokens = embeddingTokens(embeddingText(entry));
    if (!tokens.length || tokens.length > 8191) { skipped++; continue; }
    missing.push({ id: entry.id, tokens });
  }
  return { vectors, missing, reused, recovered, skipped,
    removed: Object.keys(old.vectors).filter(id => !currentIds.has(id)).length };
}

// Save successful batches separately. A paused run must never replace the last
// committed index with a partial one; the next run can resume from its checkpoint.
export async function updateIndex(entries: Passage[], old: SearchIndex, options: {
  checkpoint?: SearchIndex;
  embed: (inputs: number[][]) => Promise<number[][] | null>;
  saveCheckpoint: (index: SearchIndex) => Promise<void>;
  now?: string;
}) {
  const plan = planIndex(entries, old, options.checkpoint);
  const { missing, ...counts } = plan;
  const next: SearchIndex = { ...old, updatedAt: options.now || new Date().toISOString(), vectors: { ...plan.vectors } };
  let billedTokens = 0;
  while (missing.length) {
    const batch = [missing.shift()!]; let tokens = batch[0].tokens.length;
    while (missing.length && batch.length < 64 && tokens + missing[0].tokens.length <= 32000) {
      const entry = missing.shift()!; batch.push(entry); tokens += entry.tokens.length;
    }
    const vectors = await options.embed(batch.map(x => x.tokens));
    if (!vectors || vectors.length !== batch.length || vectors.some(v => !validVector(v))) {
      return { ...counts, vectors: undefined, complete: false, changed: false, index: old, billedTokens,
        pending: missing.length + batch.length, indexed: Object.keys(next.vectors).length };
    }
    batch.forEach((entry, i) => { next.vectors[entry.id] = vectors[i]; });
    billedTokens += tokens;
    await options.saveCheckpoint(next);
  }
  const changed = plan.recovered > 0 || billedTokens > 0 || plan.removed > 0;
  return { ...counts, vectors: undefined, complete: plan.skipped === 0, changed,
    index: changed ? next : old, billedTokens, pending: 0, indexed: Object.keys(next.vectors).length };
}

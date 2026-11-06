// The knowledge-update workflow calls this. Builds and chat never index content.
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { PERSONAS } from '../src/data/personas.generated';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { personaPassages, type SearchIndex } from '../src/lib/search/corpus';
import { sharedKnowledgePassages } from '../src/lib/search/shared';
import { embed } from '../src/lib/search/embeddings';
import { planIndex, updateIndex } from '../src/lib/search/indexing';
import { ledgerPath, blobBudgetStore, MONTHLY_CAP, PRICE_VALID_UNTIL, NANODOLLARS_PER_TOKEN } from '../src/lib/search/budget';

const path = new URL('../content/search/index.json', import.meta.url);
const checkpointPath = new URL('../.cache/knowledge-index/index.json', import.meta.url);
const atomicSave = async (target: URL, value: SearchIndex) => {
  await mkdir(new URL('.', target), { recursive: true });
  const temporary = new URL(`./index-${process.pid}.tmp`, target);
  await writeFile(temporary, JSON.stringify(value)); await rename(temporary, target);
};
if (process.argv.includes('--status')) {
  const state = await blobBudgetStore.read(ledgerPath(Date.now()));
  const value = state?.value as { reserved?: number; calls?: number } | undefined;
  console.log(JSON.stringify({ month: ledgerPath(Date.now()), reservedUSD: (value?.reserved || 0) / 1e9,
    capUSD: MONTHLY_CAP / 1e9, calls: value?.calls || 0, rateValidUntil: new Date(PRICE_VALID_UNTIL).toISOString() }, null, 2));
} else {
  const old = JSON.parse(await readFile(path, 'utf8')) as SearchIndex;
  const entries = [...Object.keys(PERSONAS).flatMap(slug => personaPassages(slug, PERSONAS[slug], KNOWLEDGE[slug] || [])), ...sharedKnowledgePassages()];
  if (process.argv.includes('--check')) {
    const plan = planIndex(entries, old);
    console.log(JSON.stringify({ passages: entries.length, sharedPassages: sharedKnowledgePassages().length, indexed: plan.reused, missing: plan.missing.length, removed: plan.removed, oversizedUsingKeywordFallback: plan.skipped }, null, 2));
  } else {
    let checkpoint: SearchIndex | undefined;
    try { checkpoint = JSON.parse(await readFile(checkpointPath, 'utf8')); } catch { /* Missing or corrupt cache is optional. */ }
    const result = await updateIndex(entries, old, { checkpoint, embed, saveCheckpoint: index => atomicSave(checkpointPath, index) });
    if (result.changed) await atomicSave(path, result.index);
    const report = { complete: result.complete, changed: result.changed, indexed: result.indexed,
      reused: result.reused, recovered: result.recovered, skipped: result.skipped, removed: result.removed,
      pending: result.pending, billedTokens: result.billedTokens };
    console.log(JSON.stringify({ ...report, successfulEmbeddingUSD: result.billedTokens * NANODOLLARS_PER_TOKEN / 1e9 }, null, 2));
    if (!result.complete) {
      console.error('Indexing incomplete: budget, credentials, provider, storage or oversized passages need attention. Existing index retained on a failed batch. Chat uses keyword fallback for missing passages.');
      process.exitCode = 1;
    }
  }
}

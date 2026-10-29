// Explicit operator action only. Builds never make paid embedding calls.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { PERSONAS } from '../src/data/personas.generated';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { personaPassages, embeddingText, type SearchIndex } from '../src/lib/search/corpus';
import { EMBEDDING_MODEL, EMBEDDING_DIMENSIONS, embeddingTokens, embed, validVector } from '../src/lib/search/embeddings';
import { ledgerPath, blobBudgetStore, MONTHLY_CAP, PRICE_VALID_UNTIL } from '../src/lib/search/budget';

const path = new URL('../content/search/index.json', import.meta.url);
if (process.argv.includes('--status')) {
  const state = await blobBudgetStore.read(ledgerPath(Date.now()));
  const value = state?.value as { reserved?: number; calls?: number } | undefined;
  console.log(JSON.stringify({ month: ledgerPath(Date.now()), reservedUSD: (value?.reserved || 0) / 1e9,
    capUSD: MONTHLY_CAP / 1e9, calls: value?.calls || 0, rateValidUntil: new Date(PRICE_VALID_UNTIL).toISOString() }, null, 2));
} else {
  if (!process.env.SAUCE_EMBEDDING_API_KEY || !process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Set the server embedding key and private budget-store token first.');
  const old = JSON.parse(await readFile(path, 'utf8')) as SearchIndex;
  if (old.model !== EMBEDDING_MODEL || old.dimensions !== EMBEDDING_DIMENSIONS) throw new Error('Embedding model changed. Plan and budget an explicit reindex first.');
  const entries = Object.keys(PERSONAS).flatMap(slug => personaPassages(slug, PERSONAS[slug], KNOWLEDGE[slug] || []));
  const next: SearchIndex = { version: 1, model: EMBEDDING_MODEL, dimensions: EMBEDDING_DIMENSIONS, updatedAt: new Date().toISOString(), vectors: {} };
  const missing: { id: string; tokens: number[] }[] = [];
  let skipped = 0, billedTokens = 0, reused = 0;
  for (const entry of entries) {
    if (validVector(old.vectors[entry.id])) { next.vectors[entry.id] = old.vectors[entry.id]; reused++; continue; }
    const tokens = embeddingTokens(embeddingText(entry));
    if (!tokens.length || tokens.length > 8191) { skipped++; continue; }
    missing.push({ id: entry.id, tokens });
  }
  const save = async () => { await writeFile(new URL('./index.tmp', path), JSON.stringify(next)); await rename(new URL('./index.tmp', path), path); };
  while (missing.length) {
    const batch = [missing.shift()!]; let tokens = batch[0].tokens.length;
    while (missing.length && batch.length < 64 && tokens + missing[0].tokens.length <= 32000) { const entry = missing.shift()!; batch.push(entry); tokens += entry.tokens.length; }
    const vectors = await embed(batch.map(x => x.tokens));
    if (!vectors) { await save(); throw new Error('Indexing paused safely: budget, provider or storage unavailable. Existing vectors are saved; retry resumes.'); }
    batch.forEach((entry, i) => { next.vectors[entry.id] = vectors[i]; }); billedTokens += tokens;
    await save();
  }
  await save();
  console.log(JSON.stringify({ indexed: Object.keys(next.vectors).length, reused, oversizedUsingKeywordFallback: skipped,
    billedTokens, embeddingUSD: billedTokens * .02 / 1e6, model: EMBEDDING_MODEL }, null, 2));
}

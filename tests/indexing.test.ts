import test from 'node:test';
import assert from 'node:assert/strict';
import { updateIndex, planIndex } from '../src/lib/search/indexing';
import { EMBEDDING_MODEL, EMBEDDING_DIMENSIONS } from '../src/lib/search/embeddings';
import { personaPassages, type Passage, type SearchIndex } from '../src/lib/search/corpus';
import type { KnowledgeDocument } from '../src/lib/knowledge';

const vector = Array.from({ length: EMBEDDING_DIMENSIONS }, (_, i) => i === 0 ? 1 : 0);
const old = (vectors: SearchIndex['vectors'] = {}): SearchIndex => ({ version: 1, model: EMBEDDING_MODEL, dimensions: EMBEDDING_DIMENSIONS, updatedAt: '2026-10-29T00:00:00Z', vectors });
const passage = (id: string): Passage => ({ id, slug: 'mentor', heading: id, kind: 'persona', text: `Checked research for ${id}.` });

test('unchanged knowledge does not call a provider, create a checkpoint or change the index timestamp', async () => {
  const source = old({ same: vector });
  const result = await updateIndex([passage('same')], source, {
    embed: async () => { throw new Error('No paid request allowed'); },
    saveCheckpoint: async () => { throw new Error('No writes needed'); },
  });
  assert.equal(result.index, source); assert.equal(result.changed, false); assert.equal(result.complete, true);
  assert.equal(result.billedTokens, 0); assert.equal(result.reused, 1);
});

test('new and edited passages alone are embedded; deleted vectors are pruned on completion', async () => {
  const source = old({ same: vector, deleted: vector, previous: vector });
  const batches: number[][][] = [];
  const result = await updateIndex(['same', 'edited', 'new'].map(passage), source, {
    embed: async input => { batches.push(input); return input.map(() => vector); }, saveCheckpoint: async () => {},
  });
  assert.equal(batches.flat().length, 2);
  assert.equal(result.removed, 2); assert.equal(result.reused, 1); assert.equal(result.changed, true);
  assert.deepEqual(Object.keys(result.index.vectors).sort(), ['edited', 'new', 'same']);
  assert.deepEqual(Object.keys(source.vectors).sort(), ['deleted', 'previous', 'same']);
});

test('a failed batch preserves the canonical index; retry recovers successful batches without paying twice', async () => {
  const source = old({ existing: vector });
  const entries = [passage('existing'), ...Array.from({ length: 70 }, (_, i) => passage(`new-${i}`))];
  let calls = 0, checkpoint: SearchIndex | undefined;
  const failed = await updateIndex(entries, source, {
    embed: async input => ++calls === 1 ? input.map(() => vector) : null,
    saveCheckpoint: async index => { checkpoint = structuredClone(index); },
  });
  assert.equal(failed.complete, false); assert.equal(failed.index, source); assert.equal(failed.changed, false);
  assert.equal(failed.pending, 6); assert.equal(Object.keys(checkpoint!.vectors).length, 65);
  const resumeBatches: number[][][] = [];
  const resumed = await updateIndex(entries, source, { checkpoint,
    embed: async input => { resumeBatches.push(input); return input.map(() => vector); }, saveCheckpoint: async () => {},
  });
  assert.equal(resumed.complete, true); assert.equal(resumed.recovered, 64);
  assert.equal(resumeBatches.flat().length, 6); assert.equal(Object.keys(resumed.index.vectors).length, 71);
});

test('a denied budget makes no index writes and remains safely retryable', async () => {
  const source = old({ existing: vector });
  const result = await updateIndex([passage('existing'), passage('new')], source, {
    embed: async () => null, saveCheckpoint: async () => { throw new Error('No successful batch'); },
  });
  assert.equal(result.index, source); assert.equal(result.complete, false); assert.equal(result.billedTokens, 0);
});

test('deleted-only updates need no credentials and wrong-model checkpoints cannot supply vectors', async () => {
  const source = old({ same: vector, deleted: vector });
  const result = await updateIndex([passage('same')], source, { embed: async () => { throw new Error('No provider call'); }, saveCheckpoint: async () => {} });
  assert.equal(result.changed, true); assert.equal(result.removed, 1);
  const invalid = { ...old({ new: vector }), model: 'another-model' };
  assert.equal(planIndex([passage('new')], old(), invalid).missing.length, 1);
  assert.throws(() => planIndex([], invalid), /explicit reindex/);
});

test('malformed provider vectors never replace the working index', async () => {
  const source = old();
  const result = await updateIndex([passage('new')], source, { embed: async () => [[1]], saveCheckpoint: async () => { throw new Error('No valid checkpoint'); } });
  assert.equal(result.index, source); assert.equal(result.complete, false);
});

test('unverified discovery leads are not eligible for indexing', () => {
  const doc: KnowledgeDocument = { id: 'lead', title: 'Unverified', url: 'https://example.com/lead', type: 'article', checkedAt: '2026-10-29', evidence: 'secondary', summary: 'A discovery lead with no checked original.' };
  assert.equal(personaPassages('mentor', '', [doc]).length, 0);
});

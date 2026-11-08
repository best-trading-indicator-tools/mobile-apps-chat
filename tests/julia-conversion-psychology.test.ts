import test from 'node:test';
import assert from 'node:assert/strict';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { searchProductCases } from '../src/lib/product-cases';
import type { KnowledgeDocument } from '../src/lib/knowledge';

const url = 'https://x.com/juliapintar/status/2119461365652083025';
const julia = getFounder('julia-pintar')!;

test('Julia’s new conversion questions retrieve the dated evidence for text, voice and host tools', async () => {
  for (const question of [
    'Should our UGC teach a solution to a pain point or make the product interface itself the hook?',
    'Our UGC gets shares and questions about downloading or buying; how do we distinguish intent from paid conversion?',
  ]) {
    const host = await executeIntegrationTool('get_persona_context', { slug: julia.slug, question }) as { sourceNotes: KnowledgeDocument[] };
    const note = host.sourceNotes.find(note => note.url === url);
    assert.ok(note, question);
    assert.equal(note.publishedAt, '2026-11-08');
    assert.match(note.summary, /qualitative intent proxies, not observed purchases/);
    for (const delivery of [undefined, 'voice'] as const) {
      const prompt = buildChatPrompt(julia, [{ role: 'user', content: question }], 'normal', [julia.slug], null, false, undefined, delivery);
      assert.ok(prompt.context.includes(url), `${delivery || 'text'}: ${question}`);
      assert.ok(prompt.context.includes(JSON.stringify(note.summary).slice(1, -1)), `${delivery || 'text'} must retain the original source limits`);
      assert.match(prompt.persona, /verify installs, activation and payment separately/);
    }
  }
});

test('Parrot’s campaign example keeps downloads distinct from paying customers across shared surfaces', async () => {
  const question = 'What did Julia report about Parrot’s interface-led UGC campaign and downloads?';
  const cases = searchProductCases({ focus: question, app: '', previous: '' });
  const record = cases.find(row => row.product.name === 'Parrot');
  assert.ok(record);
  assert.equal(record.decision.source, url);
  assert.match(record.decision.attribution, /Julia Pintar, agency operator/);
  assert.match(record.decision.outcome!, /90,000 downloads/);
  assert.match(record.decision.outcome!, /not a paid-customer, revenue or incremental-lift result/);
  const host = await executeIntegrationTool('search_product_cases', { query: question, limit: 1 }) as { cases: typeof cases };
  assert.deepEqual(host.cases[0], record);
  for (const delivery of [undefined, 'voice'] as const) {
    const prompt = buildChatPrompt(julia, [{ role: 'user', content: question }], 'normal', [julia.slug], null, false, undefined, delivery);
    assert.ok(prompt.context.includes(JSON.stringify(record)));
  }
});

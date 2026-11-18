import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import scenarios from '../content/research/podcast-visual-scenarios.json';
import provenance from '../content/research/podcast-visual-provenance.json';
import sourceRecords from '../content/research/marketing-knowledge.json';
import { retrieveMarketingKnowledge, searchVisualKnowledge, type MarketingVisual, type MarketingKnowledgeDocument } from '../src/lib/marketing-knowledge';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { POST } from '../src/app/api/integrations/route';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';

const sources = sourceRecords as MarketingKnowledgeDocument[];

test('every reviewed podcast visual is reachable by its decision in text, voice, MCP and HTTP', async () => {
  const founder = getFounder('karol-zdebel')!;
  assert.equal(scenarios.length, 37);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId && n.visuals.some(v => v.id === scenario.visualId)), scenario.visualId);
    assert.ok(JSON.stringify(notes).length <= 8000);
    const expected = searchVisualKnowledge({ query: scenario.question });
    assert.ok(expected.visuals.some(v => v.id === scenario.visualId), scenario.visualId);
    const toolResult = await executeIntegrationTool('search_visual_knowledge', { query: scenario.question });
    assert.deepEqual(toolResult, expected);
    const response = await POST(new Request('https://gimmethesauce.com/api/integrations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool: 'search_visual_knowledge', arguments: { query: scenario.question } }) }));
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.deepEqual(data, JSON.parse(JSON.stringify(expected)));
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [{ role: 'user', content: scenario.question }], 'normal', [founder.slug], null, false, undefined, delivery);
      const actual = JSON.parse(context.split('<marketing_knowledge>\n')[1].split('\n</marketing_knowledge>')[0]);
      assert.deepEqual(actual, notes);
    }
  }
});

test('visual filters preserve publisher, evidence basis, bounds and unrelated-topic isolation', async () => {
  const brett = searchVisualKnowledge({ query: 'Whop', publisher: 'Brett Malinowski', limit: 8 });
  assert.equal(brett.visuals.length, 2);
  assert.ok(brett.visuals.every(v => v.speaker === 'Brett Malinowski' && v.publisher === 'Brett Malinowski'));
  const retention = searchVisualKnowledge({ publisher: 'a billing tool', stage: 'retention', kind: 'chart', basis: 'self-reported', limit: 1 });
  assert.equal(retention.visuals[0]?.id, 'ladder-workouts-retention');
  assert.ok(retention.visuals[0].caption.includes('correlate'));
  assert.equal(searchVisualKnowledge({ query: 'retention', publisher: 'Nonexistent' }).total, 0);
  assert.deepEqual(searchVisualKnowledge({ query: 'Fix Python CSS compiler' }).visuals, []);
  assert.deepEqual(searchVisualKnowledge({}).visuals, []);
  assert.ok(searchVisualKnowledge({ publisher: 'Adapty', limit: 999 }).visuals.length <= 8);
  await assert.rejects(async () => executeIntegrationTool('search_visual_knowledge', { query: 'paywall', limit: 9 }));
  const capabilities = await executeIntegrationTool('get_capabilities', {}) as { sharedMarketing: { visualTool: string; visualFilters: { publishers: string[] } } };
  assert.equal(capabilities.sharedMarketing.visualTool, 'search_visual_knowledge');
  assert.ok(capabilities.sharedMarketing.visualFilters.publishers.includes('Brett Malinowski'));
});

test('Duolingo visuals answer ordinary questions without naming Duolingo', () => {
  const examples = [
    ['How can my free app drive word-of-mouth while still making money?', 'duolingo-growth-loop'],
    ['Which AI features would make my education app worth paying for?', 'duolingo-learning-gaps'],
    ['How could I use competition to build a habit?', 'duolingo-leaderboard'],
  ];
  for (const [question, visualId] of examples) {
    assert.ok(retrieveMarketingKnowledge(question).some(note => note.visuals.some(visual => visual.id === visualId)), question);
    assert.equal(searchVisualKnowledge({ query: question }).visuals[0]?.id, visualId, question);
  }
});

test('saved native crops and cleaned diagrams retain reviewed provenance and exact timestamp links', async () => {
  assert.equal(provenance.assets.length, scenarios.length);
  for (const asset of provenance.assets) {
    const visual = sources.flatMap(s => s.visuals).find(v => v.id === asset.visualId)! as MarketingVisual;
    assert.ok(visual.publisher && visual.speaker && visual.stage && visual.kind && visual.basis);
    assert.equal(visual.timestampSeconds, asset.timestampSeconds);
    assert.equal(visual.sourceUrl, asset.sourceUrl);
    const bytes = await readFile(join(process.cwd(), 'public', new URL(visual.url).pathname));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const meta = await sharp(bytes).metadata();
    assert.equal(meta.width, asset.width); assert.equal(meta.height, asset.height);
    assert.equal(meta.format, 'webp');
    assert.match(asset.presenterReview, /No presenter panel remains/);
  }
  const edited = provenance.assets.filter(a => a.extraction.includes('AI-assisted'));
  assert.deepEqual(edited.map(a => a.visualId).sort(), ['duolingo-growth-loop', 'duolingo-learning-gaps']);
  const brett = sources.find(s => s.id === 'podcast-visual-brett-acquisition-funnel')!;
  assert.match(brett.limits, /AI-generated benchmark.*not verified/);
  const html = await readFile('public/research/founder-visuals/index.html', 'utf8');
  for (const scenario of scenarios) assert.ok(html.includes(`id="${scenario.visualId}"`));
});

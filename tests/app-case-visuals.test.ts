import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import scenarios from '../content/research/app-case-visual-scenarios.json';
import provenance from '../content/research/app-case-visual-provenance.json';
import sources from '../content/research/marketing-knowledge.json';
import { retrieveMarketingKnowledge, searchVisualKnowledge, type MarketingVisual } from '../src/lib/marketing-knowledge';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { POST } from '../src/app/api/integrations/route';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';

test('app case visuals answer ordinary decisions consistently in chat, voice and integrations', async () => {
  assert.equal(scenarios.length, 42);
  assert.equal(new Set(scenarios.map(s => s.app)).size, 19);
  const founder = getFounder('karol-zdebel')!;
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId && n.visuals.some(v => v.id === scenario.visualId)), `chat: ${scenario.visualId}`);
    assert.ok(JSON.stringify(notes).length <= 8000);
    const expected = searchVisualKnowledge({ query: scenario.question });
    assert.ok(expected.visuals.some(v => v.id === scenario.visualId), `visual search: ${scenario.visualId}`);
    assert.deepEqual(await executeIntegrationTool('search_visual_knowledge', { query: scenario.question }), expected);
    const response = await POST(new Request('https://gimmethesauce.com/api/integrations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool: 'search_visual_knowledge', arguments: { query: scenario.question } }) }));
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), JSON.parse(JSON.stringify(expected)));
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [{ role: 'user', content: scenario.question }], 'normal', [founder.slug], null, false, undefined, delivery);
      const actual = JSON.parse(context.split('<marketing_knowledge>\n')[1].split('\n</marketing_knowledge>')[0]);
      assert.deepEqual(actual, notes);
    }
  }
});

test('native publisher assets retain reviewed pixels, attribution and usable gallery entries', async () => {
  assert.equal(provenance.assets.length, scenarios.length);
  const html = await readFile('public/research/founder-visuals/index.html', 'utf8');
  for (const asset of provenance.assets) {
    const note = sources.find(n => n.id === `app-case-visual-${asset.visualId}`)!;
    const visual = note.visuals[0] as MarketingVisual;
    assert.equal(visual.id, asset.visualId);
    assert.equal(visual.sourceUrl, asset.sourceUrl);
    assert.equal(note.publishedAt, asset.publishedAt);
    assert.ok(note.author && note.coverage && note.limits);
    assert.ok(visual.publisher && visual.speaker && visual.stage && visual.kind && visual.basis);
    assert.equal('timestampSeconds' in visual, false, 'publisher stills must not invent video timestamps');
    const bytes = await readFile(join(process.cwd(), 'public', new URL(visual.url).pathname));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.width, asset.width);
    assert.equal(metadata.height, asset.height);
    assert.equal(metadata.format, 'webp');
    assert.equal(asset.decodedRgbaEqual, true);
    assert.equal(asset.crop, null);
    assert.match(asset.extraction, /No AI reconstruction/);
    assert.match(asset.presenterReview, /No presenter panel or presenter portrait/);
    assert.ok(html.includes(`id="${asset.visualId}"`));
  }
});

test('case-study search keeps simulation, campaign conversions and disputed numbers qualified', async () => {
  const note = (id: string) => sources.find(n => n.id === `app-case-visual-${id}`)!;
  assert.equal(note('duolingo-retention-sensitivity').visuals[0].basis, 'conceptual');
  assert.match(note('duolingo-retention-sensitivity').limits, /model scenario, not observed lift/);
  assert.match(note('quizlet-streak-messages').limits, /campaign.*not.*paid/i);
  assert.match(note('blinkist-reengagement-results').limits, /76%.*not.*uplift/i);
  assert.match(note('stash-dropoff-branches').limits, /inconsistent|inconsistently/i);
  assert.match(note('photoroom-value-before-account').limits, /no controlled conversion result/);
  assert.match(note('fishbrain-intent-survey').limits, /program|isolated/);
  const growthModel = searchVisualKnowledge({ publisher: 'Duolingo', stage: 'retention', basis: 'conceptual' });
  assert.equal(growthModel.total, 2);
  assert.ok(growthModel.visuals.every(v => v.sourceUrl === 'https://blog.duolingo.com/growth-model-duolingo/'));
  for (const query of ['Fix my Python compiler', 'Write a TypeScript interface']) {
    assert.deepEqual(searchVisualKnowledge({ query }).visuals, []);
    assert.deepEqual(retrieveMarketingKnowledge(query), []);
  }
  const capabilities = await executeIntegrationTool('get_capabilities', {}) as { sharedMarketing: { visualFilters: { publishers: string[] } } };
  for (const publisher of ['Duolingo', 'Braze', 'Phiture']) assert.ok(capabilities.sharedMarketing.visualFilters.publishers.includes(publisher));
});

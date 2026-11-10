import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import provenance from '../content/research/appmagic-decade-2026-provenance.json';
import sources from '../content/research/marketing-knowledge.json';
import { retrieveMarketingKnowledge, selectAnswerVisuals, searchVisualKnowledge, type MarketingKnowledgeDocument } from '../src/lib/marketing-knowledge';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';

const notes = (sources as MarketingKnowledgeDocument[]).filter(note => note.id.startsWith('appmagic-decade-2026-'));
const query = (focus: string) => ({ focus, previous: '', app: '' });

test('AppMagic decade notes keep report attribution, estimate limits and the preserved ad-claim conflict', () => {
  assert.equal(notes.length, 7);
  for (const note of notes) {
    assert.equal(note.author, provenance.author);
    assert.equal(note.publishedAt, provenance.publicationDate);
    assert.ok(note.url.startsWith(provenance.sourceUrl + '#page='));
    assert.match(note.limits, /AppMagic estimates/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  const ads = notes.find(note => note.id === 'appmagic-decade-2026-game-ads-and-genre-entry')!;
  assert.match(ads.summary, /misleading ads with characters in distress/);
  assert.match(ads.limits, /conflicts with this library’s guidance against deceptive marketing/);
});

test('saved report pages and quiz charts remain unedited assets with source attribution', async () => {
  assert.equal(provenance.assets.length, 10);
  const html = readFileSync(new URL('../public/research/founder-visuals/index.html', import.meta.url), 'utf8');
  for (const asset of provenance.assets) {
    const bytes = readFileSync(new URL('../' + asset.path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const decoded = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(decoded.info.width, asset.width);
    assert.equal(decoded.info.height, asset.height);
    assert.equal(createHash('sha256').update(decoded.data).digest('hex'), asset.decodedPixelsSha256);
    const note = notes.find(note => note.id === asset.sourceId)!;
    const visual = note.visuals.find(visual => visual.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(visual.sourceUrl, asset.sourceUrl);
    assert.equal(visual.publisher, 'AppMagic');
    assert.match(visual.credit!, /^AppMagic 10-Years Anniversary Report · /);
    if ('sourcePage' in asset) {
      assert.equal(visual.sourceSlide, asset.sourcePage);
      assert.ok(note.sourceSlides?.includes(asset.sourcePage));
    }
    assert.ok(html.includes(`id="${asset.visualId}"`));
  }
});

test('realistic market questions retrieve the right note and chart in chat, voice and host tools', async () => {
  const scenarios: [string, string, string | null][] = [
    ['Do non-game apps now make more money in the app stores than mobile games?', 'apps-overtake-games', 'appmagic-decade-grossing-2016-vs-2025'],
    ['Is it still worth building an AI assistant app when ChatGPT and Gemini dominate downloads?', 'ai-assistant-apps', 'appmagic-decade-top-apps-2025'],
    ['Is the dating app market declining? Tinder revenue trend', 'subscription-categories', 'appmagic-decade-top-apps-2024'],
    ['How did App Tracking Transparency change user acquisition costs?', 'platform-shifts', null],
    ['Do misleading ads still work for mobile game marketing?', 'game-ads-and-genre-entry', 'appmagic-decade-homescapes-free-fire'],
    ['How do hybridcasual puzzle games monetize with IAP?', 'game-monetization-comebacks', 'appmagic-decade-hybridcasual-puzzles'],
    ['How did small indie teams go viral on Steam with co-op friendslop games?', 'steam-friendslop', 'appmagic-decade-steam-friendslop'],
  ];
  const founder = getFounder('marc-louvion')!;
  for (const [question, key, visualId] of scenarios) {
    const id = 'appmagic-decade-2026-' + key;
    const selected = retrieveMarketingKnowledge(question);
    assert.equal(selected[0]?.id, id, question);
    assert.ok(JSON.stringify(selected).length <= 8000);
    if (visualId) {
      assert.ok(selectAnswerVisuals(query(question)).some(visual => visual.id === visualId), question);
      assert.ok(searchVisualKnowledge({ query: question, publisher: 'AppMagic', limit: 8 }).visuals.some(visual => visual.id === visualId), question);
    }
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [{ role: 'user', content: question }], 'normal', [founder.slug], null, false, undefined, delivery);
      assert.ok(context.includes(`"id":"${id}"`), `${delivery || 'web'}: ${question}`);
    }
    const host = await executeIntegrationTool('get_persona_context', { slug: founder.slug, question }) as { sharedMarketing: { sources: { id: string }[] } };
    assert.ok(host.sharedMarketing.sources.some(note => note.id === id), `host: ${question}`);
  }
  for (const question of ['How do I write a better TikTok hook for my habit tracker app?', 'How should I price my meditation app subscription?', 'What onboarding screens should I add before the paywall?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(note => note.id.startsWith('appmagic-decade-')), question);
    assert.ok(!selectAnswerVisuals(query(question)).some(visual => visual.id.startsWith('appmagic-decade-')), question);
  }
});

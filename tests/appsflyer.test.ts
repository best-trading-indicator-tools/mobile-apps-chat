import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { getFounder, isReportAnalyst, personaProfile, personaSubtitle, reportPublisher, PERSONA_ROSTER } from '../src/lib/founders';
import { listPersonas } from '../src/lib/integrations/catalog';
import { personaContext } from '../src/lib/integrations/context';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { selectAnswerVisuals, searchVisualKnowledge, retrieveMarketingKnowledge } from '../src/lib/marketing-knowledge';
import provenance from '../content/research/appsflyer-performance-index-2026-provenance.json';

const slug = 'appsflyer';
const founder = getFounder(slug)!;

test('AppsFlyer analyst is discoverable, labeled as independent and sits with the report analysts', () => {
  assert.ok(founder);
  assert.ok(listPersonas('AppLovin ad networks', 'expert').personas.some(p => p.slug === slug));
  assert.match(personaSubtitle(founder), /AI analyst · AppsFlyer Performance Index 2026/);
  assert.equal(personaProfile(founder).url, provenance.sourceUrl);
  assert.ok(isReportAnalyst(founder));
  assert.equal(reportPublisher(founder), 'AppsFlyer');
  const index = PERSONA_ROSTER.findIndex(p => p.slug === slug);
  assert.ok(index > PERSONA_ROSTER.findIndex(p => p.slug === 'ilias-ism'));
  assert.ok(index < PERSONA_ROSTER.findIndex(p => p.slug === 'adapty'));
});

test('chat prompt keeps ranks separate from ROAS and carries the platform tables', () => {
  const messages = [{ role: 'user' as const, content: 'Our iOS non-gaming subscription app only runs Meta Ads. Which ad network should we test next?' }];
  const prompt = buildChatPrompt(founder, messages, 'normal', [slug], null);
  assert.match(prompt.persona, /independent AI analyst/);
  assert.match(prompt.persona, /not AppsFlyer, an AppsFlyer employee/);
  assert.match(prompt.persona, /quarter-over-quarter ad-spend change/);
  assert.match(prompt.context, /\| Apple Ads \| 1 \| 1 \|/);
  assert.doesNotMatch(prompt.persona, /Speak in first person/);
});

test('host integrations retrieve the matching ranking note without the private persona instructions', () => {
  const host = personaContext({ slug, question: 'Which Android gaming OEM ad networks like Xiaomi should we test?', mode: 'normal' });
  assert.ok(host.sourceNotes.some(n => n.id === 'appsflyer-pi-2026-android-gaming'));
  assert.doesNotMatch(JSON.stringify(host.sourceNotes), /How to advise|You are AppsFlyer/);
});

test('saved ranking charts are lossless publisher images with attribution and retrieval', async () => {
  assert.equal(provenance.assets.length, 4);
  for (const asset of provenance.assets) {
    const bytes = readFileSync(new URL('../' + asset.path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const decoded = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(decoded.info.width, asset.width);
    assert.equal(decoded.info.height, asset.height);
    assert.equal(createHash('sha256').update(decoded.data).digest('hex'), asset.decodedPixelsSha256);
    assert.ok(asset.sourceUrl.startsWith(provenance.sourceUrl + '#'));
  }
  const visuals = selectAnswerVisuals({ focus: 'Which ad network ranks best for iOS games? Show the AppsFlyer Performance Index', previous: '', app: '' });
  assert.ok(visuals.some(v => v.id === 'appsflyer-pi-2026-ios-gaming'));
  const gallery = searchVisualKnowledge({ query: 'AppsFlyer Android non-gaming ad network power ranks', publisher: 'AppsFlyer', limit: 8 });
  const chart = gallery.visuals.find(v => v.id === 'appsflyer-pi-2026-android-non-gaming');
  assert.ok(chart);
  assert.match(chart!.credit!, /^AppsFlyer Performance Index 2026/);
  assert.match(chart!.caption, /not ROAS or payer cost/);
});

test('shared ranking notes stay out of unrelated questions', () => {
  for (const question of ['How should I repair a broken streak in Duolingo?', 'Write a TikTok hook for my meditation app', 'How do I price my annual plan?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith('appsflyer-')), question);
    assert.ok(!selectAnswerVisuals({ focus: question, previous: '', app: '' }).some(v => v.id.startsWith('appsflyer-')), question);
  }
});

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
import gamingProvenance from '../content/research/appsflyer-gaming-q3-2026-provenance.json';
import top5Provenance from '../content/research/appsflyer-top-5-trends-2026-provenance.json';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { retrieveKnowledge } from '../src/lib/knowledge';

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
  for (const question of ['How should I repair a broken streak in Duolingo?', 'Write a TikTok hook for my meditation app', 'How do I price my annual plan?', 'What launch strategy should my SaaS use?', 'Which action should I take after a failed match on my dating app?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith('appsflyer-')), question);
    assert.ok(!selectAnswerVisuals({ focus: question, previous: '', app: '' }).some(v => v.id.startsWith('appsflyer-')), question);
  }
});

test('Q3 gaming benchmarks keep exact rows, the payer-table discrepancy and gated-report limits', () => {
  const notes = KNOWLEDGE[slug];
  const cpi = notes.find(n => n.id === 'appsflyer-gaming-q3-2026-cpi')!;
  assert.match(cpi.summary, /\| Casino \| US \| \$24\.45 \| \$12\.68 \|/);
  assert.match(notes.find(n => n.id === 'appsflyer-gaming-q3-2026-retention')!.summary, /\| RPG \| Japan \| 43\.92% \|/);
  assert.match(notes.find(n => n.id === 'appsflyer-gaming-q3-2026-payers')!.summary, /Hypercasual is excluded.*treat Hypercasual payer values as unexplained/);
  assert.match(notes.find(n => n.id === 'appsflyer-performance-index-report')!.summary, /behind a contact form and was not read/);
  assert.match(notes.find(n => n.id === 'appsflyer-state-of-gaming-2026')!.summary, /press-release figures from its gated report/);
  assert.ok(!notes.some(n => n.id.includes('subscriptions')));
  assert.equal(notes.find(n => n.id === 'appsflyer-state-of-gaming-2026-gdr')!.evidence, 'curated');
  const hits = retrieveKnowledge(notes, { focus: 'What CPI should we expect for our Match game in the US on iOS?', previous: '', app: '' });
  assert.ok(hits.some(n => n.id === 'appsflyer-gaming-q3-2026-cpi'));
  const prompt = buildChatPrompt(founder, [{ role: 'user', content: 'What trial-to-paid rate should my subscription app expect?' }], 'normal', [slug], null);
  assert.match(prompt.persona, /never invent per-genre tables or rankings/);
  assert.match(prompt.persona, /Subscription benchmarks are out of scope for this pack/);
  assert.match(prompt.persona, /\/chat\/adapty-subscriptions/);
  assert.doesNotMatch(prompt.persona + prompt.context, /trialists|State of Subscriptions for Marketers/);
});

test('per-genre gaming charts are lossless renders that answer genre questions across mentors', async () => {
  assert.equal(gamingProvenance.assets.length, 44);
  for (const asset of gamingProvenance.assets) {
    const bytes = readFileSync(new URL('../' + asset.path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const decoded = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(createHash('sha256').update(decoded.data).digest('hex'), asset.decodedPixelsSha256);
  }
  const visuals = selectAnswerVisuals({ focus: 'Show me CPI by country for a Casino mobile game on iOS and Android', previous: '', app: '' });
  assert.ok(visuals.some(v => v.id === 'appsflyer-gaming-q3-cpi-casino'), JSON.stringify(visuals.map(v => v.id)));
  const retention = searchVisualKnowledge({ query: 'Match game Day 1 Day 7 retention Android', publisher: 'AppsFlyer', limit: 10 });
  assert.ok(retention.visuals.some(v => v.id === 'appsflyer-gaming-q3-retention-android-match'));
  assert.ok(retrieveMarketingKnowledge('What is good Day 1 retention for a puzzle mobile game?').some(n => n.id === 'appsflyer-gaming-q3-2026-retention'));
});

test('AppsFlyer gaming market findings reach other mentors only for game questions', () => {
  assert.ok(retrieveMarketingKnowledge('How many AI creatives do mobile game advertisers make, and how big is gaming UA spend?').some(n => n.id === 'appsflyer-gaming-2026-market'));
  assert.ok(!retrieveMarketingKnowledge('How should I write my onboarding copy?').some(n => n.id.startsWith('appsflyer-')));
  assert.ok(!retrieveMarketingKnowledge('How much UA spend should my SaaS put into LinkedIn?').some(n => n.id === 'appsflyer-gaming-2026-market'));
  assert.ok(!retrieveMarketingKnowledge('How fast is the Short Drama subscription app category growing in India?').some(n => n.id.startsWith('appsflyer-')));
});

test('Top 5 data trends 2026: chart renders match provenance, notes answer their questions and stay phrase-gated', async () => {
  assert.equal(top5Provenance.assets.length, 30);
  for (const asset of top5Provenance.assets) {
    const bytes = readFileSync(new URL('../' + asset.path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const decoded = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(decoded.info.width, asset.width);
    assert.equal(createHash('sha256').update(decoded.data).digest('hex'), asset.decodedPixelsSha256);
    assert.ok(asset.sourceUrl.startsWith(top5Provenance.sourceUrl + '#'));
    assert.doesNotMatch(asset.sourceUrl, /utm_|mkt_tok|afc_/);
  }
  assert.ok(retrieveMarketingKnowledge('Should my AI writing app start buying ChatGPT ads now?').some(n => n.id === 'appsflyer-top5-2026-chatgpt-ads'));
  assert.ok(selectAnswerVisuals({ focus: 'Which app categories get installs from ChatGPT ads?', previous: '', app: '' }).some(v => v.id.startsWith('appsflyer-top5-2026-chatgpt-ads')));
  const web = retrieveMarketingKnowledge('What share of conversions are retargeting on web vs app for ecommerce?').find(n => n.id === 'appsflyer-top5-2026-web-vs-app-conversions');
  assert.match(web!.summary, /\| eCommerce \| 5\.0% \/ 6\.2% \/ 88\.8% \| 50\.0% \/ 14\.7% \/ 35\.3% \|/);
  const ua = KNOWLEDGE[slug].find(n => n.id === 'appsflyer-top5-2026-ua-spend')!;
  assert.match(ua.summary, /iOS gaming \(\+36%\)/);
  assert.match(ua.summary, /Gaming \+31\.5%/);
  for (const question of ['I use ChatGPT to write my paywall copy, is that fine?', 'How do I build an AI agent app for travel planning?', 'Should I post the same video across platforms like TikTok and Reels?', 'How much UA spend should my SaaS put into LinkedIn?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith('appsflyer-top5')), question);
    assert.ok(!selectAnswerVisuals({ focus: question, previous: '', app: '' }).some(v => v.id.startsWith('appsflyer-top5')), question);
  }
});

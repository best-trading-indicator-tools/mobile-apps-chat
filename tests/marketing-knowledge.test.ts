import nomaanChart from '../content/research/nomaan-ahmed-provenance.json';
import timDesignVisuals from '../content/research/tim-gabe-design-visuals.json';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import designKnowledge from '../content/research/product-design-knowledge.json';
import sourceRecords from '../content/research/marketing-knowledge.json';
import qualityBaseline from '../content/research/mentor-quality-baseline.json';
import shortFormArchive from '../content/research/shortformsavage-archive.json';
import visualScenarios from '../content/research/founder-visual-scenarios.json';
import visualProvenance from '../content/research/founder-visual-provenance.json';
import viralFeatureVisuals from '../content/research/viral-feature-visual-provenance.json';
import juliaScenarios from '../content/research/julia-pintar-ugc-101-scenarios.json';
import juliaProvenance from '../content/research/julia-pintar-ugc-101-provenance.json';
import marcusProvenance from '../content/research/marcus-meta-workflows-provenance.json';
import gessicaVisualProvenance from '../content/research/gessica-meta-visual-provenance.json';
import appMagicDecadeProvenance from '../content/research/appmagic-decade-2026-provenance.json';
import appsFlyerProvenance from '../content/research/appsflyer-performance-index-2026-provenance.json';
import ikeaEffectProvenance from '../content/research/ikea-effect-provenance.json';
import appsFlyerGamingProvenance from '../content/research/appsflyer-gaming-q3-2026-provenance.json';
import yanmeProvenance from '../content/research/yanme-provenance.json';
import yasminCultBrandProvenance from '../content/research/yasmin-saira-cult-brand-provenance.json';
import growthGemsProvenance from '../content/research/growth-gems-provenance.json';
import thomasPetitXProvenance from '../content/research/thomas-petit-x-provenance.json';
import victorGoalsProvenance from '../content/research/victor-guo-content-goals-provenance.json';
import instagramMosseriProvenance from '../content/research/instagram-mosseri-visual-provenance.json';
import andreyStoryboardProvenance from '../content/research/andrey-chernyshuk-launch-storyboards-provenance.json';
import gobbiCarouselProvenance from '../content/research/matheus-gobbi-carousel-distribution-provenance.json';
import kwonStoryProvenance from '../content/research/daniel-kwon-story-market-fit-provenance.json';
import kwonFirstScreenProvenance from '../content/research/daniel-kwon-first-screen-story-provenance.json';
import redditGuideProvenance from '../content/research/agenticmatt-reddit-app-users-provenance.json';
import airbridgeAdTruthProvenance from '../content/research/airbridge-ad-truth-provenance.json';
import derickColdAdsProvenance from '../content/research/derick-carneiro-cold-ads-provenance.json';
import martinWangProvenance from '../content/research/martin-wang-personal-brand-provenance.json';
import briarCochranProvenance from '../content/research/briar-cochran-provenance.json';
import zachRanceProvenance from '../content/research/zach-rance-personal-brand-provenance.json';
import { retrieveMarketingKnowledge, marketingKnowledgeContext, searchMarketingPosts, selectAnswerVisuals, type MarketingVisual, type MarketingKnowledgeDocument } from '../src/lib/marketing-knowledge';
import { emptyAppProfile } from '../src/lib/app-profile';
import { publicMediaUrl } from '../src/lib/reply-visuals';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { POST as apiPost } from '../src/app/api/integrations/route';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import trialReelsPlaybookProvenance from '../content/research/instagram-trial-reels-playbook-2026-11-provenance.json';
import alexisHedleyProvenance from '../content/research/alexis-hedley-ugc-research-provenance.json';
import ericCosuleaProvenance from '../content/research/eric-cosulea-graceup-lab-notes-provenance.json';
import nicholasCalezProvenance from '../content/research/nicholas-calez-short-form-content-system-provenance.json';
import davidRazmadzeProvenance from '../content/research/david-razmadze-aso-localization-provenance.json';
import grokNov25Provenance from '../content/research/grok-marketing-2026-11-25-provenance.json';
import grokNov26Provenance from '../content/research/grok-marketing-2026-11-26-provenance.json';
import grokNov27Provenance from '../content/research/grok-marketing-2026-11-27-provenance.json';
import tuanStorytelling from '../content/research/tuan-le-storytelling-provenance.json';
import grokNov29Provenance from '../content/research/grok-marketing-2026-11-29-provenance.json';
import grokDec02Provenance from '../content/research/grok-marketing-2026-12-02-provenance.json';
import grokDec03Provenance from '../content/research/grok-marketing-2026-12-03-provenance.json';
import grokDec04Provenance from '../content/research/grok-marketing-2026-12-04-provenance.json';
import grokDec05Provenance from '../content/research/grok-marketing-2026-12-05-provenance.json';
import grokDec06Provenance from '../content/research/grok-marketing-2026-12-06-provenance.json';
import grokDec09Provenance from '../content/research/grok-marketing-2026-12-09-provenance.json';
import grokDec10Provenance from '../content/research/grok-marketing-2026-12-10-provenance.json';
import grokDec11Provenance from '../content/research/grok-marketing-2026-12-11-provenance.json';
import nevoDirectoriesProvenance from '../content/research/nevo-david-mcp-directories-provenance.json';
import xScoutNov27Provenance from '../content/research/x-for-you-scout-2026-11-27-provenance.json';
import jakeCoppenProvenance from '../content/research/jake-coppen-organic-outlier-playbook-provenance.json';
import pitaultProvenance from '../content/research/jeremy-pitault-1633-app-videos-provenance.json';
import poundsProvenance from '../content/research/pounds-ai-animated-ads-provenance.json';
import dormionProvenance from '../content/research/robin-dormion-viral-formats-provenance.json';
import alonziProvenance from '../content/research/vincent-alonzi-trendtrack-provenance.json';
import hamzaAlsamraeeProvenance from '../content/research/hamza-alsamraee-provenance.json';
import maxHirschPaywallProvenance from '../content/research/max-hirsch-paywall-playbook-provenance.json';
import tallyAiSearchProvenance from '../content/research/tally-ai-search-provenance.json';
import tapcookNeateatProvenance from '../content/research/tapcook-vs-neateat-provenance.json';
import sweatmatesProvenance from '../content/research/sweatmates-comment-seeding-provenance.json';
import sparkAdsXProvenance from '../content/research/spark-ads-x-2026-11-21-provenance.json';
import adaptyAppleAdsProvenance from '../content/research/adapty-apple-ads-2026-provenance.json';
import adaptyGoogleSearchProvenance from '../content/research/adapty-google-search-2026-provenance.json';
import jamilRashidProvenance from '../content/research/jamil-rashid-creative-system-provenance.json';
import idanFrenkelProvenance from '../content/research/idan-frenkel-winning-ad-from-zero-provenance.json';
import miniDramaProvenance from '../content/research/mini-drama-director-provenance.json';
import gumpViralFormatsProvenance from '../content/research/gump-viral-formats-provenance.json';
import parkPlaybookProvenance from '../content/research/david-park-creator-playbook-provenance.json';
import denisKimProvenance from '../content/research/denis-kim-creative-system-provenance.json';
import johnnyKamProvenance from '../content/research/johnny-kam-dtc-scaling-provenance.json';
import williamKastProvenance from '../content/research/william-kast-meta-flywheel-provenance.json';
import xScoutDec06Provenance from '../content/research/x-for-you-scout-2026-12-06-provenance.json';
import xScoutDec08Provenance from '../content/research/x-for-you-scout-2026-12-08-provenance.json';
import xScoutDec09Provenance from '../content/research/x-for-you-scout-2026-12-09-provenance.json';
import xScoutDec11Provenance from '../content/research/x-for-you-scout-2026-12-11-provenance.json';
import xScoutDec11SoirProvenance from '../content/research/x-for-you-scout-2026-12-11-soir-provenance.json';
import xScoutDec12SoirProvenance from '../content/research/x-for-you-scout-2026-12-12-soir-provenance.json';
import xScoutDec13Provenance from '../content/research/x-for-you-scout-2026-12-13-provenance.json';
import xScoutDec10Provenance from '../content/research/x-for-you-scout-2026-12-10-provenance.json';
import xScoutDec10EveningProvenance from '../content/research/x-for-you-scout-2026-12-10-soir-provenance.json';
import markOfferguyProvenance from '../content/research/mark-builds-brands-offerguy-2026-12-09-provenance.json';
import ladderJobsProvenance from '../content/research/intelligent-artifice-marketingmax-sprout-2026-12-10-provenance.json';
import gregAgentsGuideProvenance from '../content/research/greg-isenberg-ai-agents-guide-provenance.json';
import anNayalProvenance from '../content/research/an-nayal-tiktok-distribution-provenance.json';
import appsFlyerTop5Provenance from '../content/research/appsflyer-top-5-trends-2026-provenance.json';

const sources = [...sourceRecords, ...designKnowledge] as MarketingKnowledgeDocument[];

const query = (focus: string, previous = '', app = '') => ({ focus, previous, app });
const video = 'https://x.com/victorgu0/status/2117693795076854052';

test('Gessica slide visuals preserve captured pixels, evidence limits and shared delivery', async () => {
  const notes = sources.filter(note => note.id.startsWith('gessica-meta-2026-'));
  assert.equal(notes.length, 11);
  assert.equal(notes.flatMap(note => note.visuals).length, 6);
  for (const asset of gessicaVisualProvenance.assets) {
    const note = notes.find(note => note.id === asset.sourceId)!;
    const visual = note.visuals.find(visual => visual.id === asset.visualId)!;
    assert.ok(visual && 'sourceSlide' in visual && 'sourceUrl' in visual);
    assert.equal(visual.sourceSlide, asset.sourceSlide);
    assert.ok(note.sourceSlides?.includes(asset.sourceSlide));
    assert.equal(visual.sourceUrl, asset.sourceUrl);
    assert.ok(new URL(asset.sourceUrl).searchParams.get('node-id'));
    assert.equal(visual.basis, asset.basis);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.match(visual.caption, /Gessica Bicego, slide/);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.width, asset.width);
    assert.equal(metadata.height, asset.height);
    assert.equal(metadata.format, 'webp');
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
    const selected = selectAnswerVisuals(query(asset.question));
    assert.equal(selected[0]?.id, asset.visualId, asset.question);
    const prose = retrieveMarketingKnowledge(asset.question);
    assert.equal(prose[0]?.id, asset.sourceId);
    assert.equal(prose[0].recommendationPriority?.level, 'high');
    assert.ok(JSON.stringify(prose).length <= 8000);
    const host = await executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question: asset.question }) as { sharedMarketing: { visuals: typeof selected } };
    assert.deepEqual(host.sharedMarketing.visuals, selected);
    const search = await executeIntegrationTool('search_visual_knowledge', { query: asset.question, publisher: 'Gessica Bicego' }) as { visuals: { id: string }[] };
    assert.equal(search.visuals[0]?.id, asset.visualId);
    for (const delivery of [undefined, 'voice'] as const) {
      const web = buildChatPrompt(getFounder('marc-louvion')!, [{ role: 'user', content: asset.question }], 'normal', ['marc-louvion'], null, false, undefined, delivery);
      assert.ok(web.context.includes(visual.url));
      assert.ok(web.context.includes(visual.caption));
    }
  }
  for (const question of ['Fix my HTML meta tags', 'How do I find my first SaaS customers?', 'How do I grow organically on Instagram?']) {
    assert.ok(!selectAnswerVisuals(query(question, 'Gessica Meta ads spend ladder')).some(visual => visual.id.startsWith('gessica-')));
  }
  const visuals = notes.flatMap(note => note.visuals);
  assert.match(visuals.find(v => v.id === 'gessica-attribution-triangulation')!.caption, /not an industry benchmark/);
  assert.match(visuals.find(v => v.id === 'gessica-creative-testing-budget')!.caption, /without explanation/);
  assert.match(visuals.find(v => v.id === 'gessica-monthly-spend-ladder')!.caption, /does not match slide 21/);
  const response = await apiPost(new Request('http://localhost/api/integrations', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool: 'search_visual_knowledge', arguments: { publisher: 'Gessica Bicego', limit: 8 } }),
  }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).visuals.length, 6);
});

test('Marcus workflows remain shared and available across website, voice, MCP and HTTP', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith('marcus-meta-workflows-2026-'));
  assert.equal(scenarios.length, 10);
  assert.equal(getFounder('marcus-burke'), undefined);
  assert.ok(!Object.values(KNOWLEDGE).flat().some(note => note.id.startsWith('marcus-meta-')));
  for (const scenario of scenarios) {
    const expected = retrieveMarketingKnowledge(scenario.question);
    const note = expected.find(n => n.id === scenario.sourceId);
    assert.ok(note, scenario.question);
    assert.equal(note.activationScope, 'meta-ads');
    assert.match(note.coverage, /All 41 slide images visually reviewed/);
    assert.match(note.application, /Sauce synthesis/);
    assert.ok(expected[0].id.startsWith('gessica-meta-2026-'), 'Retain the user’s earlier editorial priority');
    assert.ok(JSON.stringify(expected).length <= 8000);
    assert.equal(new Set(expected.map(n => n.id)).size, expected.length);
    const search = await executeIntegrationTool('search_marketing_knowledge', { query: scenario.question }) as { sources: typeof expected };
    assert.deepEqual(search.sources, expected);
    for (const slug of ['marc-louvion', 'julia-pintar']) {
      const host = await executeIntegrationTool('get_persona_context', { slug, question: scenario.question }) as { sourceNotes: { id: string }[]; sharedMarketing: { sources: typeof expected } };
      assert.deepEqual(host.sharedMarketing.sources, expected);
      assert.ok(!host.sourceNotes.some(n => n.id.startsWith('marcus-meta-')));
      for (const delivery of [undefined, 'voice'] as const) {
        const web = buildChatPrompt(getFounder(slug)!, [{ role: 'user', content: scenario.question }], 'normal', [slug], null, false, undefined, delivery);
        assert.ok(web.context.includes(JSON.stringify(note)));
      }
    }
  }
  for (const question of ['Fix my HTML meta tags', 'Organic Instagram audience research', 'Google Ads workflow automation', 'Apple Search Ads value rules', 'Why do users cancel after the trial?']) {
    assert.ok(!retrieveMarketingKnowledge(query(question, scenarios[0].question, 'An app running Meta ads')).some(n => n.id.startsWith('marcus-meta-')), question);
    assert.ok(!selectAnswerVisuals(query(question, scenarios[0].question, 'An app running Meta ads')).some(v => v.id.startsWith('marcus-')), question);
  }
  assert.ok(!selectAnswerVisuals(query('How do I find my first SaaS customers?')).some(v => v.id.startsWith('marcus-')));
  assert.ok(retrieveMarketingKnowledge(query('Tell me more', scenarios[1].question)).some(n => n.id === scenarios[1].sourceId));
  const response = await apiPost(new Request('http://localhost/api/integrations', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool: 'search_marketing_knowledge', arguments: { query: scenarios[0].question } }),
  }));
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).sources, retrieveMarketingKnowledge(scenarios[0].question));
});

test('Marcus slide coverage, source limits and saved original visuals remain traceable', async () => {
  const notes = sources.filter(n => n.id.startsWith('marcus-meta-workflows-2026-'));
  assert.equal(notes.length, marcusProvenance.noteCount);
  assert.deepEqual(marcusProvenance.slides.map(s => s.slide), Array.from({ length: 41 }, (_, i) => i + 1));
  for (const slide of marcusProvenance.slides) {
    assert.match(slide.sha256, /^[a-f0-9]{64}$/);
    assert.deepEqual(slide.noteIds, notes.filter(n => n.sourceSlides?.includes(slide.slide)).map(n => n.id));
    if (!slide.noteIds.length) assert.ok([1, 2, 41].includes(slide.slide));
  }
  const byId = (key: string) => notes.find(n => n.id === `marcus-meta-workflows-2026-${key}`)!;
  assert.match(byId('decision-memory').limits, /Acceptance is not correctness/);
  assert.match(byId('breakdown-reporting').summary, /rounded inputs gives about \$103 and \$89/);
  assert.match(byId('value-rules').summary, /proposed next step, not an observed outcome/);
  assert.match(byId('onboarding-fit').summary, /not ads placed inside ChatGPT/);
  assert.match(byId('production').limits, /do not override the user’s references/);
  assert.match(byId('account-xray').limits, /not downloaded, audited or executed/);
  assert.equal(marcusProvenance.savedVisuals.length, 5);
  for (const asset of marcusProvenance.savedVisuals) {
    const file = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(file).digest('hex'), asset.sha256);
    assert.equal(asset.sha256, marcusProvenance.slides.find(s => s.slide === asset.sourceSlide)?.sha256);
    const metadata = await sharp(file).metadata();
    assert.equal(metadata.width, 1280);
    assert.equal(metadata.height, 720);
    const visual = notes.flatMap(n => n.visuals).find(v => v.id === asset.id)!;
    assert.ok(visual);
    assert.ok('sourceSlide' in visual && 'sourceUrl' in visual);
    assert.equal(visual.sourceSlide, asset.sourceSlide);
    assert.equal(visual.sourceUrl, marcusProvenance.sourceUrl);
    assert.match(visual.caption, /Marcus Burke, slide/);
  }
  const cases = [
    ['Marcus Burke Meta workflow architecture live data SOP memory', 'marcus-workflow-architecture'],
    ['Compare Meta cost per trial and paying-customer CAC', 'marcus-trial-cost-vs-paid-cac'],
    ['Show Marcus Burke Meta age value rules', 'marcus-age-value-rules'],
    ['Meta ad promise and onboarding coherence diagram', 'marcus-ad-onboarding-coherence'],
    ['Marcus Burke iterative AI production recipe per ad style', 'marcus-iterative-ad-production'],
  ];
  for (const [question, id] of cases) {
    assert.equal(selectAnswerVisuals(query(question))[0]?.id, id);
    const host = await executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question }) as { sharedMarketing: { visuals: { id: string }[] } };
    assert.ok(host.sharedMarketing.visuals.some(v => v.id === id));
  }
});

test('Gessica Meta guidance leads relevant decisions across chat, voice and integrations', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith('gessica-meta-2026-'));
  assert.equal(scenarios.length, 11);
  assert.equal(getFounder('gessica-bicego'), undefined);
  for (const scenario of scenarios) {
    const expected = retrieveMarketingKnowledge(scenario.question);
    assert.equal(expected[0]?.id, scenario.sourceId, scenario.question);
    assert.equal(expected[0].recommendationPriority?.level, 'high');
    assert.ok(expected[0].sourceSlides?.length);
    assert.equal(expected[0].publishedAt, '2026-10-21');
    assert.match(expected[0].coverage, /All 27 slides visually reviewed/);
    assert.match(expected[0].limits, /not independently audited/);
    assert.ok(JSON.stringify(expected).length <= 8000);
    assert.equal(new Set(expected.map(note => note.id)).size, expected.length);
    const search = await executeIntegrationTool('search_marketing_knowledge', { query: scenario.question }) as { sources: typeof expected };
    assert.deepEqual(search.sources, expected);
    for (const slug of ['marc-louvion', 'julia-pintar', 'karol-zdebel']) {
      const host = await executeIntegrationTool('get_persona_context', { slug, question: scenario.question }) as { sourceNotes: { id: string }[]; sharedMarketing: { sources: typeof expected } };
      assert.deepEqual(host.sharedMarketing.sources, expected);
      assert.ok(!host.sourceNotes.some(note => note.id.startsWith('gessica-meta-2026-')));
      for (const delivery of [undefined, 'voice'] as const) {
        const web = buildChatPrompt(getFounder(slug)!, [{ role: 'user', content: scenario.question }], 'normal', [slug], null, false, undefined, delivery);
        assert.ok(web.context.includes(JSON.stringify(expected[0])));
        assert.match(web.context, /editorial preference does not upgrade evidence quality/);
      }
    }
  }
  const response = await apiPost(new Request('http://localhost/api/integrations', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool: 'search_marketing_knowledge', arguments: { query: scenarios[0].question } }),
  }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).sources[0].id, scenarios[0].sourceId);
});

test('Meta editorial priority respects channel, current intent, source limits and context budget', () => {
  for (const question of ['How should I run Facebook ads?', 'How should I run Instagram ads?', 'What does Gessica Bicego recommend?', 'ABO or CBO?']) {
    assert.ok(retrieveMarketingKnowledge(question)[0]?.id.startsWith('gessica-meta-2026-'), question);
  }
  for (const question of ['Fix my HTML meta tags', 'Help me grow organically on Instagram', 'How do I scale Google Search ads?', 'How should I run Apple Search Ads?', 'Why are users cancelling after the trial?', 'My aborted build needs debugging', 'How do I hire a SaaS sales team?']) {
    assert.ok(!retrieveMarketingKnowledge(query(question, 'How do I run Meta ads?', 'Fitness app scaling Meta ads')).some(note => note.id.startsWith('gessica-meta-2026-')), question);
  }
  const followup = retrieveMarketingKnowledge(query('Tell me more', 'Should I choose ABO or CBO for Meta ads?'));
  assert.equal(followup[0]?.id, 'gessica-meta-2026-budget-control');
  for (const budget of [0, 200, 1900, 3000, 5000, 8000]) {
    const notes = retrieveMarketingKnowledge('Meta ads creative testing concepts and iterations', budget);
    assert.ok(!notes.length || JSON.stringify(notes).length <= budget, `${budget}`);
  }
  const testing = sources.find(note => note.id === 'gessica-meta-2026-creative-testing')!;
  assert.match(testing.summary, /different per-test cost without explaining/);
  assert.match(testing.limits, /not significance thresholds/);
  const measurement = sources.find(note => note.id === 'gessica-meta-2026-measurement')!;
  assert.match(measurement.summary, /not an industry benchmark/);
  assert.match(measurement.limits, /View-through does not prove causality/);
});

test('removed Jake Castillo remains a shared source without restoring his persona or voice', async () => {
  const { PERSONAS } = await import('../src/data/personas.generated');
  const { PREPARED_VOICES } = await import('../src/lib/prepared-voices');
  assert.equal(getFounder('jake-castillo'), undefined);
  for (const registry of [PERSONAS, KNOWLEDGE, PREPARED_VOICES]) assert.equal(registry['jake-castillo'], undefined);
  for (const path of ['public/avatars/jake-castillo.jpg', 'public/voices/jake-castillo.wav', 'content/founders/jake-castillo/persona.md']) {
    await assert.rejects(readFile(join(process.cwd(), path)), { code: 'ENOENT' });
  }
  await assert.rejects(executeIntegrationTool('get_persona_context', { slug: 'jake-castillo', question: 'influencers for app' }), /Unknown persona/);
  assert.ok(!retrieveMarketingKnowledge('How do I find my first SaaS customers?').some(note => note.id === 'jake-castillo-shared-cancellation-user-research'));

  for (const question of ['influencers for app', 'Should I pay influencers upfront?', 'How do I compare creator RPM and CPM before renewing an influencer deal?']) {
    const expected = retrieveMarketingKnowledge(question);
    assert.ok(expected.some(note => note.id.startsWith('jake-castillo-shared-')), question);
    const result = await executeIntegrationTool('search_marketing_knowledge', { query: question }) as { sources: typeof expected };
    assert.deepEqual(result.sources, expected);
    for (const slug of ['marc-louvion', 'julia-pintar']) {
      const web = buildChatPrompt(getFounder(slug)!, [{ role: 'user', content: question }], 'normal', [slug], null);
      const host = await executeIntegrationTool('get_persona_context', { slug, question }) as { sourceNotes: { id: string }[]; sharedMarketing: { sources: typeof expected } };
      assert.deepEqual(host.sharedMarketing.sources, expected);
      assert.ok(!host.sourceNotes.some(note => note.id.startsWith('jake-castillo-shared-')));
      for (const note of expected.filter(note => note.id.startsWith('jake-castillo-shared-'))) {
        assert.ok(web.context.includes(JSON.stringify(note)));
        assert.match(note.author, /Jake Castillo/);
        assert.match(note.coverage, /No new source or media review/);
        assert.match(note.limits, /not the selected mentor’s experience/);
      }
    }
  }
});

test('Short Form Savages remains a source with explicit archive and media coverage', async () => {
  const { posts, coverage } = shortFormArchive;
  const reviewed = sources.filter(note => note.id.startsWith('shortformsavage-'));
  assert.equal(posts.length, coverage.capturedPosts);
  assert.equal(new Set(posts.map(post => post.id)).size, posts.length);
  assert.equal(coverage.profilePostCount - posts.length, coverage.missingFromDisplayedCount);
  assert.equal(coverage.exhaustive, false);
  assert.equal(reviewed.length, coverage.curatedNotes);
  assert.equal(posts.filter(post => post.curated).length, reviewed.length);
  assert.ok(!getFounder('shortformsavage'));
  assert.ok(!Object.values(KNOWLEDGE).flat().some(note => note.id.startsWith('shortformsavage-')));
  for (const post of posts) {
    assert.equal(post.url, `https://x.com/shortformsavage/status/${post.id}`);
    assert.ok(post.excerpt.split(/\s+/).filter(Boolean).length <= 20);
    assert.match(post.textSha256, /^[a-f0-9]{64}$/);
    assert.ok(post.publishedAt >= coverage.oldest && post.publishedAt <= coverage.newest);
  }
  for (const note of reviewed) {
    assert.ok(posts.some(post => post.curated && post.url === note.url));
    assert.match(note.coverage, /Attached media and creator profiles were not reviewed/);
    assert.match(note.limits, /unaudited/);
    assert.match(note.application, /Sauce synthesis/);
  }
  const hypotheses = reviewed.find(note => note.id.endsWith('2115747974303080948'))!;
  assert.match(hypotheses.summary, /nomadtable_tales name is hypothetical/);
  assert.deepEqual(hypotheses.creatorAccounts, []);

  const seen = new Set<string>();
  let offset: number | null = 0;
  while (offset !== null) {
    const page = await executeIntegrationTool('search_marketing_posts', { offset, limit: 50 }) as ReturnType<typeof searchMarketingPosts>;
    assert.deepEqual(page.coverage, coverage);
    assert.equal(page.total, posts.length);
    for (const post of page.posts) {
      assert.ok(!seen.has(post.id));
      seen.add(post.id);
    }
    offset = page.nextOffset;
  }
  assert.equal(seen.size, posts.length);
  assert.equal(searchMarketingPosts({ query: posts[0].id }).posts[0].id, posts[0].id);
  assert.equal(searchMarketingPosts({ query: 'byebossofficial' }).posts[0].id, '1988562342666211779');
  for (const args of [{ offset: -1 }, { limit: 51 }, { limit: 1.5 }, { query: 'x'.repeat(1001) }, { apiKey: 'not-accepted' }]) {
    await assert.rejects(executeIntegrationTool('search_marketing_posts', args));
  }
  const response = await apiPost(new Request('http://localhost/api/integrations', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool: 'search_marketing_posts', arguments: { offset: 50, limit: 20 } }),
  }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), searchMarketingPosts({ offset: 50, limit: 20 }));
});

test('format recommendations follow the currently selected app in website and voice context', () => {
  const question = 'Which UGC video formats should I test?';
  const cases = [
    ['Fitness workout tracker for gym beginners', '2077669311498309706'],
    ['Spanish budgeting app for personal finance', '2108213076147474528'],
    ['B2B web scraping SaaS for developers', '2083151437337333914'],
  ];
  const founder = getFounder('marc-louvion')!;
  let previousApp = { ...emptyAppProfile(), description: cases[0][0], attachedScreenshots: [], screenshotNote: '' };
  for (const [description, id] of cases) {
    const appContext = { ...emptyAppProfile(), description, attachedScreenshots: [], screenshotNote: '' };
    const expected = retrieveMarketingKnowledge(query(question, '', description));
    assert.ok(expected.some(note => note.id === `shortformsavage-${id}`), description);
    assert.ok(JSON.stringify(expected).length <= 8000);
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [
        { role: 'user', content: 'Give me fitness videos', appContext: previousApp },
        { role: 'user', content: question, appContext },
      ], 'normal', [founder.slug], null, false, undefined, delivery);
      const actual = JSON.parse(context.split('<marketing_knowledge>\n')[1].split('\n</marketing_knowledge>')[0]);
      assert.deepEqual(actual, expected);
      assert.match(context, /not the selected mentor’s experience/);
    }
    for (const unrelated of ['Fix my CSS layout', 'Why are users cancelling after the trial?']) {
      assert.ok(!retrieveMarketingKnowledge(query(unrelated, question, description)).some(note => note.id.startsWith('shortformsavage-')));
    }
    assert.ok(retrieveMarketingKnowledge(query('Tell me more', question, description)).some(note => note.id === `shortformsavage-${id}`));
    previousApp = appContext;
  }
});

test('public niche keywords retrieve the same attributed creator examples through integrations', async () => {
  const question = 'What UGC slideshow format can a gym workout app learn from Stronger?';
  const expected = retrieveMarketingKnowledge(question);
  assert.ok(expected.some(note => note.id === 'shortformsavage-2077669311498309706'));
  const host = await executeIntegrationTool('search_marketing_knowledge', { query: question }) as { sources: typeof expected };
  assert.deepEqual(host.sources, expected);
  const mentor = await executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question }) as { sourceNotes: { id: string }[]; sharedMarketing: { sources: typeof expected } };
  assert.deepEqual(mentor.sharedMarketing.sources, expected);
  assert.ok(!mentor.sourceNotes.some(note => note.id.startsWith('shortformsavage-')));
});

test('shared lessons answer SaaS and app marketing questions without leaking into unrelated topics', () => {
  for (const question of ['How can my SaaS go viral?', 'How should I market a mobile app?', 'How do I find small account outliers?', 'Should I scale UGC creators?', 'How does supply and demand affect content?']) {
    const notes = retrieveMarketingKnowledge(question);
    if (question === 'How should I market a mobile app?') assert.ok(notes.some(n => /content.market.fit|viral content/i.test(n.title)));
    else assert.equal(notes[0]?.url, video, question);
    assert.ok(JSON.stringify(notes).length <= 8000);
    assert.match(notes[0].author, /Victor Guo|Joseph Choi/);
    assert.match(notes[0].application, /Sauce synthesis/);
    assert.match(notes[0].limits, /self-reported|independently audited/);
  }
  for (const question of ['Fix my CSS layout', '']) {
    assert.equal(marketingKnowledgeContext(query(question, 'How do I market my app?', 'We want viral TikTok videos')), '');
  }
  assert.equal(retrieveMarketingKnowledge(query('Tell me more', 'How do I scale UGC creators?'))[0]?.url, video);
  assert.deepEqual(retrieveMarketingKnowledge('viral marketing', 200), []);
});

test('topic selection exposes the relevant original diagram and preserves its evidence label', async () => {
  const examples = [
    ['How do supply and demand shape content?', 'supply-demand'],
    ['How do niches and formats compete?', 'niches-formats'],
    ['Find small-account outliers using follower counts', 'small-account-outliers'],
    ['Should I scale to more UGC creators despite a lower hit rate?', 'creator-scale'],
    ['Explain the long tail and portfolio distribution of views', 'views-distribution'],
    ['Why is our format saturated and declining?', 'format-saturation'],
  ];
  for (const [question, id] of examples) {
    const source = retrieveMarketingKnowledge(question)[0];
    assert.equal(source?.visuals[0]?.id, id, question);
    assert.ok(source.visuals.length <= 2);
    assert.ok(JSON.stringify([source]).length <= 8000);
  }
  for (const source of sources.filter(s => s.url === video)) {
    assert.equal(new Set(source.visuals.map(v => v.id)).size, source.visuals.length);
    for (const visual of source.visuals) {
      assert.equal(publicMediaUrl(visual.url), visual.url);
      assert.ok(['conceptual', 'illustrative'].includes(visual.basis));
      assert.match(visual.caption, /Victor Guo/);
      assert.ok(typeof visual.timestampSeconds === 'number' && visual.timestampSeconds > 0 && visual.timestampSeconds < 533.248);
      const path = join(process.cwd(), 'public', new URL(visual.url).pathname);
      const metadata = await sharp(await readFile(path)).metadata();
      assert.equal(metadata.width, 1920);
      assert.equal(metadata.height, 1080);
      assert.equal(metadata.format, 'webp');
    }
  }
});

test('website, voice and host integrations share the source without assigning it to a mentor', async () => {
  const question = 'How do I scale a proven format with UGC creators?';
  const expected = retrieveMarketingKnowledge(question);
  for (const slug of ['marc-louvion', 'julia-pintar', 'karol-zdebel']) {
    const founder = getFounder(slug)!;
    assert.ok(founder, slug);
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [{ role: 'user', content: question }], 'normal', [slug], null, false, undefined, delivery);
      const actual = JSON.parse(context.split('<marketing_knowledge>\n')[1].split('\n</marketing_knowledge>')[0]);
      assert.deepEqual(actual, expected);
      assert.match(context, /not the selected mentor’s experience/);
      assert.match(context, /Voice replies should explain the concept/);
    }
    const host = await executeIntegrationTool('get_persona_context', { slug, question }) as { sourceNotes: { id: string }[]; sharedMarketing: { sources: typeof expected } };
    assert.deepEqual(host.sharedMarketing.sources, expected);
    assert.ok(!host.sourceNotes.some(note => note.id === expected[0].id));
  }
  const response = await apiPost(new Request('http://localhost/api/integrations', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tool: 'search_marketing_knowledge', arguments: { query: question } }),
  }));
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).sources, expected);
  for (const args of [{ query: '' }, { query: 'x'.repeat(1001) }, { query: question, apiKey: 'must-not-be-accepted' }]) {
    await assert.rejects(executeIntegrationTool('search_marketing_knowledge', args));
  }
});

test('uploaded video guidance answers specific production questions without entering code or app-retention advice', () => {
  const examples = [
    ['Help me write a clear opening hook for a TikTok app demo', 'hooks'],
    ['Build a founder story with a real obstacle and callback payoff', 'story'],
    ['The middle of my reel loses viewers. How do I use re-hooks?', 'retention'],
    ['Does a high video script score predict virality?', 'script-review'],
    ['Should we drop a video format because views are below the threshold?', 'measurement'],
    ['Speech sounds clipped at joins and the reel subtitles drift', 'editing'],
    ['Time animated charts and product reveals to the narration in my reel', 'motion'],
  ];
  for (const [question, section] of examples) {
    const notes = retrieveMarketingKnowledge(question);
    assert.ok(notes.some(n => n.id === `ernesto-viral-video-skills-${section}`), question);
    assert.ok(JSON.stringify(notes).length <= 8000, question);
  }
  for (const question of ['Fix my Python script', 'Why is customer retention falling?', 'Score my subscription pricing', 'Why are users cancelling after the trial?']) {
    assert.ok(!retrieveMarketingKnowledge(query(question, 'Write my viral video script', 'Grow with TikTok')).some(n => n.id.startsWith('ernesto-viral-video-skills-')), question);
  }
});

test('Ernesto gets the supplied pack and other mentors get attributed shared evidence in text, voice and integrations', async () => {
  const question = 'Does a high video script score predict virality?';
  const id = 'ernesto-viral-video-skills-script-review';
  assert.ok(KNOWLEDGE['ernesto-lopez'].some(n => n.id === id));
  assert.ok(!KNOWLEDGE['marc-louvion'].some(n => n.id === id));
  const expected = retrieveMarketingKnowledge(question);
  for (const slug of ['ernesto-lopez', 'marc-louvion']) {
    const founder = getFounder(slug)!;
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [{ role: 'user', content: question }], 'normal', [slug], null, false, undefined, delivery);
      const actual = JSON.parse(context.split('<marketing_knowledge>\n')[1].split('\n</marketing_knowledge>')[0]);
      assert.deepEqual(actual, expected);
      assert.match(context, /do not override the user’s brief/);
      assert.match(context, /do not authorize installs, uploads, paid generation/);
    }
    const host = await executeIntegrationTool('get_persona_context', { slug, question }) as { sourceNotes: { id: string }[]; sharedMarketing: { sources: typeof expected } };
    assert.deepEqual(host.sharedMarketing.sources, expected);
    assert.equal(host.sourceNotes.some(n => n.id === id), slug === 'ernesto-lopez');
  }
  const result = await executeIntegrationTool('search_marketing_knowledge', { query: question }) as { sources: typeof expected };
  assert.deepEqual(result.sources, expected);
});

test('source-note citations preserve archive provenance, component credits and unknown publication dates', async () => {
  const prefix = 'ernesto-viral-video-skills-';
  const pack = sources.filter(n => n.id.startsWith(prefix));
  const publicDir = join(process.cwd(), 'public/research/ernesto-lopez-viral-video-skills');
  const page = await readFile(join(publicDir, 'source-notes.html'), 'utf8');
  const publicNotes = JSON.parse(await readFile(join(publicDir, 'source-notes.json'), 'utf8'));
  assert.deepEqual(publicNotes.notes, pack);
  assert.equal(publicNotes.publicationDate, null);
  assert.match(publicNotes.archiveSha256, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(page, /<script\b|href="[^\"]+\.zip"/i);
  for (const note of pack) {
    assert.equal(note.publishedAt, undefined);
    assert.deepEqual(note.visuals, []);
    const key = note.id.slice(prefix.length);
    assert.ok(page.includes(`id="${key}"`));
    assert.equal(new URL(note.url).hash, `#${key}`);
    assert.match(note.limits, /ZIP file timestamps are not publication evidence/);
    if (['editing', 'motion'].includes(key)) assert.match(note.author, /Riccardo \(Martes AI\)/);
    else assert.match(note.author, /Ernesto Lopez.*attributed by the user/);
  }
  const score = pack.find(n => n.id === prefix + 'script-review')!;
  assert.match(score.summary, /cannot verify truth/);
  assert.match(score.limits, /high score is not evidence/);
});

test('all 19 added visuals are reachable by topic with the same web, voice and integration evidence', async () => {
  assert.equal(visualScenarios.length, 19);
  const founder = getFounder('karol-zdebel')!;
  for (const scenario of visualScenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    const source = notes.find(n => n.id === scenario.sourceId);
    assert.ok(source, scenario.sourceId);
    assert.ok(source.visuals.some(v => v.id === scenario.visualId), scenario.visualId);
    assert.ok(JSON.stringify(notes).length <= 8000);
    assert.ok(source.author && source.coverage && source.limits);
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [{ role: 'user', content: scenario.question }], 'normal', [founder.slug], null, false, undefined, delivery);
      const actual = JSON.parse(context.split('<marketing_knowledge>\n')[1].split('\n</marketing_knowledge>')[0]);
      assert.deepEqual(actual, notes);
    }
    const result = await executeIntegrationTool('search_marketing_knowledge', { query: scenario.question }) as { sources: typeof notes };
    assert.deepEqual(result.sources, notes);
    assert.ok(!KNOWLEDGE[founder.slug].some(n => n.id === source.id));
  }
});

test('ordinary questions retrieve useful visuals without requiring a founder name', () => {
  const cases = [
    ['Where does our onboarding funnel leak between landing and trial?', 'marc-onboarding-funnel'],
    ['Our title and thumbnail promise something the opening never delivers.', 'matt-title-thumbnail-opening'],
    ['Does higher paywall exposure cause higher ARPU?', 'jake-paywall-scatter'],
    ['Do discounts need to wait until conversion plateaus?', 'vahe-discount-plateau'],
    ['Our signup conversion jumped after filtering bots. What does it mean?', 'jon-after-bot-filter'],
    ['What if our operating costs exclude GPU compute?', 'pieter-operating-costs'],
    ['Compare native and rewarded ad formats for hybrid monetization.', 'adapty-ad-formats'],
  ];
  for (const [question, visualId] of cases) assert.ok(retrieveMarketingKnowledge(question)[0]?.visuals.some(v => v.id === visualId), question);
  assert.deepEqual(retrieveMarketingKnowledge('Fix my Python script'), []);
  assert.ok(retrieveMarketingKnowledge('Why is customer retention falling?').some(n => n.visuals.some(v => v.stage === 'retention')));
  assert.ok(retrieveMarketingKnowledge('How should I price my subscription?').some(n => n.visuals.some(v => v.stage === 'monetization')));
});

test('viral-feature examples keep their publisher images and provenance in shared research', async () => {
  for (const asset of viralFeatureVisuals.assets) {
    const source = sources.find(note => note.visuals.some(visual => visual.id === asset.visualId));
    assert.ok(source, asset.visualId);
    const response = await executeIntegrationTool('search_visual_knowledge', { query: source.title, limit: 4 });
    assert.ok((response as { visuals: MarketingVisual[] }).visuals.some(visual =>
      visual.id === asset.visualId && visual.sourceUrl === asset.sourcePage && visual.basis === 'product-example'));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height], [asset.width, asset.height]);
  }
});

test('saved visual assets match reviewed provenance and keep data distinct from concepts', async () => {
  const allVisuals = sources.flatMap(n => n.visuals);
  assert.equal(allVisuals.length, 145 + viralFeatureVisuals.assets.length + timDesignVisuals.assets.length + appMagicDecadeProvenance.assets.length + appsFlyerProvenance.assets.length + appsFlyerGamingProvenance.assets.length + ikeaEffectProvenance.assets.length + yanmeProvenance.assets.length + yasminCultBrandProvenance.assets.length + growthGemsProvenance.visuals.length + thomasPetitXProvenance.assets.length + victorGoalsProvenance.assets.length + andreyStoryboardProvenance.assets.length + instagramMosseriProvenance.assets.length + gobbiCarouselProvenance.assets.length + kwonStoryProvenance.assets.length + kwonFirstScreenProvenance.assets.length + redditGuideProvenance.assets.length + airbridgeAdTruthProvenance.assets.length + martinWangProvenance.assets.length + zachRanceProvenance.assets.length + alexisHedleyProvenance.assets.length + ericCosuleaProvenance.assets.length + nicholasCalezProvenance.assets.length + davidRazmadzeProvenance.assets.length + grokNov25Provenance.assets.length + grokNov26Provenance.assets.length + grokNov27Provenance.assets.length + grokNov29Provenance.assets.length + grokDec02Provenance.assets.length + grokDec03Provenance.assets.length + grokDec04Provenance.assets.length + grokDec05Provenance.assets.length + grokDec06Provenance.assets.length + grokDec10Provenance.assets.length + grokDec11Provenance.assets.length + nevoDirectoriesProvenance.assets.length + xScoutNov27Provenance.assets.length + jakeCoppenProvenance.assets.length + hamzaAlsamraeeProvenance.assets.length + sparkAdsXProvenance.assets.length + adaptyAppleAdsProvenance.assets.length + adaptyGoogleSearchProvenance.assets.length + jamilRashidProvenance.assets.length + maxHirschPaywallProvenance.assets.length + miniDramaProvenance.assets.length + tallyAiSearchProvenance.assets.length + tapcookNeateatProvenance.assets.length + sweatmatesProvenance.assets.length + dormionProvenance.assets.length + alonziProvenance.assets.length + gumpViralFormatsProvenance.images.familyGrids.length + parkPlaybookProvenance.assets.length + denisKimProvenance.assets.length + johnnyKamProvenance.assets.length + williamKastProvenance.assets.length + xScoutDec06Provenance.assets.length + xScoutDec08Provenance.assets.length + xScoutDec09Provenance.assets.length + xScoutDec11Provenance.assets.length + xScoutDec11SoirProvenance.assets.length + xScoutDec12SoirProvenance.assets.length + xScoutDec13Provenance.assets.length + markOfferguyProvenance.assets.length + ladderJobsProvenance.assets.length + gregAgentsGuideProvenance.assets.length + anNayalProvenance.visuals.length + appsFlyerTop5Provenance.assets.length + tuanStorytelling.images.filter(image => image.savedPath).length);
  assert.equal(new Set(allVisuals.map(v => v.id)).size, allVisuals.length);
  const chart = allVisuals.find(v => v.id === 'nomaan-monthly-active-users');
  assert.equal(chart?.basis, 'illustrative');
  assert.equal(chart?.sourceUrl, nomaanChart.source);
  const chartBytes = await readFile(join(process.cwd(), nomaanChart.file));
  assert.equal(createHash('sha256').update(chartBytes).digest('hex'), nomaanChart.sha256);
  assert.equal(visualProvenance.assets.length, 19);
  for (const asset of visualProvenance.assets) {
    const visual = allVisuals.find(v => v.id === asset.visualId)!;
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), 'public', new URL(visual.url).pathname));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.width, asset.width);
    assert.equal(metadata.height, asset.height);
    assert.equal(metadata.format, 'webp');
    assert.ok(visual.caption.length > 60);
  }
  const catalog = JSON.parse(await readFile(join(process.cwd(), 'public/research/founder-visuals/catalog.json'), 'utf8'));
  assert.deepEqual(catalog.notes, sources.filter(n => n.visuals.length));
  assert.match(allVisuals.find(v => v.id === 'jake-paywall-scatter')!.caption, /Correlation/);
  assert.match(allVisuals.find(v => v.id === 'pieter-operating-costs')!.caption, /2027 is an estimate/);
  assert.match(allVisuals.find(v => v.id === 'jon-after-bot-filter')!.caption, /does not show sevenfold/);
  assert.match(allVisuals.find(v => v.id === 'tibo-founder-journey')!.caption, /Original designer unverified/);
  assert.equal(allVisuals.find(v => v.id === 'vahe-discount-plateau')!.basis, 'conceptual');
  assert.equal(allVisuals.find(v => v.id === 'marc-onboarding-funnel')!.basis, 'observed');
  assert.equal(allVisuals.find(v => v.id === 'julia-quizlet-case')!.basis, 'self-reported');
  const context = marketingKnowledgeContext(query('Does higher paywall exposure cause higher ARPU?'));
  assert.match(context, /observed data retains its sample, date window and denominator/);
  assert.match(context, /conceptual and illustrative diagrams are not measurements/);
});


test('Julia UGC 101 decisions retrieve the inspected slide across chat and integrations', async () => {
  const founder = getFounder('julia-pintar')!;
  for (const scenario of juliaScenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    const expected = notes.find(note => note.id === scenario.sourceId);
    assert.ok(expected?.visuals.some(visual => visual.id === scenario.visualId), scenario.visualId);
    assert.ok(JSON.stringify(notes).length <= 8000);
    for (const delivery of [undefined, 'voice'] as const) {
      const { context } = buildChatPrompt(founder, [{ role: 'user', content: scenario.question }], 'normal', [founder.slug], null, false, undefined, delivery);
      assert.ok(context.includes(JSON.stringify(expected)), scenario.visualId);
    }
    const result = await executeIntegrationTool('search_marketing_knowledge', { query: scenario.question }) as { sources: typeof notes };
    assert.deepEqual(result.sources, notes);
    const visualResult = await executeIntegrationTool('search_visual_knowledge', { query: scenario.question, publisher: 'Superwall' }) as { visuals: { id: string }[] };
    assert.ok(visualResult.visuals.some(v => v.id === scenario.visualId), scenario.visualId);
  }
});

test('Julia native slide crops retain complete figures, timestamps and evidence boundaries', async () => {
  const notes = sources.filter(n => n.id.startsWith('julia-ugc-101-'));
  assert.equal(notes.length, 12);
  assert.equal(juliaProvenance.assets.length, juliaScenarios.length);
  for (const asset of juliaProvenance.assets) {
    const note = notes.find(n => n.id === asset.sourceId)!;
    const visual = note.visuals.find(v => v.id === asset.visualId)! as MarketingVisual;
    assert.equal(visual.timestampSeconds, asset.timestampSeconds);
    assert.equal(visual.sourceUrl, juliaProvenance.sourceUrl);
    assert.equal(visual.speaker, 'Julia Pintar');
    assert.equal(visual.publisher, 'Superwall');
    const bytes = await readFile(asset.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.width, asset.width); assert.equal(metadata.height, asset.height);
    assert.equal(metadata.format, 'webp');
    assert.match(asset.presenterReview, /No presenter panel remains/);
    assert.equal(asset.reviewed, true);
  }
  const byId = (id: string) => notes.find(n => n.id === `julia-ugc-101-${id}-source`)!;
  assert.match(byId('creative-iteration').limits, /illustrative, not a verified case/);
  assert.match(byId('ninety-day-plan').limits, /undisclosed incentivized testimonials/);
  assert.match(byId('content-research').limits, /ends mid-sentence/);
  assert.match(byId('creator-pay').limits, /not a universal or current market rate/);
  assert.equal(juliaProvenance.eventDate, '2026-10-20');
  assert.equal(juliaProvenance.publishedAt, '2026-11-06');
});

test('mentors find the attributed STOPPR case for copying an app, without treating copywriting as cloning', () => {
  const id = 'david-attias-stoppr-adapting-a-proven-app';
  for (const question of [
    'Can I copy a successful app in another niche and just change its name?',
    'Je veux copier une application rentable et changer le nom. Tu lancerais ça ?',
  ]) {
    assert.equal(retrieveMarketingKnowledge(question)[0]?.id, id, question);
  }
  for (const question of ['Write copy for my app.', 'How do I copy my files to a backup?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(note => note.id === id), question);
  }
});


test('IKEA-effect figures match provenance and reach feature questions with their limits', async () => {
  const allVisuals = sources.flatMap(n => n.visuals);
  for (const asset of ikeaEffectProvenance.assets) {
    const visual = allVisuals.find(v => v.id === asset.visualId)!;
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(visual.basis, 'observed');
    assert.match(visual.caption, /Lab bids/);
  }
  const notes = retrieveMarketingKnowledge('How do I apply the IKEA effect to my apps?');
  assert.deepEqual(notes.map(n => n.id).sort(), ['greg-isenberg-ikea-effect-app-features', 'ikea-effect-norton-labor-love']);
  assert.ok(JSON.stringify(notes).length <= 8000);
  const research = notes.find(n => n.id === 'ikea-effect-norton-labor-love')!;
  assert.match(research.summary, /\$0\.78 for it versus \$0\.48/);
  assert.match(research.summary, /only when it ends in successful completion/);
  assert.match(research.limits, /not a ceiling/);
  assert.ok(retrieveMarketingKnowledge('What feature should I add next to my habit tracker app to improve retention?').some(n => n.id === 'greg-isenberg-ikea-effect-app-features'));
  assert.ok(!retrieveMarketingKnowledge('How do I write a TikTok hook for my app?').some(n => n.id.includes('ikea')));
  const choice = retrieveMarketingKnowledge('What feature should I add to make my app go viral?');
  assert.equal(choice[0]?.id, 'feature-choice-viral-aha-or-build-it-yourself');
  assert.match(choice[0].limits, /No source measured the combination/);
});

test('yanme shared research mirrors his persona library: charts match provenance, notes retrieve with limits', async () => {
  // Dave made yanme a persona on November 24, 2026 (he had asked for shared knowledge only on November 14).
  assert.equal(getFounder('yanme')?.handle, 'wbyanme');
  const library = KNOWLEDGE.yanme || [];
  const notes = sources.filter(n => n.id.startsWith('yanme-'));
  // Every shared note stays in his persona library; the weekly founder refresh may add newer
  // checked posts of his beside them (it did on 30 November 2026).
  const libraryUrls = new Set(library.map(n => n.url));
  for (const note of notes) assert.ok(libraryUrls.has(note.url), note.url);
  for (const extra of library.filter(n => !notes.some(note => note.url === n.url))) {
    assert.match(extra.url, /^https:\/\/x\.com\/wbyanme\/status\/\d{19}$/);
    assert.equal(extra.evidence, 'verified');
  }
  assert.deepEqual(notes.map(n => n.id).sort(), [...yanmeProvenance.notes].sort());
  for (const note of notes) {
    assert.match(note.author, /@wbyanme/);
    assert.match(note.limits, /not the selected mentor/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.url, /^https:\/\/x\.com\/wbyanme\/status\/\d{19}$/);
  }
  const allVisuals = sources.flatMap(n => n.visuals);
  for (const asset of yanmeProvenance.assets) {
    const visual = allVisuals.find(v => v.id === asset.visualId)!;
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    assert.equal(visual.sourceUrl, asset.sourceUrl);
    assert.equal(visual.basis, asset.basis.split(' ')[0]);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  const volume = retrieveMarketingKnowledge('My TikTok slideshows bring lots of installs but very few paying subscribers. Should I just post more?');
  assert.equal(volume[0]?.id, 'yanme-slideshow-volume-new-users-vs-payers');
  assert.match(volume[0].limits, /not paying subscribers/);
  assert.ok(JSON.stringify(volume).length <= 8000);
  const trial = retrieveMarketingKnowledge('Should I A/B test a free trial against no trial for my app?');
  const trialNote = trial.find(n => n.id === 'yanme-free-trial-vs-no-trial-90-day-ltv')!;
  assert.match(trialNote.limits, /Direct conflict: Max Hirsch/);
  const detection = retrieveMarketingKnowledge('Can TikTok detect if I use a VPN or automate posting on my phone?');
  const risk = detection.find(n => n.id === 'yanme-tiktok-automation-detection-risks')!;
  assert.match(risk.limits, /does not advise restriction evasion or removing AI labels/);
  assert.ok(!JSON.stringify(risk).includes('Shadowrocket'));
  assert.ok(!retrieveMarketingKnowledge('How do I improve onboarding retention for my SaaS?').some(n => n.id.startsWith('yanme-')));
  const { PERSONAS } = await import('../src/data/personas.generated');
  const persona = PERSONAS.yanme;
  assert.match(persona, /Do not teach Ghostfarm's product features/);
  assert.match(persona, /Never coach proxies or VPNs/);
  assert.ok(!/Shadowrocket|SynthID removal|BSSID/.test(persona));
  for (const id of ['yanme-buy-accounts-vs-own-farm-vs-done-for-you', 'yanme-apple-id-limit-used-iphones', 'yanme-factory-reset-device-flags']) {
    assert.match(notes.find(n => n.id === id)!.limits, /not adopted|does not|not part|marketing/);
  }
});

test('Yasmin Saira cult-brand formula stays shared research with its framework slide and limits', async () => {
  const notes = sources.filter(n => n.id.startsWith('yasmin-saira-cult-brand-'));
  assert.deepEqual(notes.map(n => n.id).sort(), [...yasminCultBrandProvenance.notes].sort());
  for (const note of notes) {
    assert.equal(note.url, 'https://www.youtube.com/watch?v=3Hm8A7gHQqw');
    assert.equal(note.attribution, 'background');
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /no data/);
    assert.match(note.limits, /not the selected mentor/);
  }
  const allVisuals = sources.flatMap(n => n.visuals);
  for (const asset of yasminCultBrandProvenance.assets) {
    const visual = allVisuals.find(v => v.id === asset.visualId)!;
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    assert.equal(visual.sourceUrl, asset.sourceUrl);
    assert.equal(visual.basis, 'conceptual');
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  assert.equal(retrieveMarketingKnowledge('How do I build a cult brand?')[0]?.id, 'yasmin-saira-cult-brand-psychology-layers');
  assert.equal(retrieveMarketingKnowledge('Should my brand have an enemy, and who should be the face of the brand?')[0]?.id, 'yasmin-saira-cult-brand-message-purpose-enemy-leader');
  const stunt = retrieveMarketingKnowledge('Should I spend on a viral brand stunt or keep making content that converts?');
  assert.equal(stunt[0]?.id, 'yasmin-saira-cult-brand-world-content-campaigns-experiences');
  assert.match(stunt[0].limits, /Context-dependent difference/);
  assert.ok(JSON.stringify(stunt).length <= 8000);
  assert.ok(selectAnswerVisuals(query('How do I build a cult brand? Show me the framework')).some(v => v.id === 'yasmin-saira-cult-brand-formula'));
  assert.ok(!retrieveMarketingKnowledge('How do I write a TikTok hook for my app?').some(n => n.id.startsWith('yasmin-saira-')));
  assert.ok(!retrieveMarketingKnowledge('Should I A/B test a free trial against no trial for my app?').some(n => n.id.startsWith('yasmin-saira-')));
});

test('Victor Guo content-goals notes answer goal, metric and hook questions with their cleaned slides', async () => {
  const prefix = 'victor-guo-content-goals-';
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(prefix));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.equal(notes[0]?.id, scenario.sourceId, scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const notes = sources.filter(n => n.id.startsWith(prefix));
  assert.deepEqual(notes.map(n => n.id), victorGoalsProvenance.notes);
  for (const note of notes) {
    assert.match(note.limits, /self-reported/);
    assert.match(note.application, /Sauce synthesis/);
  }
  const visuals = notes.flatMap(n => n.visuals);
  assert.equal(visuals.length, victorGoalsProvenance.assets.length);
  for (const asset of victorGoalsProvenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(visual.timestampSeconds, asset.timestampSeconds);
    assert.equal(visual.basis, 'conceptual');
    assert.match(visual.caption, /Victor Guo/);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  assert.deepEqual(retrieveMarketingKnowledge('Fix my Python script'), []);
});

test('Nov 17 Grok intake notes answer their scenarios and keep Andrey storyboard pixels intact', async () => {
  const ids = ['jonny-scales-ugc-hook-testing-system-2026-11-17', 'andrey-chernyshuk-launch-video-storyboards-2026-11-17'];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.equal(notes[0]?.id, scenario.sourceId, scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const note of sources.filter(n => ids.includes(n.id))) {
    assert.match(note.limits, /Self-reported/);
    assert.match(note.application, /Sauce synthesis/);
  }
  const note = sources.find(n => n.id === ids[1])!;
  assert.deepEqual([note.id], andreyStoryboardProvenance.notes);
  assert.equal(note.visuals.length, andreyStoryboardProvenance.assets.length);
  for (const asset of andreyStoryboardProvenance.assets) {
    const visual = note.visuals.find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(visual.basis, 'product-example');
    assert.match(visual.caption, /Andrey \(Skale\)/);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
});

test('official Instagram notes answer ranking, originality, Trial Reels and copy questions with their saved images', async () => {
  const prefix = 'instagram-';
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => instagramMosseriProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 6);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(note => note.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const notes = sources.filter(n => instagramMosseriProvenance.notes.includes(n.id));
  assert.deepEqual(notes.map(n => n.id), instagramMosseriProvenance.notes);
  for (const note of notes) {
    assert.ok(note.id.startsWith(prefix));
    assert.match(note.application, /Sauce synthesis/);
  }
  const visuals = notes.flatMap(n => n.visuals);
  assert.equal(visuals.length, instagramMosseriProvenance.assets.length);
  for (const asset of instagramMosseriProvenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.ok(['conceptual', 'product-example'].includes(visual.basis));
    const bytes = await readFile(join(process.cwd(), 'public', new URL(visual.url).pathname));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.equal(metadata.width, asset.width);
    assert.equal(metadata.height, asset.height);
    assert.equal(metadata.format, 'webp');
  }
});

test('Andrew Shin Santa Cruz Paleo UGC notes answer roster, format and creator-management questions', () => {
  const prefix = 'andrew-shin-';
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(prefix));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.equal(notes[0]?.id, scenario.sourceId, scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const notes = sources.filter(n => n.id.startsWith(prefix));
  assert.equal(notes.length, 2);
  for (const note of notes) {
    assert.match(note.limits, /Self-reported/);
    assert.match(note.limits, /conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /Sauce synthesis/);
    assert.deepEqual(note.visuals, []);
  }
  assert.ok(!retrieveMarketingKnowledge('How do I price a SaaS annual plan?').some(n => n.id.startsWith(prefix)));
});

test('withheld-publisher subscription notes answer their scenarios without ever naming or linking the publisher', () => {
  const prefix = 'subscription-playbook-';
  const notes = sources.filter(n => n.id.startsWith(prefix));
  assert.equal(notes.length, 24);
  const publisher = /revenue\s*cat|sub club|state of subscription apps|app growth annual|david barnard|charlie chapman|jacob eiting/i;
  for (const note of notes) {
    assert.equal(note.attribution, 'background');
    assert.equal(note.publisherWithheld, true);
    assert.equal(note.url, `withheld:${note.id}`);
    assert.doesNotMatch(JSON.stringify(note), publisher, note.id);
    assert.doesNotMatch(note.limits, /withheld/);
  }
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(prefix));
  assert.equal(scenarios.length, 24);
  for (const scenario of scenarios) {
    assert.doesNotMatch(JSON.stringify(scenario), publisher);
    const retrieved = retrieveMarketingKnowledge(scenario.question);
    assert.ok(retrieved.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(retrieved).length <= 8000);
  }
  const web = buildChatPrompt(getFounder('marc-louvion')!, [{ role: 'user', content: 'Should my habit app run a 3-day or a 14-day free trial on the monthly plan?' }], 'normal', ['marc-louvion'], null);
  assert.match(web.context, /publisherWithheld/);
  assert.doesNotMatch(web.context, /revenuecat\.com/i);
  assert.ok(!retrieveMarketingKnowledge('How do I write a cold email to investors?').some(n => n.id.startsWith(prefix)));
});

test('withheld-publisher monetization-ladder notes answer their scenarios without ever naming or linking the publisher', () => {
  const prefix = 'monetization-ladder-2026-';
  const notes = sources.filter(n => n.id.startsWith(prefix));
  assert.equal(notes.length, 9);
  const publisher = /superwall|state of app monetization|nick godwin|app week|deadly good growth/i;
  for (const note of notes) {
    assert.equal(note.attribution, 'background');
    assert.equal(note.publisherWithheld, true);
    assert.equal(note.url, `withheld:${note.id}`);
    assert.doesNotMatch(JSON.stringify(note), publisher, note.id);
    assert.doesNotMatch(note.limits, /withheld/);
    assert.deepEqual(note.visuals, []);
  }
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(prefix));
  assert.equal(scenarios.length, 9);
  for (const scenario of scenarios) {
    assert.doesNotMatch(JSON.stringify(scenario), publisher);
    const retrieved = retrieveMarketingKnowledge(scenario.question);
    assert.ok(retrieved.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(retrieved).length <= 8000);
  }
  // The withholding is batch-specific: Jake Mor's persona and Growth Gems keep their credits on disk.
  assert.ok(!retrieveMarketingKnowledge('How do I find UGC creators for my app on TikTok?').some(n => n.id.startsWith(prefix)));
});

test('chat, voice and MCP never mention RevenueCat while the stored library keeps its credits', async () => {
  const { WITHHELD_NAME_RULE } = await import('../src/lib/publisher-filter');
  const named = /Revenue ?Cat|revenuecat\.com/;
  assert.ok(sourceRecords.some(note => named.test(JSON.stringify(note))), 'stored research keeps its original credits');
  const questions = ['Show Vahe’s conversion plateau diagram for choosing when to offer a discount.', 'How should I structure Apple Search Ads campaigns when starting out?',
    'What does a complete web quiz journey look like before a wellness-app trial?', 'Should my habit app run a 3-day or a 14-day free trial on the monthly plan?'];
  for (const slug of ['marc-louvion', 'thomas-petit', 'anada-lakra']) for (const question of questions) for (const delivery of [undefined, 'voice'] as const) {
    const prompt = buildChatPrompt(getFounder(slug)!, [{ role: 'user', content: question }], 'normal', [slug], null, false, undefined, delivery);
    const text = [prompt.persona, prompt.context.replace(WITHHELD_NAME_RULE, ''), prompt.mode, JSON.stringify(prompt.callVisuals)].join('\n');
    assert.doesNotMatch(text, named, `${slug} ${delivery ?? 'text'}: ${question}`);
    assert.ok(prompt.context.includes(WITHHELD_NAME_RULE));
  }
  for (const [tool, input] of [['search_marketing_knowledge', { query: 'web quiz journey before a wellness trial' }], ['search_visual_knowledge', { query: 'conversion plateau discount timing' }],
    ['get_persona_context', { slug: 'thomas-petit', question: 'How should I structure Apple Search Ads campaigns?' }]] as const) {
    assert.doesNotMatch(JSON.stringify(await executeIntegrationTool(tool, input)), named, tool);
  }
});

test('top-100 X launch video notes answer their scenarios and stay out of unrelated questions', () => {
  const prefix = 'x-launch-top100-2026-';
  const notes = sources.filter(n => n.id.startsWith(prefix));
  assert.equal(notes.length, 8);
  for (const note of notes) {
    assert.equal(note.url, 'https://x.com/aymanpakkada/status/2122795159058513973');
    assert.match(note.author, /@aymanpakkada/);
  }
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(prefix));
  assert.equal(scenarios.length, 8);
  for (const scenario of scenarios) {
    const retrieved = retrieveMarketingKnowledge(scenario.question);
    assert.ok(retrieved.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(retrieved).length <= 8000);
  }
  for (const question of ['How do I price a SaaS annual plan?', 'Should my habit app run a 3-day or a 14-day free trial?', 'How do I write a cold email to investors?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith(prefix)), question);
});

test('Nov 18 Grok intake notes answer their scenarios and keep Gobbi and Kwon visual pixels intact', async () => {
  const provenance = [gobbiCarouselProvenance, kwonStoryProvenance];
  const ids = provenance.flatMap(p => p.notes);
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.equal(notes[0]?.id, scenario.sourceId, scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const prov of provenance) {
    const note = sources.find(n => n.id === prov.notes[0])!;
    assert.match(note.limits, /Self-reported/);
    assert.match(note.application, /Sauce synthesis/);
    assert.equal(note.visuals.length, prov.assets.length);
    for (const asset of prov.assets) {
      const visual = note.visuals.find(v => v.id === asset.visualId)!;
      assert.ok(visual, asset.visualId);
      assert.equal(publicMediaUrl(visual.url), visual.url);
      const bytes = await readFile(join(process.cwd(), asset.path));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
      const metadata = await sharp(bytes).metadata();
      assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
      assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
    }
  }
  const results = sources.find(n => n.id === 'matheus-gobbi-carousel-distribution-system-2026-11-18')!.visuals.find(v => v.id === 'matheus-gobbi-tiktok-results-two-accounts')!;
  assert.equal(results.basis, 'self-reported');
});

test('Nov 20 Daniel Kwon notes answer their scenarios, supersede the 27-variant advice and keep visual pixels intact', async () => {
  const ids = kwonFirstScreenProvenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const question of ['Which filters should we show first when our search screen has room for only three?', 'How do I price a SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
  const older = sources.find(n => n.id === 'daniel-kwon-story-market-fit-kaleidoscoping-2026-11-18')!;
  assert.match(older.summary, /Possibly outdated in part/);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of notes) {
    assert.match(note.limits, /reports|Self-reported/);
    assert.match(note.application, /Sauce synthesis/);
  }
  assert.equal(notes.reduce((sum, note) => sum + note.visuals.length, 0), kwonFirstScreenProvenance.assets.length);
  for (const asset of kwonFirstScreenProvenance.assets) {
    const visual = notes.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
});

test('Matt Neves Reddit guide notes answer their scenarios, credit the author and keep screenshot pixels intact', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => redditGuideProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of redditGuideProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.equal(note.author, 'Matt Neves (@agenticmatt)');
    assert.match(note.application, /Sauce synthesis/);
    assert.match(note.limits, /self-reported/);
  }
  for (const asset of redditGuideProvenance.assets) {
    const visual = sources.find(n => n.id === asset.sourceId)!.visuals.find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  // An unrelated launch question keeps its own evidence alongside the Reddit note.
  assert.ok(retrieveMarketingKnowledge('I am about to post my app on Reddit. How do I avoid wasting a viral moment?').some(n => n.id === 'subscription-playbook-touch-grass-launch'));
});

test('Airbridge ad-truth notes stay labelled vendor claims, answer their scenarios and keep the example panel intact', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => airbridgeAdTruthProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of airbridgeAdTruthProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.author, /^Airbridge/);
    assert.match(note.application, /Sauce synthesis/);
    assert.match(note.limits, /Vendor-published/);
  }
  for (const asset of airbridgeAdTruthProvenance.assets) {
    const visual = sources.find(n => n.id === asset.sourceId)!.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'illustrative');
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  // Organic slideshow questions keep their own evidence instead of the paid-ads note.
  assert.ok(!retrieveMarketingKnowledge('My TikTok slideshows bring lots of installs but very few paying subscribers. Should I just post more?').some(n => n.id.startsWith('airbridge-ad-truth')));
});

test('Martin Wang personal-brand notes answer their scenarios, stay credited and self-reported, and keep chart pixels intact', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => martinWangProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 8);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of martinWangProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.author, /^Martin Wang \(@martinwang\.mp4\)/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Creative Mode \(paid/);
    assert.match(note.limits, /not the selected mentor/);
  }
  // He is a shared source, not a mentor.
  assert.equal(getFounder('martin-wang'), undefined);
  assert.equal(martinWangProvenance.assets.length, 6);
  for (const asset of martinWangProvenance.assets) {
    const visual = sources.find(n => n.id === asset.sourceId)!.visuals.find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(visual.basis, 'observed');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  // The Trial Reels conflict with Adam Mosseri stays on the note.
  assert.match(sources.find(n => n.id === 'martin-wang-first-reel-checklist-48-hour-check')!.limits, /Direct conflict.*Mosseri/);
  // App questions keep their own evidence.
  assert.ok(!retrieveMarketingKnowledge('Should I A/B test a free trial against no trial for my app?').some(n => n.id.startsWith('martin-wang-')));
  assert.ok(!retrieveMarketingKnowledge('What is a good cost per install for Meta ads?').some(n => n.id.startsWith('martin-wang-')));
});

test('Briar Cochran notes answer their scenarios, stay credited and keep the disagreements with Martin Wang and Adam Mosseri', () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => briarCochranProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 14);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of briarCochranProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.author, /^Briar Cochran \(@briarcochran\)/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Briar sells content services/);
    assert.equal(note.visuals.length, 0);
  }
  assert.equal(getFounder('briar-cochran'), undefined);
  const limits = (id: string) => sources.find(n => n.id === id)!.limits;
  assert.match(limits('briar-cochran-research-first-and-ai-needs-your-ip-and-a-process'), /Martin Wang/);
  assert.match(limits('martin-wang-write-the-script-yourself-ai-gives-notes'), /Briar Cochran/);
  assert.match(limits('briar-cochran-ai-content-skill-six-parts-agents-execute-humans-script'), /Martin Wang/);
  assert.match(limits('briar-cochran-follower-quality-high-ticket-first-and-how-he-sells'), /does not coach staged engagement/);
  assert.match(limits('briar-cochran-stay-niched-until-you-earn-broad-content'), /Martin Wang.*James Smith/);
  assert.match(limits('briar-cochran-content-mindset-tier-list-trials-volume-ai'), /Direct conflict.*Mosseri/);
  assert.ok(!retrieveMarketingKnowledge('Should I A/B test a free trial against no trial for my app?').some(n => n.id.startsWith('briar-cochran-')));
  assert.ok(!retrieveMarketingKnowledge('What is a good cost per install for Meta ads?').some(n => n.id.startsWith('briar-cochran-')));
});

test('Instagram Trial Reels playbook notes keep official and creator claims apart and answer their scenarios', () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => trialReelsPlaybookProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const [official, newVideo, spacing] = trialReelsPlaybookProvenance.notes.map(id => sources.find(n => n.id === id)!);
  assert.equal(official.evidence, 'verified');
  assert.match(official.url, /^https:\/\/help\.instagram\.com\//);
  assert.match(official.summary, /previously shared the same content/);
  for (const note of [newVideo, spacing]) {
    assert.equal(note.evidence, 'curated');
    assert.match(note.summary, /^Creator (?:and tool )?reports/);
    assert.match(note.coverage, /Grok Expert/);
  }
  for (const note of [official, newVideo, spacing]) assert.match(note.application, /Sauce synthesis/);
  // The 2024 note no longer advises one-element trial variants.
  assert.doesNotMatch(sources.find(n => n.id === 'instagram-trial-reels-visuals-2024')!.application, /change one thing per trial/);
  // A regular Reels question about followers does not pull the trial playbook.
  assert.ok(!retrieveMarketingKnowledge('What time should I post my Instagram Reels for my followers?').some(n => n.id.startsWith('instagram-trial-reels-') && n.id.endsWith('2026-11')));
});

test('Derick Carneiro cold-ads notes answer their scenarios, keep his credit and stay out of unrelated questions', () => {
  const prefix = 'derick-carneiro-cold-ads-';
  const notes = sources.filter(n => n.id.startsWith(prefix));
  assert.deepEqual(notes.map(n => n.id).sort(), [...derickColdAdsProvenance.notes].sort());
  for (const note of notes) {
    assert.equal(note.url, 'https://x.com/DerickCarneiro_/status/2123414633935520052');
    assert.match(note.author, /@DerickCarneiro_/);
    assert.match(note.application, /Sauce synthesis/);
    assert.match(note.limits, /Self-reported/);
  }
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(prefix));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const retrieved = retrieveMarketingKnowledge(scenario.question);
    assert.ok(retrieved.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(retrieved).length <= 8000);
  }
  for (const question of ['How do I write a cold email to investors?', 'How do I price a SaaS annual plan?', 'Should my habit app run a 3-day or a 14-day free trial?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith(prefix)), question);
});

test('Nov 19 Grok intake notes answer their scenarios, keep self-reported limits and stay out of unrelated questions', () => {
  const ids = ['saurav-salesrobot-bootstrapped-saas-channels-2026-11-19', 'bon-goo-pricing-trial-lessons-2026-11-19', 'endy-golf-app-organic-funnel-2026-11-19', 'holly-frick-ugc-campaign-rules-2026-11-19'];
  for (const id of ids) {
    const note = sources.find(n => n.id === id);
    assert.ok(note, id);
    assert.match(note.url, /^https:\/\/x\.com\/[^/]+\/status\/\d{19}$/);
    assert.match(note.application, /Sauce synthesis/);
    assert.match(note.limits, /[Ss]elf-reported/);
    assert.doesNotMatch(JSON.stringify(note), /RevenueCat/i);
    const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId === id);
    assert.ok(scenarios.length >= 2, id);
    for (const scenario of scenarios) {
      const retrieved = retrieveMarketingKnowledge(scenario.question);
      assert.ok(retrieved.some(n => n.id === id), scenario.question);
      assert.ok(JSON.stringify(retrieved).length <= 8000);
    }
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'Should my habit app run a 3-day or a 14-day free trial?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Zach Rance notes answer their scenarios, stay credited and keep the conflicts with Adam Mosseri and Briar Cochran', () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => zachRanceProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 10);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of zachRanceProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.author, /^Zach Rance \(@personalbrandtips\)/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Zach sells content services and coaching/);
  }
  assert.equal(getFounder('zach-rance'), undefined);
  const note = (id: string) => sources.find(n => n.id === id)!;
  assert.match(note('zach-rance-remake-winners-three-versions-spider-web').limits, /Direct conflict: Adam Mosseri/);
  assert.match(note('zach-rance-ten-trial-reels-a-day-move-winners').limits, /Briar Cochran.*Mosseri/);
  assert.match(note('briar-cochran-content-mindset-tier-list-trials-volume-ai').limits, /Zach Rance/);
  assert.match(note('martin-wang-write-the-script-yourself-ai-gives-notes').limits, /Zach Rance/);
  const visual = note('zach-rance-fast-edit-sop-captions-flush-cut-filler').visuals[0];
  assert.equal(visual.basis, 'conceptual');
  assert.ok(existsSync(join(process.cwd(), 'public', new URL(visual.url).pathname)));
  assert.ok(!retrieveMarketingKnowledge('Should I A/B test a free trial against no trial for my app?').some(n => n.id.startsWith('zach-rance-')));
  assert.ok(!retrieveMarketingKnowledge('What is a good cost per install for Meta ads?').some(n => n.id.startsWith('zach-rance-')));
});

test('Nov 20 Grok intake notes answer their scenarios, stay credited and keep Alexis Hedley visual pixels intact', async () => {
  const ids = ['alexis-hedley-ugc-research-process-parrot-2026-11-20', 'alexis-hedley-shadowban-check-kill-rules-2026-11-20', 'an-nayal-pre-launch-ugc-waitlist-2026-11-20', 'philip-pages-redux-b2b-saas-channels-1m-arr-2026-11-20'];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 8);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /Self-reported/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  assert.match(sources.find(n => n.id === ids[1])!.limits, /Not imported: Playkit's paid creator comment bounty/);
  for (const asset of alexisHedleyProvenance.assets) {
    const note = sources.find(n => alexisHedleyProvenance.notes.includes(n.id) && n.visuals.some(v => v.id === asset.visualId))!;
    const visual = note.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'Should my habit app run a 3-day or a 14-day free trial?', 'How should I structure my onboarding screens?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 21 Grok intake notes answer their scenarios, stay credited and keep eric (GraceUp) visual pixels intact', async () => {
  const ids = ['eric-cosulea-graceup-lab-notes-day-46-2026-11-21', 'tarik-one-free-use-instead-of-trial-2026-11-21'];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  assert.match(sources.find(n => n.id === ids[1])!.limits, /no control group; not evidence that this beats a trial/);
  for (const asset of ericCosuleaProvenance.assets) {
    const visual = sources.find(n => n.id === ids[0])!.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'How much should I pay UGC creators per video?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 23 Grok intake notes answer their scenarios, stay credited and keep Nicholas (@nicholascalez) visual pixels intact', async () => {
  const ids = ['nicholas-calez-short-form-content-system-2026-11-23', 'jacob-pegs-swipefast-first-10-saas-customers-2026-11-23'];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  assert.match(sources.find(n => n.id === ids[0])!.limits, /Conflict of interest/);
  for (const asset of nicholasCalezProvenance.assets) {
    const visual = sources.find(n => n.id === ids[0])!.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'How much should I pay UGC creators per video?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 24 Grok intake notes answer their scenarios, stay credited and keep David Razmadze (@djraz369) analytics pixels intact', async () => {
  const ids = ['daniel-hangan-silent-ugc-2026-11-24', 'joseph-abehsera-two-ugc-camps-2026-11-24', 'david-razmadze-aso-localization-2026-11-24'];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  assert.match(sources.find(n => n.id === ids[0])!.limits, /Conflict of interest/);
  for (const asset of davidRazmadzeProvenance.assets) {
    const visual = sources.find(n => n.id === ids[2])!.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'What should my push notification strategy be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 25 Grok intake notes answer their scenarios, stay credited and keep their saved images intact', async () => {
  const ids = grokNov25Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  assert.match(sources.find(n => n.id === ids[0])!.limits, /Conflict of interest/);
  assert.match(sources.find(n => n.id === ids[2])!.limits, /Conflict of interest/);
  for (const asset of grokNov25Provenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'What should my push notification strategy be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 26 Grok intake notes answer their scenarios, stay credited, never coach proxies or bought followers and keep their saved images intact', async () => {
  const ids = grokNov26Provenance.notes;
  // The Nov 27 X scout added a scenario for Eglitis's later post; it is checked in its own test.
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId) && !d.sourceTitle.includes('posted 4 times'));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  const eglitis = sources.find(n => n.id === ids[0])!;
  assert.match(eglitis.limits, /Not coached by Sauce: proxies/);
  assert.doesNotMatch(eglitis.application, /proxy|buy (200 )?followers/i);
  for (const asset of grokNov26Provenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'What should my push notification strategy be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 27 X scout notes answer their scenarios, stay credited, keep the no-app vs app-on-screen difference and keep their saved image intact', async () => {
  const ids = [...xScoutNov27Provenance.notes, ...xScoutNov27Provenance.updatedNotes.map(n => n.id)];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId) && (d.sourceId === xScoutNov27Provenance.notes[0] || d.sourceTitle.includes('posted 4 times')));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const alex = sources.find(n => n.id === xScoutNov27Provenance.notes[0])!;
  assert.match(alex.limits, /^Self-reported/);
  assert.match(alex.limits, /eglitis-trial-reels-us-targeting-3x-mrr-2026-11-26/);
  assert.match(alex.application, /^Sauce synthesis/);
  const eglitis = sources.find(n => n.id === 'eglitis-trial-reels-us-targeting-3x-mrr-2026-11-26')!;
  assert.match(eglitis.summary, /mirrored 67\.2K/);
  assert.match(eglitis.limits, /directly contradict/);
  for (const asset of xScoutNov27Provenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'observed');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id === alex.id), question);
});

test('Nov 27 Grok intake notes answer their scenarios, stay credited, judge on the paid event and keep their saved diagrams intact', async () => {
  const ids = grokNov27Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  const cards = sources.find(n => n.id === ids[0])!;
  assert.match(cards.limits, /airdrop incentive/);
  assert.match(cards.limits, /10M\+ impressions while the article title says 1,000,000/);
  const graft = sources.find(n => n.id === ids[1])!;
  assert.match(graft.summary, /not the main reason the account scaled/);
  assert.match(graft.limits, /hamza-newform-hook-rate-vs-winners-2026-05-12/);
  assert.match(graft.application, /cost per trial or per payer/);
  assert.equal(grokNov27Provenance.assets.length, 2);
  for (const asset of grokNov27Provenance.assets) {
    const visual = cards.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'conceptual');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'What should my push notification strategy be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 29 Grok intake notes answer their scenarios, stay credited, keep the TikTok-vs-search context and keep their saved charts intact', async () => {
  const ids = grokNov29Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  const channels = sources.find(n => n.id === ids[0])!;
  assert.match(channels.summary, /22,540 answers/);
  assert.match(channels.limits, /under-credits TikTok/);
  assert.match(channels.limits, /vadim-savin-per-post-funnel-2026-11-25/);
  const breakeven = sources.find(n => n.id === ids[1])!;
  assert.match(breakeven.summary, /worth ~\$0\.75/);
  const coppen = sources.find(n => n.id === ids[2])!;
  assert.match(coppen.limits, /matheus-gobbi-carousel-distribution-system-2026-11-18/);
  assert.equal(coppen.visuals.length, 0);
  assert.equal(grokNov29Provenance.assets.length, 4);
  for (const asset of grokNov29Provenance.assets) {
    const visual = [...channels.visuals, ...breakeven.visuals].find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'What should my push notification strategy be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 2 Grok intake notes answer their scenarios, stay credited, keep their evidence limits and keep their saved images intact', async () => {
  const ids = grokDec02Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.equal(note.visuals.length, 1);
  }
  const rollout = sources.find(n => n.id === ids[0])!;
  assert.match(rollout.summary, /five separate videos/);
  assert.match(rollout.summary, /only 1,000 downloads/);
  assert.doesNotMatch(rollout.application + rollout.summary, /bounty/);
  const theme = sources.find(n => n.id === ids[1])!;
  assert.match(theme.summary, /no baseline rate, sample size/);
  assert.match(theme.limits, /gabriel-app-onboarding-length/);
  const restart = sources.find(n => n.id === ids[2])!;
  assert.match(restart.summary, /does not say where the buyers came from/);
  assert.match(restart.limits, /vadim-savin-per-post-funnel-2026-11-25/);
  assert.equal(grokDec02Provenance.assets.length, 3);
  for (const asset of grokDec02Provenance.assets) {
    const visual = ids.flatMap(id => sources.find(n => n.id === id)!.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'What should my push notification strategy be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 3 Grok intake notes answer their scenarios, stay credited, keep their evidence limits and keep their saved images intact', async () => {
  const ids = grokDec03Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.equal(note.visuals.length, 1);
  }
  const minimal = sources.find(n => n.id === ids[0])!;
  assert.match(minimal.summary, /23\.18% is not a paid rate/);
  assert.match(minimal.limits, /adapty-onboarding-2026-length-revenue/);
  const paid = sources.find(n => n.id === ids[1])!;
  assert.match(paid.summary, /\$99,090 revenue/);
  assert.match(paid.limits, /revenue is not profit/);
  assert.match(paid.limits, /GeorgeLampro20/);
  assert.equal(grokDec03Provenance.assets.length, 2);
  for (const asset of grokDec03Provenance.assets) {
    const visual = ids.flatMap(id => sources.find(n => n.id === id)!.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I rank for App Store keywords?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 4 Grok intake notes answer their scenarios, stay credited, keep their evidence limits and keep their saved images intact', async () => {
  const ids = grokDec04Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  const vu = sources.find(n => n.id === ids[0])!;
  assert.equal(vu.visuals.length, 2);
  assert.match(vu.limits, /he sells Reelazy/);
  assert.match(vu.summary, /2\.3K to 5\.9K views/);
  const brandon = sources.find(n => n.id === ids[1])!;
  assert.equal(brandon.visuals.length, 1);
  assert.match(brandon.summary, /\$4,134 MRR/);
  assert.match(brandon.limits, /third-party-lists-and-listicles/);
  const tarik = sources.find(n => n.id === grokDec04Provenance.updatedNotes[0])!;
  assert.match(tarik.summary, /MRR \$244 to \$387/);
  assert.equal(tarik.visuals.length, 0);
  assert.equal(grokDec04Provenance.assets.length, 3);
  for (const asset of grokDec04Provenance.assets) {
    const visual = ids.flatMap(id => sources.find(n => n.id === id)!.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How should I price my annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 5 Grok intake notes answer their scenarios, stay credited, keep their evidence limits and keep their saved image intact', async () => {
  const ids = grokDec05Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
  }
  const franklim = sources.find(n => n.id === ids[0])!;
  assert.equal(franklim.visuals.length, 0);
  assert.match(franklim.summary, /R\$50,054 revenue/);
  assert.match(franklim.limits, /Gessica Bicego/);
  const perdriau = sources.find(n => n.id === ids[1])!;
  assert.equal(perdriau.visuals.length, 1);
  assert.match(perdriau.limits, /William Kast/);
  assert.equal(grokDec05Provenance.assets.length, 1);
  for (const asset of grokDec05Provenance.assets) {
    const visual = perdriau.visuals.find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How should I price my annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 6 Grok intake notes answer their scenarios, stay credited, keep their evidence limits and keep their saved images intact', async () => {
  const ids = grokDec06Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.equal(note.visuals.length, id.startsWith('vu-') ? 2 : 1);
  }
  const [six, tam, vu] = ids.map(id => sources.find(n => n.id === id)!);
  assert.match(six.summary, /about 50 say yes, 20 book, 10 show/);
  assert.match(six.limits, /William Kast/);
  assert.match(tam.summary, /TAM Stacking/);
  assert.match(vu.summary, /1\.4M views from 6\.7k followers/);
  assert.equal(grokDec06Provenance.assets.length, 4);
  for (const asset of grokDec06Provenance.assets) {
    const visual = [six, tam, vu].flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How should I price my annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nevo David assistant-directory note answers its scenarios, stays credited, keeps its limits and its mcptop screenshot intact', async () => {
  const [id] = nevoDirectoriesProvenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId === id);
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === id), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const note = sources.find(n => n.id === id)!;
  assert.match(note.author, /Nevo David/);
  assert.match(note.summary, /^Self-reported/);
  assert.match(note.summary, /#593 of 14,930/);
  assert.match(note.limits, /^Self-reported/);
  assert.match(note.limits, /Conflict of interest/);
  assert.match(note.limits, /never a way to fake installs/);
  assert.match(note.limits, /Proposed test/);
  assert.match(note.application, /^Sauce synthesis/);
  assert.equal(note.visuals.length, 1);
  const asset = nevoDirectoriesProvenance.assets[0];
  const visual = note.visuals[0];
  assert.equal(visual.id, asset.visualId);
  assert.equal(visual.basis, 'observed');
  assert.equal(publicMediaUrl(visual.url), visual.url);
  const bytes = await readFile(join(process.cwd(), asset.path));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
  const metadata = await sharp(bytes).metadata();
  assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
  assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  for (const question of ['How do I write a cold email to investors?', 'How should I structure my onboarding screens?', 'What should my push notification strategy be?', 'How do I get more downloads from App Store search?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id === id), question);
});

test('Spark Ads notes from Carl (Open Book) and Will answer their scenarios, never coach comment seeding and keep their images intact', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => sparkAdsXProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
  }
  for (const id of sparkAdsXProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /Sauce synthesis/);
    assert.doesNotMatch(note.application, /seed (every|your)|alt accounts? to comment/i);
  }
  assert.match(sources.find(n => n.id === 'carl-open-book-tiktok-ads-guide-2026-06-20')!.limits, /not coached by Sauce/);
  for (const asset of sparkAdsXProvenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
});

test('Adapty Apple Ads 2026 notes answer their scenarios, stay out of unrelated questions and keep their pages intact', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => adaptyAppleAdsProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 8);
  for (const scenario of scenarios) assert.ok(retrieveMarketingKnowledge(scenario.question).some(n => n.id === scenario.sourceId), scenario.question);
  for (const question of ['How should I structure my paywall?', 'Which countries should I test beyond the US on Meta?', 'How do I write a TikTok hook?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => adaptyAppleAdsProvenance.notes.includes(n.id)), question);
  // Phrase-gated notes keep their images behind the same Apple Ads phrases.
  for (const question of ['How do I find my first SaaS customers?', 'Which countries should I test beyond the US on Meta?', 'What is a good cost per download for my app?'])
    assert.ok(!selectAnswerVisuals(query(question)).some(v => v.id.startsWith('adapty-apple-ads-2026-')), question);
  assert.ok(selectAnswerVisuals(query('Show me Apple Ads cost per tap by country')).some(v => v.id === 'adapty-apple-ads-2026-country-cpt'));
  for (const id of adaptyAppleAdsProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Vendor report/);
  }
  for (const asset of adaptyAppleAdsProvenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
});

test('Adapty Google Search playbook notes answer their scenarios, stay behind Google phrases and keep their figures intact', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => adaptyGoogleSearchProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 7);
  for (const scenario of scenarios) assert.ok(retrieveMarketingKnowledge(scenario.question).some(n => n.id === scenario.sourceId), scenario.question);
  const mine = (id: string) => id.startsWith('adapty-google-search-2026-');
  // SEO, Apple Ads and Meta questions must not pull in the Google Search playbook or its images.
  for (const question of ['How do I rank my SaaS on Google search with SEO?', 'What cost per tap should I expect on Apple Search Ads?', 'Should I optimize Meta ads for Subscribe or Start Trial?', 'Is my Apple Ads target CPA too loose?', 'How should I structure my paywall?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(n => mine(n.id)), question);
    assert.ok(!selectAnswerVisuals(query(question)).some(v => mine(v.id)), question);
  }
  assert.ok(selectAnswerVisuals(query('Google Ads brand vs non-brand cost per subscriber chart')).some(v => v.id === 'adapty-google-search-2026-brand-vs-non-brand-cost'));
  for (const id of adaptyGoogleSearchProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /^Vendor playbook: .*No measured benchmarks/);
    assert.deepEqual(note.activationTopics, []);
    // A how-to with example figures: no image may be labeled as observed data.
    for (const visual of note.visuals) assert.ok(['illustrative', 'conceptual'].includes(visual.basis), visual.id);
  }
  assert.equal(adaptyGoogleSearchProvenance.assets.length, 14);
  for (const asset of adaptyGoogleSearchProvenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.ok(visual, asset.visualId);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
});

test('Idan Frenkel winning-ad-from-zero notes answer their scenarios and stay attributed without a persona', () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => idanFrenkelProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) assert.ok(retrieveMarketingKnowledge(scenario.question).some(n => n.id === scenario.sourceId), scenario.question);
  for (const question of ['How should I price my subscription app?', 'What cost per tap should I expect on Apple Search Ads?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith('idan-frenkel-')), question);
  }
  for (const id of idanFrenkelProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.author, /^Idan Frenkel \(@Idan_Frenkel8\)/);
    assert.match(note.application, /^Sauce synthesis for apps/);
    assert.match(note.limits, /^Source context: DTC ecommerce/);
    assert.equal(note.visuals.length, 0);
  }
});

test('Jamil Rashid creative-system notes answer their scenarios, stay attributed without a persona and keep reviewed board images', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => jamilRashidProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) assert.ok(retrieveMarketingKnowledge(scenario.question).some(n => n.id === scenario.sourceId), scenario.question);
  for (const question of ['How should I price my subscription app?', 'What cost per tap should I expect on Apple Search Ads?', 'How do I get my first 100 downloads organically?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith('jamil-rashid-')), question);
  }
  for (const id of jamilRashidProvenance.notes) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.author, /^Jamil Rashid \(@jamilrashidd\)/);
    assert.match(note.application, /^Sauce synthesis for apps/);
    assert.match(note.limits, /^Source context: DTC ecommerce/);
    for (const visual of note.visuals) assert.equal(visual.basis, 'conceptual', visual.id);
  }
  assert.equal(jamilRashidProvenance.assets.length, 3);
  for (const asset of jamilRashidProvenance.assets) {
    assert.ok(sources.flatMap(n => n.visuals).some(v => v.id === asset.visualId), asset.visualId);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
});

test('Avery 500 animated Shorts note answers its scenarios, stays credited to Avery and keeps both charts pixel-identical', async () => {
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => miniDramaProvenance.notes.includes(d.sourceId));
  assert.equal(scenarios.length, 2);
  for (const scenario of scenarios) assert.ok(retrieveMarketingKnowledge(scenario.question).some(n => n.id === scenario.sourceId), scenario.question);
  for (const question of ['How should I price my subscription app?', 'What cost per tap should I expect on Apple Search Ads?', 'How many onboarding screens should my app have?']) {
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id.startsWith('avery-500-')), question);
  }
  const note = sources.find(n => n.id === miniDramaProvenance.notes[0])!;
  assert.match(note.author, /^Avery \(@AveryRunsAI\)/);
  assert.match(note.limits, /winning YouTube Shorts only/);
  assert.equal(miniDramaProvenance.assets.length, 2);
  for (const asset of miniDramaProvenance.assets) {
    assert.ok(note.visuals.some(v => v.id === asset.visualId), asset.visualId);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
});

test('Alex ad iteration, Max Hirsch paywall playbook and Burak Apple termination notes answer their scenarios and keep the playbook image intact', async () => {
  const ids = ['alex-iterate-winning-ads-high-beta-variables-2026-11-23', 'max-hirsch-paywall-playbook-2026-11-24', 'burak-apple-developer-account-termination-risks-2026-11-23'];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 6);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.doesNotMatch(JSON.stringify(note), /revenuecat/i);
  }
  assert.match(sources.find(n => n.id === ids[0])!.limits, /conflict of interest/i);
  assert.match(sources.find(n => n.id === ids[2])!.limits, /Conflict of interest/);
  for (const asset of maxHirschPaywallProvenance.assets) {
    const visual = sources.find(n => n.id === ids[1])!.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'conceptual');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How much should I pay UGC creators per video?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Nov 26 scout notes (Tally AI search, Bitly signup question, Smart App Banner, TapCook vs NeatEat, Sweatmates) answer their scenarios and keep their images intact', async () => {
  const ids = ['tally-ai-search-discovery-playbook-2026-11-25', 'bitly-tara-robertson-signup-question-triggered-lifecycle-2026-11-25', 'apple-smart-app-banner-website-to-app-store-2026-11-24', 'tapcook-vs-neateat-same-day-launch-onboarding-paywall-2026-11-25', 'an-nayal-sweatmates-comment-seeding-2026-11-19'];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 8);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.doesNotMatch(JSON.stringify(note), /revenuecat|darkugc/i);
  }
  // Fake friend testimonials are reported, never coached.
  assert.match(sources.find(n => n.id === 'an-nayal-sweatmates-comment-seeding-2026-11-19')!.application, /does not coach/);
  for (const asset of [...tallyAiSearchProvenance.assets, ...tapcookNeateatProvenance.assets, ...sweatmatesProvenance.assets]) {
    const bytes = await readFile(asset.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'How should I price my B2B API?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Jake Coppen outlier-multiple note answers its scenarios, stays self-reported with its conflict of interest, and keeps its saved images intact', async () => {
  const id = jakeCoppenProvenance.notes[0];
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId === id);
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === id), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const note = sources.find(n => n.id === id)!;
  assert.match(note.summary, /^Self-reported/);
  assert.match(note.limits, /^Self-reported/);
  assert.match(note.limits, /Conflict of interest: the article sells his tool Volume/);
  assert.match(note.limits, /matheus-gobbi-carousel-distribution-system-2026-11-18/);
  assert.match(note.application, /^Sauce synthesis/);
  assert.equal(note.visuals.length, jakeCoppenProvenance.assets.length);
  for (const asset of jakeCoppenProvenance.assets) {
    const visual = note.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, asset.basis);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => n.id === id), question);
});

test('Hamza Alsamraee shared notes answer their scenarios, keep the conflict of interest and their saved charts intact', async () => {
  const ids = hamzaAlsamraeeProvenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const shared = sources.filter(n => ids.includes(n.id));
  assert.equal(shared.length, 3);
  for (const note of shared) {
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest: he sells ad production and testing software/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.equal(note.visuals.length, 2);
  }
  assert.equal(shared.flatMap(n => n.visuals).length, hamzaAlsamraeeProvenance.assets.length);
  for (const asset of hamzaAlsamraeeProvenance.assets) {
    const visual = shared.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, asset.basis);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  // An existing scenario about creative hit rates keeps its own source first in line.
  assert.ok(retrieveMarketingKnowledge("Why haven't my first weeks of creative testing found a winner, and what hit rate should I expect?").some(n => n.id === 'growth-gems-creative-testing-volume-and-hit-rate'));
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Jeremy Pitault app-video notes answer their scenarios, stay self-reported views-only evidence, and create no persona', () => {
  const ids: string[] = pitaultProvenance.notes;
  assert.equal(ids.length, 6);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  assert.equal(new Set(notes.map(n => n.url)).size, 6);
  for (const note of notes) {
    assert.match(note.url, /^https:\/\/www\.youtube\.com\/watch\?v=45JR-FwfxcU&t=\d+s$/);
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /downloads are unknown/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.equal(note.visuals.length, 0);
    assert.ok(JSON.stringify(note).length <= 4600);
  }
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 6);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  assert.equal(pitaultProvenance.assets.length, 0);
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('TJ "Pounds" AI-animated ad notes answer their scenarios, stay reported ecommerce evidence, save no image and create no persona', () => {
  const ids: string[] = poundsProvenance.notes;
  assert.equal(ids.length, 4);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  assert.equal(new Set(notes.map(n => n.url)).size, 4);
  for (const note of notes) {
    assert.match(note.url, /^https:\/\/www\.youtube\.com\/watch\?v=UuDSEt1HhI8&t=\d+s$/);
    assert.match(note.summary, /^Reported \(podcast, 25 Nov 2026\)/);
    assert.match(note.limits, /^Reported/);
    assert.match(note.limits, /not apps or SaaS; no spend, ROAS or cost per customer/);
    assert.match(note.limits, /Conflict of interest: he sells ad editing/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.equal(note.visuals.length, 0);
    assert.ok(JSON.stringify(note).length <= 5200);
  }
  // AI-made ads: the opposite position and the labelling duty stay next to the advice.
  assert.match(notes[0].limits, /hector-serrano-ai-final-creative/);
  assert.match(notes[0].limits, /must still be labelled/);
  assert.equal(poundsProvenance.assets.length, 0);
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Robin Dormion viral-format notes answer their scenarios, stay self-reported views-only evidence, keep the diagram intact and create no persona', async () => {
  const ids: string[] = dormionProvenance.notes;
  assert.equal(ids.length, 5);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  assert.equal(new Set(notes.map(n => n.url)).size, 5);
  for (const note of notes) {
    assert.match(note.url, /^https:\/\/www\.youtube\.com\/watch\?v=wQnBj8u15Es&t=\d+s$/);
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest: every search is shown inside Gump/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.doesNotMatch(JSON.stringify(note), /Higgsfield|Xfield/i);
    assert.ok(JSON.stringify(note).length <= 5200);
  }
  // The auto-dubbed English captions say 45 million; the French original and the screen say 455.
  assert.match(notes[0].summary, /455 million views in the last 30 days/);
  assert.match(notes[0].limits, /455 million, 478\.6M and 400 million/);
  assert.match(notes[3].limits, /never the footage/);
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  assert.equal(dormionProvenance.assets.length, 1);
  for (const asset of dormionProvenance.assets) {
    const visual = notes[0].visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'conceptual');
    // The slide is in French: the saved image is an English redraw, and the record keeps every label with its translation.
    assert.equal(asset.originalLanguage, 'French');
    assert.equal(asset.redrawnInEnglish, true);
    assert.match(visual.caption, /^Sauce's English redraw of Robin Dormion's French slide/);
    assert.equal(asset.translation.length, 7);
    for (const label of asset.translation) assert.ok(label.original && label.english && label.original !== label.english);
    assert.equal(visual.timestampSeconds, asset.referenceFrame.timestampSeconds);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('David Park\'s creator playbook (Matt Gittleson\'s summary) answers its scenarios, stays labelled secondhand and keeps both pages intact', async () => {
  const ids: string[] = parkPlaybookProvenance.notes;
  assert.equal(ids.length, 2);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of notes) {
    assert.equal(note.url, 'https://x.com/mattgittleson/status/2126411881674125369');
    assert.match(note.summary, /^Secondhand: Matt\'s two-page summary/);
    assert.match(note.limits, /^Secondhand, self-reported: Matt\'s wording, not David\'s; Matt sells UGC services/);
    // The tactics that David Park published himself stay traceable to his own 2024 article.
    assert.match(note.limits, /x\.com\/Davidjpark96\/status\/1789773192435060737/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.ok(JSON.stringify(note).length <= 6000);
  }
  // What only Matt reports must not read as David's own statement or as audited results.
  assert.match(notes[1].summary, /Matt reports that David regretted pausing UGC/);
  assert.match(notes[1].limits, /no public statement by David found/);
  assert.match(notes[1].limits, /about 9,400 views a video/);
  assert.match(notes[0].limits, /the "ten" is Matt\'s/);
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  // A reviewed scenario this note once displaced keeps its own evidence.
  assert.ok(retrieveMarketingKnowledge('One of our creator videos just went viral. Should we make 50 more like it right away?').some(n => n.id === 'daniel-kwon-first-screen-story-hunt-2026-11-20'));
  assert.equal(parkPlaybookProvenance.assets.length, 2);
  for (const asset of parkPlaybookProvenance.assets) {
    const visual = notes.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(asset.originalLanguage, 'English');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?', 'How do I reduce churn in my subscription app?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Vincent Alonzi TrendTrack notes answer their scenarios, stay self-reported with the podcast affiliate link disclosed, keep both dashboards intact and create no persona', async () => {
  const ids: string[] = alonziProvenance.notes;
  assert.equal(ids.length, 7);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  assert.equal(new Set(notes.map(n => n.url)).size, 7);
  for (const note of notes) {
    assert.match(note.url, /^https:\/\/www\.youtube\.com\/watch\?v=f8fcS6zTE9o&t=\d+s$/);
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest: the first link under the video is the podcast's own TrendTrack affiliate link/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.ok(JSON.stringify(note).length <= 5800);
  }
  // The title says euros; the Stripe overview on screen is in dollars.
  assert.match(notes[0].summary, /MRR \$1\.08M and ARR \$12\.9M/);
  assert.match(notes[0].limits, /title says €1M a month while the dashboard is in dollars/);
  // No measured result for the MCP: the figure is what he argued beforehand.
  assert.match(notes[1].limits, /not a measured result/);
  assert.match(notes[4].summary, /\$3,134,962 revenue generated, 21,012 referrals, 14,034 paying customers and 1,115 promoters/);
  assert.match(notes[4].limits, /not extra revenue/);
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 7);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  assert.equal(alonziProvenance.assets.length, 2);
  for (const asset of alonziProvenance.assets) {
    const visual = notes.find(n => n.id === asset.noteId)!.visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.match(visual.caption, /not audited/);
    assert.equal(asset.redrawnInEnglish, false);
    assert.equal(visual.timestampSeconds, asset.referenceFrame.timestampSeconds);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  assert.equal(getFounder('vincent-alonzi'), undefined);
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How long should my app onboarding be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Denis Kim\'s creative-system notes answer their scenarios, stay labelled DTC and self-reported, keep the eight slides intact and create no persona', async () => {
  const ids: string[] = denisKimProvenance.notes;
  assert.equal(ids.length, 5);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  assert.equal(notes[0].url, 'https://x.com/_deniskim/status/2127518193497346331');
  for (const note of notes.slice(1)) assert.equal(note.url, 'https://x.com/_deniskim/status/2128577885900353799');
  for (const note of notes) {
    assert.equal(note.evidence, 'verified');
    assert.match(note.author, /self-reported/);
    assert.match(note.limits, /^Source context: DTC ecommerce brands selling physical products \(supplements\) on Meta at very large budgets, not apps\./);
    assert.match(note.limits, /self-reported/);
    assert.match(note.limits, /Compare: /);
    assert.match(note.application, /^Sauce synthesis for apps/);
    assert.ok(JSON.stringify(note).length <= 6300, note.id);
  }
  // Simulated tables and hypothetical rates must never read as account results.
  assert.match(notes[4].limits, /Both tables are simulated \('dummy data only' on the slides\)/);
  assert.match(notes[4].limits, /signals fresh reach, not causal lift/);
  assert.match(notes[0].limits, /'Ascension rate' is his own metric/);
  assert.match(notes[1].limits, /not Meta documentation/);
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  assert.equal(denisKimProvenance.assets.length, 8);
  const visuals = notes.flatMap(n => n.visuals);
  assert.equal(visuals.length, 8);
  for (const asset of denisKimProvenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.ok(['conceptual', 'illustrative'].includes(visual.basis));
    if (/dummy data|hypothetical/i.test(visual.title)) assert.equal(visual.basis, 'illustrative');
    assert.equal(visual.timestampSeconds, asset.timestampSeconds);
    assert.equal(asset.originalLanguage, 'English');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  assert.equal(getFounder('denis-kim'), undefined);
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How long should my app onboarding be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Shaun Eng creative-engines note answers its scenarios, stays credited and keeps its conflict of interest', () => {
  const id = 'shaun-eng-four-creative-engines-inhouse-agencies-creators-bounties-2026-12-03';
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => d.sourceId === id);
  assert.equal(scenarios.length, 2);
  for (const scenario of scenarios)
    assert.ok(retrieveMarketingKnowledge(scenario.question).some(n => n.id === id), scenario.question);
  const note = sources.find(n => n.id === id)!;
  assert.match(note.summary, /^Self-reported/);
  assert.match(note.limits, /Conflict of interest: he runs @ecombounty/);
  assert.match(note.limits, /Proposed test/);
  assert.equal(note.visuals.length, 0);
});

test('Johnny Kam\'s DTC scaling notes answer their scenarios, stay labelled DTC and self-reported, keep the four redrawn slides intact and create no persona', async () => {
  const ids: string[] = johnnyKamProvenance.notes;
  assert.equal(ids.length, 3);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of notes) {
    assert.equal(note.url, 'https://x.com/johnnykam20/status/2129168372915204096');
    assert.equal(note.evidence, 'verified');
    assert.match(note.author, /self-reported/);
    assert.match(note.limits, /^DTC .*not apps/);
    assert.match(note.limits, /self-reported/);
    assert.ok(JSON.stringify(note).length <= 5000, note.id);
  }
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  const visuals = notes.flatMap(n => n.visuals);
  assert.equal(johnnyKamProvenance.assets.length, 4);
  for (const asset of johnnyKamProvenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'conceptual');
    assert.match(visual.caption, /^Sauce's English redraw of Johnny Kam's Miro slide \(webcam removed\)/);
    assert.equal(visual.timestampSeconds, asset.timestampSeconds);
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  assert.equal(getFounder('johnny-kam'), undefined);
  for (const question of ['How should I market a mobile app?', 'How do I write a cold email to investors?', 'How long should my app onboarding be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('William Kast\'s Meta flywheel notes answer their scenarios, stay labelled DTC and self-reported, keep the eight slide crops intact and create no persona', async () => {
  const ids: string[] = williamKastProvenance.notes;
  assert.equal(ids.length, 4);
  const notes = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of notes) {
    assert.equal(note.url, 'https://x.com/williamkast_/status/2124167990484807723');
    assert.equal(note.evidence, 'verified');
    assert.equal(note.publishedAt, '2026-11-21');
    assert.match(note.author, /self-reported/);
    assert.match(note.coverage, /post text not reached/);
    assert.match(note.limits, /^DTC .*not apps/);
    assert.match(note.limits, /self-reported/);
    assert.ok(JSON.stringify(note).length <= 4300, note.id);
  }
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000);
  }
  const visuals = notes.flatMap(n => n.visuals);
  assert.equal(williamKastProvenance.assets.length, 8);
  assert.equal(visuals.length, 8);
  for (const asset of williamKastProvenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.ok(['conceptual', 'illustrative'].includes(visual.basis), visual.id);
    if (/example/i.test(visual.caption) && /spend share|share of/.test(visual.caption)) assert.equal(visual.basis, 'illustrative', visual.id);
    assert.equal(visual.sourceSlide, asset.sourceSlide);
    assert.match(visual.caption, /^William Kast's slide \d/);
    assert.equal(asset.originalLanguage, 'English');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  assert.equal(getFounder('william-kast'), undefined);
  for (const question of ['How should I market a mobile app?', 'How do I write a cold email to investors?', 'How long should my app onboarding be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 6 X scout notes answer their scenarios, stay credited, keep their comparisons and keep the saved spend table intact', async () => {
  const ids: string[] = xScoutDec06Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
  }
  const [gorecki, gatehouse, wari] = ids.map(id => sources.find(n => n.id === id)!);
  assert.match(gorecki.limits, /Context-dependent with Alex Fedotoff/);
  assert.match(gatehouse.limits, /rise, fall, rise/);
  assert.match(wari.summary, /€5,224\.68 \(about 10% of total spend/);
  for (const asset of xScoutDec06Provenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'self-reported');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 8 X scout notes answer their scenarios, stay credited, keep their comparisons and keep the saved hook-stack diagram intact', async () => {
  const ids: string[] = xScoutDec08Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
  }
  const [andy, elijah, lindh, mariano] = ids.map(id => sources.find(n => n.id === id)!);
  assert.match(andy.limits, /Andy is Matt's co-founder, so this is not independent confirmation/);
  assert.match(elijah.limits, /Briar Cochran/);
  assert.match(lindh.summary, /rebilled at 62%, against 33%/);
  assert.match(lindh.limits, /Partial conflict with the Growth Gems cancellation-flow note/);
  assert.match(mariano.limits, /selling his native-ads SOP package/);
  for (const asset of xScoutDec08Provenance.assets) {
    const visual = sources.flatMap(n => n.visuals).find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'conceptual');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?', 'How long should my app onboarding be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 9 X scout notes (Eglitis comment reply, Denis Kim interview) answer their scenarios, stay credited and keep their saved images intact', async () => {
  const ids: string[] = xScoutDec09Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 5);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
  }
  const [eglitis, volume, sprint, setup, schwartz] = ids.map(id => sources.find(n => n.id === id)!);
  assert.match(eglitis.limits, /undisclosed promotion/);
  assert.match(volume.summary, /\$2M-\$4M/);
  assert.match(volume.limits, /alex-iterate-winning-ads-high-beta-variables-2026-11-23/);
  assert.match(sprint.summary, /\$3K-\$5K a day/);
  assert.match(setup.limits, /Denis sells audits/);
  for (const note of [volume, sprint, setup]) assert.match(note.author, /^Denis Kim/);
  assert.match(schwartz.limits, /not Schwartz's words/);
  const visuals = sources.flatMap(n => n.visuals);
  for (const asset of xScoutDec09Provenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, asset.visualId.startsWith('eglitis') ? 'observed' : 'conceptual');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?', 'How long should my app onboarding be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 9 Mark Builds Brands and Offer guy notes answer their scenarios, stay credited and keep the tier list intact', async () => {
  const ids: string[] = markOfferguyProvenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
  }
  const [concepts, dayOne, cap, offers] = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of [concepts, dayOne, cap]) assert.match(note.author, /^Mark \(Mark Builds Brands/);
  assert.match(concepts.limits, /johnny-kam-iteration-framework-net-new-detrimental-2026-12-05/);
  assert.match(dayOne.limits, /may breach Meta's terms/);
  assert.match(cap.summary, /\$3K-\$5K per funnel test/);
  assert.match(offers.limits, /no test results/);
  const visuals = sources.flatMap(n => n.visuals);
  for (const asset of markOfferguyProvenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'conceptual');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How long should my app onboarding be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 10 X scout notes (Lorenzo visual hooks, Playkit 2026, Minutes AI, Perdriau price maths) answer their scenarios and stay credited', async () => {
  const ids: string[] = xScoutDec10Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
  }
  const [lorenzo, julia, minutes, perdriau] = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of [lorenzo, julia, minutes, perdriau]) {
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
  }
  assert.match(lorenzo.summary, /hook rate under 40%/);
  assert.match(julia.limits, /nick-lawton-sideshift-ugc-creator-pay/);
  assert.match(minutes.author, /^Phillip Fernandez/);
  assert.doesNotMatch(JSON.stringify(minutes), /RevenueCat/);
  assert.match(perdriau.summary, /73%/);
  assert.equal(xScoutDec10Provenance.assets.length, 0);
});

test('Dec 9 Grok intake notes (Duncan Rogoff launch, Liam second offer, Guillem TikTok attribution) answer their scenarios and keep their limits', () => {
  const ids: string[] = grokDec09Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const [duncan, liam, guillem] = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of [duncan, liam, guillem]) {
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /^Self-reported/);
    assert.match(note.limits, /Conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.equal(note.visuals.length, 0);
  }
  assert.match(duncan.summary, /\$8,974/);
  assert.match(duncan.limits, /before cancellations/);
  assert.match(liam.summary, /15 of 76/);
  assert.match(liam.limits, /adapty-compliance-exit-offer/);
  assert.match(guillem.summary, /41 trials/);
  assert.doesNotMatch(JSON.stringify(guillem), /RevenueCat/);
  assert.equal(grokDec09Provenance.assets.length, 0);
});

test('Dec 10 LADDER deep dive and Steve Jobs launch notes answer their scenarios, stay credited and keep their charts intact', async () => {
  const ids: string[] = ladderJobsProvenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  for (const id of ids) {
    const note = sources.find(n => n.id === id)!;
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
    assert.doesNotMatch(JSON.stringify(note), /RevenueCat|DarkUGC/);
  }
  const [live, ads, fund, jobs] = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of [live, ads, fund]) assert.match(note.author, /^Shamanth Rao/);
  assert.match(live.limits, /growth-gems-start-with-hard-paywall-and-trial/);
  assert.match(ads.summary, /26 active US ads/);
  assert.match(fund.limits, /undisclosed/);
  assert.match(jobs.limits, /strongest moment/);
  const visuals = sources.flatMap(n => n.visuals);
  for (const asset of ladderJobsProvenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How long should my app onboarding be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 10 evening X scout notes (Perdriau budget winner, Lorenzo AI-first production) answer their scenarios and stay credited', async () => {
  const ids: string[] = xScoutDec10EveningProvenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 2);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
  }
  const [perdriau, lorenzo] = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of [perdriau, lorenzo]) {
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
  }
  assert.match(perdriau.summary, /creative testing feature/);
  assert.match(lorenzo.limits, /8b5cf01c9c2da96a/);
  assert.equal(xScoutDec10EveningProvenance.founderDocuments[0].slug, 'mau-baron');
  assert.equal(xScoutDec10EveningProvenance.assets.length, 0);
});

test('Dec 10 Grok intake notes (Lorenzo 14-day cycle, Denis Kim four questions) answer their scenarios, stay credited and keep their card intact', async () => {
  const ids: string[] = grokDec10Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 3);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const [lorenzo, denis] = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of [lorenzo, denis]) {
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /conflict of interest/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.doesNotMatch(JSON.stringify(note), /RevenueCat|DarkUGC/);
  }
  assert.match(lorenzo.summary, /\$29,000 a month at \$188/);
  assert.match(lorenzo.summary, /none over 40%/);
  assert.match(denis.summary, /\$210K a month gap/);
  assert.match(denis.limits, /mock data/);
  const visuals = sources.flatMap(n => n.visuals);
  for (const asset of grokDec10Provenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.equal(visual.basis, 'conceptual');
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How long should my app onboarding be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

test('Dec 11 Grok intake notes (Alex Olim UGC program, Jure Fužul second payment, kate Q5) answer their scenarios, stay credited and keep their slides intact', async () => {
  const ids: string[] = grokDec11Provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const notes = retrieveMarketingKnowledge(scenario.question);
    assert.ok(notes.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(notes).length <= 8000);
  }
  const [olim, jure, kate] = ids.map(id => sources.find(n => n.id === id)!);
  for (const note of [olim, jure, kate]) {
    assert.match(note.summary, /^Self-reported/);
    assert.match(note.limits, /Proposed test/);
    assert.match(note.limits, /Not a Sauce mentor's own experience\.$/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.doesNotMatch(JSON.stringify(note), /RevenueCat|DarkUGC/);
  }
  assert.match(olim.summary, /14\+ of 16/);
  assert.match(olim.summary, /\$125-175 a week/);
  assert.match(jure.summary, /second payment the primary conversion/);
  assert.match(kate.summary, /7x/);
  const visuals = sources.flatMap(n => n.visuals);
  assert.equal(grokDec11Provenance.assets.length, 2);
  for (const asset of grokDec11Provenance.assets) {
    const visual = visuals.find(v => v.id === asset.visualId)!;
    assert.equal(publicMediaUrl(visual.url), visual.url);
    assert.equal(new URL(visual.url).pathname, '/' + asset.path.replace(/^public\//, ''));
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const metadata = await sharp(bytes).metadata();
    assert.deepEqual([metadata.width, metadata.height, metadata.format], [asset.width, asset.height, 'webp']);
    assert.equal(createHash('sha256').update(await sharp(bytes).removeAlpha().raw().toBuffer()).digest('hex'), asset.decodedPixelsSha256);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How long should my app onboarding be?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

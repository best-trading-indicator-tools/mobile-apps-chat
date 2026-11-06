import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { getFounder, personaSubtitle, personaProfile } from '../src/lib/founders';
import { listPersonas } from '../src/lib/integrations/catalog';
import { personaContext } from '../src/lib/integrations/context';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { appleRulesApply } from '../src/lib/apple-guidelines';
import { selectAnswerVisuals, searchVisualKnowledge } from '../src/lib/marketing-knowledge';
import provenance from '../content/research/adapty-meta-ads-provenance.json';
import sources from '../content/research/marketing-knowledge.json';

const slug = 'adapty-meta-ads';
const founder = getFounder(slug)!;

test('Meta benchmark analyst is discoverable and keeps report identity and metric limits', () => {
  assert.ok(listPersonas('Meta Ads', 'expert').personas.some(p => p.slug === slug));
  assert.match(personaSubtitle(founder), /AI analyst.*Q3 2026/);
  assert.equal(personaProfile(founder).url, provenance.sourceUrl);
  const messages = [{ role: 'user' as const, content: 'Should I switch our Meta optimization from Start Trial to Subscribe?' }];
  const prompt = buildChatPrompt(founder, messages, 'normal', [slug], null);
  assert.match(prompt.persona, /independent AI analyst/);
  assert.match(prompt.persona, /not a guaranteed 30-point lift/);
  assert.match(prompt.context, /\$42\.77/);
  assert.match(prompt.context, /\$57\.32/);
  assert.equal(appleRulesApply(founder, [{ role: 'user', content: 'Compare CPM and CTR for Meta ads.' }]), false);
});

test('host integrations receive the event table and evidence limits without private persona instructions', () => {
  const host = personaContext({ slug, question: 'Subscribe Start Trial Purchase optimization event benchmarks', mode: 'normal' });
  assert.equal(host.reportEvidence?.source, provenance.sourceUrl);
  assert.match(host.reportEvidence!.context, /\| Subscribe \| \$29\.75 \| \$42\.77 \| 22\.1 \| 75% \|/);
  assert.match(host.reportEvidence!.context, /gross revenue.*not profit/);
  assert.doesNotMatch(host.reportEvidence!.context, /How to advise|You are Adapty|mentor-quality-baseline/);
  assert.ok(host.sourceNotes.some(n => n.id === 'adapty-meta-events'));
});

test('saved source charts remain legible lossless assets with page attribution and answer retrieval', async () => {
  assert.equal(provenance.assets.length, 17);
  assert.deepEqual(provenance.assets.map(asset => asset.sourcePage), [5, 7, 8, 9, 11, 12, 13, 14, 17, 18, 19, 20, 21, 22, 25, 26, 27]);
  for (const asset of provenance.assets) {
    const bytes = readFileSync(new URL('../' + asset.path, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const decoded = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(decoded.info.width, 1920);
    assert.equal(decoded.info.height, 1080);
    assert.equal(createHash('sha256').update(decoded.data).digest('hex'), asset.decodedPixelsSha256);
    assert.equal(asset.sourceUrl, provenance.sourceUrl + '#page=' + asset.sourcePage);
  }
  const visuals = selectAnswerVisuals({ focus: 'Show Adapty Meta Subscribe Start Trial Purchase optimization chart', previous: '', app: '' });
  assert.ok(visuals.some(v => v.id === 'adapty-meta-q3-events'));
  assert.ok(!selectAnswerVisuals({ focus: 'How should I repair a broken streak in Duolingo?', previous: '', app: '' }).some(v => v.id.startsWith('adapty-meta-q3')));
  const gallery = JSON.stringify(searchVisualKnowledge({ query: 'Meta country CPM ROAS quadrants', publisher: 'Adapty', limit: 10 }));
  assert.ok(gallery.includes('adapty-meta-q3-quadrants'));
});

test('remaining benchmark charts are retrievable and name the report in gallery and host attribution', () => {
  const scenarios = [
    ['monthly', 'Adapty Meta monthly CPM CTR April September trends'],
    ['audiences', 'Adapty Meta audience age gender demographic splits'],
    ['platforms', 'Adapty Meta platform installs iOS Android CPI IPM'],
    ['attribution', 'Adapty Meta view-through attribution share installs'],
    ['ios-apps', 'Adapty Meta iOS apps payer trial ROAS versus all apps'],
  ];
  for (const [key, question] of scenarios) {
    const id = 'adapty-meta-q3-' + key;
    const visuals = selectAnswerVisuals({ focus: question, previous: '', app: '' });
    assert.ok(visuals.some(visual => visual.id === id), question);
    const host = searchVisualKnowledge({ query: question, publisher: 'Adapty', limit: 8 });
    const visual = host.visuals.find(visual => visual.id === id)!;
    assert.ok(visual, question);
    assert.match(visual.credit!, /^Adapty State of Meta Ads 2026 · Q3 2026 · page /);
    assert.match(visual.caption, /^Adapty State of Meta Ads 2026,/);
  }
  const html = readFileSync(new URL('../public/research/founder-visuals/index.html', import.meta.url), 'utf8');
  const records = sources.filter(source => source.id.startsWith('adapty-meta-q3-'));
  assert.equal(records.length, 17);
  for (const record of records) {
    const visual = record.visuals[0];
    assert.ok('credit' in visual);
    assert.match(visual.credit, /^Adapty State of Meta Ads 2026/);
    assert.ok(html.includes(`<p class="credit">${visual.credit} · observed</p>`));
  }
});

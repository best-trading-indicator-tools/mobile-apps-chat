import test from 'node:test';
import assert from 'node:assert/strict';
import notes from '../content/research/marketing-knowledge.json';
import provenance from '../content/research/growth-gems-provenance.json';
import { marketingKnowledgeContext, retrieveMarketingKnowledge, SHARED_CREDIT_RULE } from '../src/lib/marketing-knowledge';

const gems = notes.filter(note => note.id.startsWith('growth-gems-'));
const isGem = (id: string) => id.startsWith('growth-gems-');

test('Growth Gems notes are attributed curated research with a recorded library comparison', () => {
  assert.equal(gems.length, provenance.notes.length);
  for (const note of gems) {
    assert.equal(note.evidence, 'curated');
    assert.match(note.author, /curated by Growth Gems \(Sylvain Gauchet\)$/);
    assert.match(note.limits, /Library comparison: /);
    assert.ok(provenance.notes.some(row => row.id === note.id && row.url === note.url && row.gemIds.length > 0), note.id);
  }
});

test('the trial and organic-scale disagreements stay visible, with Max Hirsch ranked below multi-app evidence', () => {
  const trial = gems.find(note => note.id === 'growth-gems-start-with-hard-paywall-and-trial')!;
  assert.match(trial.limits, /Max Hirsch .*ranks below/);
  assert.match(gems.find(note => note.id === 'growth-gems-organic-validation-vs-organic-scale')!.limits, /CONFLICT/);
  assert.equal(provenance.conflicts.length, 2);
});

test('at most one Growth Gems note joins a full answer, compacted within the shared budget', () => {
  for (const question of ['Should I launch my new subscription app with a hard paywall and a free trial?', 'When should we ask for permissions during onboarding?']) {
    const selected = retrieveMarketingKnowledge(question);
    assert.ok(JSON.stringify(selected).length <= 8000, question);
    assert.ok(selected.filter(note => isGem(note.id)).length <= 1, question);
  }
  const compact = retrieveMarketingKnowledge('Should I launch my new subscription app with a hard paywall and a free trial?').find(note => isGem(note.id));
  assert.ok(compact, 'a relevant Growth Gems note joins when room remains');
  assert.equal(compact.topics, undefined);
  assert.ok(compact.author && compact.limits && compact.url);
});


test('a Growth Gems note needs two specific topic words, so vague questions get none', () => {
  const gemsFor = (question: string) => retrieveMarketingKnowledge(question).filter(note => isGem(note.id)).map(note => note.id);
  assert.deepEqual(gemsFor('How do I find my first SaaS customers?'), []);
  assert.deepEqual(gemsFor('Should I offer a discount when users try to cancel their subscription?'), ['growth-gems-cancellation-flows-and-win-back']);
  assert.deepEqual(gemsFor('How many ad creatives do I need to test before I find a winner?'), ['growth-gems-creative-testing-volume-and-hit-rate']);
});

test('a much stronger gem can replace only the weakest reviewed note', () => {
  const selected = retrieveMarketingKnowledge('Should I add rewarded ads to my subscription app without hurting subscriptions?');
  assert.ok(selected.some(note => note.id === 'growth-gems-ads-inside-subscription-apps'));
  assert.ok(selected.some(note => note.id === 'gabriel-app-hybrid-ads'), 'the strongest reviewed evidence stays');
  assert.ok(JSON.stringify(selected).length <= 8000);
});

test('compacted gems keep the decisive fact: Apple retention messaging and both organic positions lead their notes', () => {
  const byId = (id: string) => gems.find(note => note.id === id)!;
  assert.match(byId('growth-gems-cancellation-flows-and-win-back').summary.split('. ')[0], /retention messaging API/);
  assert.match(byId('growth-gems-organic-validation-vs-organic-scale').summary.split(': ')[0] + byId('growth-gems-organic-validation-vs-organic-scale').summary.slice(0, 260), /validation tool[\s\S]*million installs/);
});

test('Growth Gems slides come from publisher videos with recorded crops and no presenter panel', () => {
  for (const visual of provenance.visuals) {
    assert.match(visual.sourceUrl, /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]+&t=\d+s$/);
    assert.deepEqual(visual.crop, [968, 272, 952, 536]);
    assert.match(visual.presenterReview, /No presenter camera remains/);
    const visuals: { id: string }[] = gems.find(note => note.id === visual.noteId)!.visuals;
    assert.ok(visuals.some(v => v.id === visual.visualId));
  }
  assert.equal(provenance.visuals.length, 9);
});

test('credited shared notes carry an explicit credit rule in chat context and host guidance', () => {
  const context = marketingKnowledgeContext({ focus: 'Should I launch my new subscription app with a hard paywall and a free trial?', previous: '', app: '' });
  assert.match(context, /CREDIT: these notes are other people’s research/);
  assert.ok(context.indexOf('CREDIT:') < context.indexOf('<marketing_knowledge>'));
  assert.match(SHARED_CREDIT_RULE, /not your view or experience/);
});

test('the credit reminder closes the chat context when credited shared notes are present', async () => {
  const { buildChatPrompt } = await import('../src/lib/chat-prompt');
  const { getFounder } = await import('../src/lib/founders');
  const founder = getFounder('marc-louvion')!;
  const prompt = buildChatPrompt(founder, [{ role: 'user', content: 'Should I launch my new subscription app with a hard paywall and a free trial?' }], 'normal', [founder.slug], null);
  assert.ok(prompt.context.lastIndexOf('names its author in that sentence, lists and plans included') > prompt.context.lastIndexOf('</marketing_knowledge>'));
});

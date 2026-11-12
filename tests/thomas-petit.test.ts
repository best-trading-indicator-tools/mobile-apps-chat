import test from 'node:test';
import assert from 'node:assert/strict';
import { getFounder, PERSONA_ROSTER } from '../src/lib/founders';
import { listPersonas } from '../src/lib/integrations/catalog';
import { DEFAULT_PERSONA_FILTERS, discoveryPersona, filterPersonas } from '../src/lib/persona-discovery';
import { detectProblemTopics, recommendMentors } from '../src/lib/problem-brief';
import { chatRespondents } from '../src/lib/call-routing';
import { mentorVoiceFor } from '../src/lib/prepared-voices';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { retrieveKnowledge } from '../src/lib/knowledge';

const slug = 'thomas-petit';

test('Apple Ads discovery resolves Thomas Petit by handle, name and channel', () => {
  const personas = PERSONA_ROSTER.map(discoveryPersona);
  for (const q of ['Thomasbcn', 'Thomas Petit', 'Apple Ads', 'Apple Search Ads', 'Maximize Conversions']) {
    assert.ok(listPersonas(q).personas.some(p => p.slug === slug), q);
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, q }).some(p => p.slug === slug), q);
  }
  assert.deepEqual(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, topic: 'apple-ads' }).map(p => p.slug), [slug]);
});

test('Apple Ads problems route to Thomas Petit, Google and Meta problems do not', () => {
  for (const problem of [
    'My Apple Search Ads CAC is high',
    'Should I switch my Apple Ads campaign to Maximize Conversions?',
    'How do I set my bids on Apple Ads for my subscription app?',
    'Comment améliorer mes publicités Apple pour mon app ?',
  ]) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'apple-ads', problem);
    assert.equal(recommendMentors({ problem, topicId: topic.id, product: 'mobile', team: false, stage: '', outcome: '', constraints: '' }, PERSONA_ROSTER)[0]?.slug, slug);
  }
  for (const problem of ['Should I try Performance Max for my SaaS?', 'How do I improve Meta ads ROAS?', 'Apple rejected my app under guideline 4.3']) {
    assert.notEqual(detectProblemTopics(problem)[0]?.id, 'apple-ads', problem);
  }
});

test('group addressing finds Thomas by name and handle', () => {
  const group = ['marc-louvion', slug, 'max-crakanthorp'].map(s => getFounder(s)!);
  for (const address of ['Hey Thomas, audit my Apple Ads', '@Thomasbcn audit my Apple Ads']) assert.deepEqual(chatRespondents(address, group), [slug]);
});

test('calls use the labeled generic voice until a reviewed recording exists', () => {
  assert.equal(mentorVoiceFor(slug).kind, 'generic');
});

test('the playbook stays attributed as an unofficial synthesis, with dated platform facts', () => {
  const mentor = getFounder(slug)!;
  assert.equal(mentor.mrr, null);
  const prompt = buildChatPrompt(mentor, [{ role: 'user', content: 'Audit my Apple Ads account.' }], 'normal', [slug], null, false);
  for (const boundary of ['independent AI mentor', 'not written or endorsed by Thomas', 'tap-through', 'matured cohorts', 'rules of thumb', 'dated']) {
    assert.ok(prompt.persona.includes(boundary), boundary);
  }
  const docs = KNOWLEDGE[slug];
  const skillNotes = docs.filter(d => d.url.includes('apple-ads-playbook-skill'));
  assert.ok(skillNotes.length >= 8 && skillNotes.every(d => d.evidence === 'curated' && d.summary.includes('not written or endorsed by Thomas')));
  assert.ok(docs.some(d => d.id === 'thomas-revenuecat-asa-guide' && d.evidence === 'verified'));
  const notes = retrieveKnowledge(docs, { focus: 'Is view-through counted in my Apple Ads installs?', previous: '', app: '' }, 8000);
  assert.ok(notes.some(n => n.id === 'thomas-asa-reading-results'));
});

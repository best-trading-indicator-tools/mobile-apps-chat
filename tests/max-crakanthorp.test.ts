import test from 'node:test';
import assert from 'node:assert/strict';
import { getFounder, PERSONA_ROSTER } from '../src/lib/founders';
import { listPersonas } from '../src/lib/integrations/catalog';
import { DEFAULT_PERSONA_FILTERS, discoveryPersona, filterPersonas } from '../src/lib/persona-discovery';
import { detectProblemTopics, recommendMentors } from '../src/lib/problem-brief';
import { chatRespondents, callRespondents } from '../src/lib/call-routing';
import { mentorVoiceFor, callVoiceFor, PREPARED_VOICES } from '../src/lib/prepared-voices';
import { fishReference } from '../src/lib/fish-reference';
import { buildChatPrompt } from '../src/lib/chat-prompt';

const slug = 'max-crakanthorp';

test('Google Ads discovery resolves the supplied handle and company across the website and integrations', () => {
  const personas = PERSONA_ROSTER.map(discoveryPersona);
  for (const q of ['lifemaximised', 'Kraken Digital', 'Google Ads', 'AdWords', 'Performance Max']) {
    assert.ok(listPersonas(q).personas.some(p => p.slug === slug), q);
    assert.ok(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, q }).some(p => p.slug === slug), q);
  }
  assert.deepEqual(filterPersonas(personas, { ...DEFAULT_PERSONA_FILTERS, topic: 'google-ads' }).map(p => p.slug), [slug]);
});

test('Google paid-search questions take priority over generic SEO and conversion routes', () => {
  for (const problem of [
    'My Google Ads trial conversion tracking shows conversions but no paid revenue. How do I grow?',
    'My Google Search ads have high CAC and weak ROAS. Should I change my landing page?',
    'Comment améliorer mes publicités Google pour mon SaaS ?',
    'Should I try Performance Max for my SaaS?',
  ]) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic.id, 'google-ads', problem);
    assert.equal(recommendMentors({ problem, topicId: topic.id, product: 'saas', team: false, stage: '', outcome: '', constraints: '' }, PERSONA_ROSTER)[0]?.slug, slug);
  }
  for (const problem of ['How can I improve Google organic search rankings and SEO?', 'My Apple Search Ads CAC is high', 'How do I improve Meta ads ROAS?']) {
    assert.notEqual(detectProblemTopics(problem)[0]?.id, 'google-ads', problem);
  }
});

test('group addressing distinguishes Max Crakanthorp from the existing Max Hirsch', () => {
  const group = ['marc-louvion', slug, 'max-hirsch'].map(s => getFounder(s)!);
  for (const address of ['Hey Max Crakanthorp, review my campaign', 'Hey lifemaximised, review my campaign']) {
    assert.deepEqual(chatRespondents(address, group), [slug]);
    assert.deepEqual(callRespondents(address, group, group[0].slug), [slug]);
  }
  assert.deepEqual(chatRespondents('@lifemaximised review my campaign', group), [slug]);
});

test('Max’s prepared voice reaches both call languages and custom voice choices take precedence', async () => {
  assert.equal(mentorVoiceFor(slug).kind, 'prepared');
  for (const text of ['How should I test Google Ads?', 'Comment tester mes publicités Google ?']) {
    const payload = await fishReference(callVoiceFor(slug, undefined, text));
    assert.equal(payload.references?.[0].text, PREPARED_VOICES[slug].transcript);
    assert.ok(payload.references?.[0].audio.length && payload.references[0].audio.length > 320000);
  }
  const custom = { id: 'chosen-voice', title: 'My voice' };
  assert.deepEqual(mentorVoiceFor(slug, { [slug]: custom }), custom);
});

test('Google mechanics and evidence limits remain in the chat context, with cross-mentor referrals', () => {
  const mentor = getFounder(slug)!;
  assert.equal(mentor.mrr, null);
  assert.equal(mentor.exit, null);
  const prompt = buildChatPrompt(mentor, [{ role: 'user', content: 'Should I scale my Google Ads?' }], 'normal', [slug], null, false);
  for (const boundary of ['custom goals', 'Enhanced CPC', 'new-customer', 'self-reported', 'independent AI mentor']) assert.ok(prompt.persona.includes(boundary), boundary);
  const marc = getFounder('marc-louvion')!;
  const referral = buildChatPrompt(marc, [{ role: 'user', content: 'Who can help with Google Ads?' }], 'normal', [marc.slug], null, false);
  assert.ok(referral.persona.includes(`/chat/${slug}`));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getFounder, PERSONA_ROSTER } from '../src/lib/founders';
import { listPersonas } from '../src/lib/integrations/catalog';
import { mentorVoiceFor, callVoiceFor, PREPARED_VOICES } from '../src/lib/prepared-voices';
import { fishReference } from '../src/lib/fish-reference';
import { callRespondents, chatRespondents } from '../src/lib/call-routing';
import { detectProblemTopics, recommendMentors } from '../src/lib/problem-brief';
import { buildChatPrompt } from '../src/lib/chat-prompt';

const additions = [
  ['tyler-denk', 'beehiiv'], ['luis-von-ahn', 'Duolingo'],
  ['rahul-vohra', 'Superhuman'], ['brian-chesky', 'Airbnb'],
  ['jason-fried', 'Basecamp'], ['dharmesh-shah', 'HubSpot'],
  ['guillermo-rauch', 'Vercel'], ['tobi-lutke', 'Shopify'],
] as const;

test('all eight founder packs are discoverable by company with distinct evidence and portraits', () => {
  for (const [slug, company] of additions) {
    const mentor = getFounder(slug)!;
    assert.ok(mentor);
    assert.ok(listPersonas(company).personas.some(p => p.slug === slug), company);
    assert.ok(existsSync(new URL(`../public${mentor.avatar}`, import.meta.url)));
    assert.ok(mentor.library && mentor.library.length >= 3);
    assert.equal(new Set(mentor.library.map(d => d.url)).size, mentor.library.length);
    assert.equal(mentor.starters.length, 6);
    assert.match(mentor.bio, /Independent AI mentor/);
  }
});

test('the new founder references reach the Fish payload in both call languages and preserve custom choices', async () => {
  for (const [slug] of additions) {
    const voice = mentorVoiceFor(slug);
    assert.equal(voice.kind, 'prepared', slug);
    for (const text of ['How should I grow my app?', 'Comment améliorer mon application ?']) {
      const selected = callVoiceFor(slug, undefined, text);
      const payload = await fishReference(selected);
      assert.equal(payload.references?.[0].text, PREPARED_VOICES[slug].transcript);
      assert.ok(payload.references?.[0].audio.length && payload.references[0].audio.length > 320000);
    }
    const custom = { id: 'chosen-voice', title: 'My voice' };
    assert.deepEqual(mentorVoiceFor(slug, { [slug]: custom }), custom);
  }
});

test('group chat and voice addresses resolve the newly added names, including accents', () => {
  const people = additions.map(([slug]) => getFounder(slug)!);
  for (const mentor of people) {
    const address = `Hey ${mentor.name}, what would you do?`;
    assert.deepEqual(chatRespondents(address, people), [mentor.slug]);
    assert.deepEqual(callRespondents(address, people, people[0].slug), [mentor.slug]);
  }
  assert.deepEqual(callRespondents('Hey Tobi Lutke, what would you do?', people, people[0].slug), ['tobi-lutke']);
});

test('specific new problems recommend relevant mentors and existing mentors can refer to all eight', () => {
  for (const [problem, slug] of [
    ['How can I grow my newsletter?', 'tyler-denk'],
    ['How do I find product-market fit?', 'rahul-vohra'],
    ['How do I improve my developer tool?', 'guillermo-rauch'],
    ['What should my main metric be?', 'tobi-lutke'],
  ]) {
    const topic = detectProblemTopics(problem)[0];
    const matches = recommendMentors({ problem, topicId: topic.id, product: 'saas', team: true, stage: '', outcome: '', constraints: '' }, PERSONA_ROSTER);
    assert.equal(matches[0]?.slug, slug, problem);
    assert.equal(matches.length, 3);
  }
  const host = getFounder('marc-louvion')!;
  const prompt = buildChatPrompt(host, [{ role: 'user', content: 'Who else could help me?' }], 'normal', [host.slug], null, false);
  for (const [slug] of additions) assert.ok(prompt.persona.includes(`/chat/${slug}`), slug);
});

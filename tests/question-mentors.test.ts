import test from 'node:test';
import assert from 'node:assert/strict';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { mentorsForQuestion, questionText } from '../src/lib/question-mentors';
import { detectProblemTopics } from '../src/lib/problem-brief';

const slugs = (text: string, excluded: string[] = [], limit?: number) => mentorsForQuestion(text, PERSONA_ROSTER, excluded, undefined, limit).map(match => match.persona.slug);

test('a typed question suggests the mentors of its topic, with a reason for each', () => {
  const question = 'People leave during onboarding and almost nobody reaches the paywall';
  const topic = detectProblemTopics(question)[0];
  const matches = mentorsForQuestion(question, PERSONA_ROSTER, []);
  assert.ok(matches.length > 0 && matches.length <= 3);
  assert.ok(matches.some(match => topic.mentors.some(m => m.slug === match.persona.slug)));
  for (const match of matches) assert.ok(match.reason.trim());
});

test('the host and mentors already in the chat are never suggested, and the list refills from the topic', () => {
  const question = 'How do I improve my Apple Search Ads keywords and bids?';
  const first = slugs(question);
  assert.ok(first.length > 0);
  const without = slugs(question, [first[0]]);
  assert.ok(!without.includes(first[0]));
  assert.ok(without.length > 0);
});

test('too short, empty or topic-less drafts suggest nobody, and the limit is respected', () => {
  assert.deepEqual(slugs(''), []);
  assert.deepEqual(slugs('hi there'), []);
  assert.deepEqual(slugs('qwerty asdf zxcv uiop hjkl'), []);
  assert.equal(slugs('How can I get more installs from TikTok UGC creators?', [], 1).length, 1);
  assert.deepEqual(slugs('How can I get more installs from TikTok UGC creators?', [], 0), []);
});

test('mentions, quotes and links do not decide the topic', () => {
  assert.equal(questionText('@marc-louvion  what about "paywall" https://example.com/onboarding ?'), 'what about ?');
  assert.deepEqual(slugs('@adapty @jake-mor thoughts?'), []);
});

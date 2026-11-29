import test from 'node:test';
import assert from 'node:assert/strict';
import { PERSONA_ROSTER, reportPublisher } from '../src/lib/founders';
import { homeMentorsForQuestion, mentorsForQuestion, questionText } from '../src/lib/question-mentors';
import { HOME_EXAMPLES } from '../src/lib/home-examples';
import { detectProblemTopics } from '../src/lib/problem-brief';

const slugs = (text: string, excluded: string[] = [], limit?: number) => mentorsForQuestion(text, PERSONA_ROSTER, excluded, undefined, limit).map(match => match.persona.slug);

test('the homepage suggests people for a generic paywall and at most one analyst from a named publisher', () => {
  const roster = PERSONA_ROSTER.map(person => ({ slug: person.slug, publisher: reportPublisher(person) }));
  const example = HOME_EXAMPLES.find(item => item.id === 'paywall')!;
  const team = (text: string) => homeMentorsForQuestion(text, roster, 3).map(match => match.persona.slug);
  assert.deepEqual(team(example.question), example.mentors.map(person => person.slug));
  for (const text of [example.question, 'Roast my paywall: ' + example.question, 'Improve my subscription onboarding', 'Adaptyness: review my paywall']) {
    assert.ok(team(text).length > 0);
    assert.ok(team(text).every(slug => !slug.startsWith('adapty')));
  }
  const explicit = team('With ADAPTY, ' + example.question);
  assert.equal(explicit.length, 3);
  assert.equal(explicit.filter(slug => slug.startsWith('adapty')).length, 1);
});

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

test('posting from one country to reach viewers elsewhere matches social distribution mentors in French and English', () => {
  for (const question of [
    'Je poste en France sur Instagram ou TikTok sur un compte créé en France. Si je parle en anglais, est-ce que ça va être montré à des Américains ?',
    'If I post from Spain on TikTok and Instagram, will the video reach viewers in Mexico?',
  ]) {
    const team = slugs(question);
    assert.equal(team[0], 'karol-zdebel');
    assert.ok(team.includes('adam-mosseri'));
  }
  assert.ok(!slugs('My YouTube channel has viewers abroad. How do I improve retention?').includes('karol-zdebel'));
});

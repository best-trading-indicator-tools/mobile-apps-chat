import assert from 'node:assert/strict';
import test from 'node:test';
import { alwaysReview, complexQuestion, replyEffort } from '../src/lib/reply-effort';

const user = (content: string, extra = {}) => ({ role: 'user' as const, content, ...extra });
const image = { name: 'paywall.png', mediaType: 'image/png', data: 'x' } as never;

test('pictures and video always get at least medium effort, in chat and in calls', () => {
  for (const voice of [false, true]) {
    assert.equal(replyEffort({ modeEffort: 'low', voice, messages: [user('thoughts?', { images: [image] })] }), 'medium');
    assert.equal(replyEffort({ modeEffort: 'low', voice, messages: [user('and this?', { video: { name: 'ad.mp4' } as never })] }), 'medium');
  }
  // A picture sent earlier is resent with the conversation, so later turns still read it.
  assert.equal(replyEffort({ modeEffort: 'low', voice: false, messages: [user('look', { images: [image] }), { role: 'assistant', content: 'ok' }, user('and the button?')] }), 'medium');
});

test('simple questions stay fast, complex ones and Deep dive get medium', () => {
  assert.equal(replyEffort({ modeEffort: 'low', voice: false, messages: [user('thanks, that helps')] }), 'low');
  assert.equal(replyEffort({ modeEffort: 'low', voice: false, messages: [user('what is a good hook?')] }), 'low');
  assert.equal(replyEffort({ modeEffort: 'medium', voice: false, messages: [user('hi')] }), 'medium');
  assert.equal(replyEffort({ modeEffort: 'low', voice: true, messages: [user('give me a full pricing strategy?')] }), 'low');
  for (const question of [
    'Give me a launch plan for my app', 'Compare TikTok vs Meta ads for me', 'What should my CAC be?',
    'Fais-moi une stratégie étape par étape', 'Est-ce que je devrais baisser mes tarifs ?',
    'Is it worth it? Or should I wait?', 'I pay $2 per install, convert 4% and charge $39 a year',
  ]) assert.ok(complexQuestion(question), question);
  for (const question of ['thanks!', 'what do you think of my hook?', 'planet names', 'cool, love it']) assert.ok(!complexQuestion(question), question);
});

test('the model review runs for calls and medium replies only', () => {
  assert.equal(alwaysReview('low', false), false);
  assert.equal(alwaysReview('medium', false), true);
  assert.equal(alwaysReview('low', true), true);
});

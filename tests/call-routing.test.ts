import test from 'node:test';
import assert from 'node:assert/strict';
import { callRespondents } from '../src/lib/call-routing';
import { getFounder } from '../src/lib/founders';
const people = ['marc-louvion', 'julia-pintar', 'david-park'].map(slug => getFounder(slug)!);

test('voice calls keep one focused mentor unless explicitly addressed to someone else', () => {
  assert.deepEqual(callRespondents('How do I get customers?', people, 'marc-louvion'), ['marc-louvion']);
  assert.deepEqual(callRespondents('And my pricing?', people, 'julia-pintar'), ['julia-pintar']);
  assert.deepEqual(callRespondents('Julia, how should I choose creators?', people, 'marc-louvion'), ['julia-pintar']);
  assert.deepEqual(callRespondents('Julia comment choisir mes créateurs ?', people, 'marc-louvion'), ['julia-pintar']);
  assert.deepEqual(callRespondents('What do you think, David?', people, 'marc-louvion'), ['david-park']);
  assert.deepEqual(callRespondents('What do you think David?', people, 'marc-louvion'), ['david-park']);
  assert.deepEqual(callRespondents('Marc Lou, ton avis ?', people, 'julia-pintar'), ['marc-louvion']);
  assert.deepEqual(callRespondents('I read Julia’s post about creators.', people, 'marc-louvion'), ['marc-louvion']);
  assert.deepEqual(callRespondents('My team wants to launch tomorrow.', people, 'julia-pintar'), ['julia-pintar']);
  assert.deepEqual(callRespondents('Pieter, what do you think?', people, 'julia-pintar'), ['julia-pintar']);
});

test('explicit team requests work in English and French and button selection overrides speech routing', () => {
  const all = people.map(person => person.slug);
  for (const question of ['Whole team, review this.', 'Hey, guys. What is your advice?', 'Everyone, your thoughts?', 'I want to hear from everyone.', 'What do you all think?', 'Toute l’équipe, votre avis ?', 'Vous trois, que changeriez-vous ?', 'Je veux l’avis de toute l’équipe.']) {
    assert.deepEqual(callRespondents(question, people, 'marc-louvion'), all, question);
  }
  assert.deepEqual(callRespondents('Do not ask the whole team, just help me.', people, 'julia-pintar'), ['julia-pintar']);
  assert.deepEqual(callRespondents('Everyone uses a different tool at my company.', people, 'julia-pintar'), ['julia-pintar']);
  assert.deepEqual(callRespondents('My question', people, 'marc-louvion', 'team'), all);
  assert.deepEqual(callRespondents('My question', people, 'marc-louvion', 'david-park'), ['david-park']);
});

test('the reported Mark follow-up routes to Marc without capturing casual or ambiguous mentions', () => {
  const team = ['alex-slater', 'marc-louvion'].map(slug => getFounder(slug)!);
  for (const text of ['Same question for you, Mark.', 'Same question for you Mark.', 'Mark, what would you do?', 'Question for Marc.']) {
    assert.deepEqual(callRespondents(text, team, 'alex-slater'), ['marc-louvion'], text);
  }
  assert.deepEqual(callRespondents('Mark the launch date in my calendar.', team, 'alex-slater'), ['alex-slater']);
  assert.deepEqual(callRespondents('I read Mark’s post.', team, 'alex-slater'), ['alex-slater']);
  assert.deepEqual(callRespondents('Guys at work use it.', team, 'alex-slater'), ['alex-slater']);
  assert.deepEqual(callRespondents('Mark, what would you do?', [...team, { slug: 'mark-test', name: 'Mark Test', handle: '' }], 'alex-slater'), ['mark-test']);
});

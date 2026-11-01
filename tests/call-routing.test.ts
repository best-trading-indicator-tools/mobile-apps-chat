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

test('explicit team requests work in English and French and the selector supplies the default', () => {
  const all = people.map(person => person.slug);
  for (const question of ['Whole team, review this.', 'Hey, guys. What is your advice?', 'Everyone, your thoughts?', 'I want to hear from everyone.', 'What do you all think?', 'Toute l’équipe, votre avis ?', 'Vous trois, que changeriez-vous ?', 'Je veux l’avis de toute l’équipe.']) {
    assert.deepEqual(callRespondents(question, people, 'marc-louvion'), all, question);
  }
  assert.deepEqual(callRespondents('Do not ask the whole team, just help me.', people, 'julia-pintar'), ['julia-pintar']);
  assert.deepEqual(callRespondents('Everyone uses a different tool at my company.', people, 'julia-pintar'), ['julia-pintar']);
  assert.deepEqual(callRespondents('My question', people, 'marc-louvion', 'team'), all);
  assert.deepEqual(callRespondents('My question', people, 'marc-louvion', 'david-park'), ['david-park']);
});

test('named addresses override Whole team and portrait selection in spoken order', () => {
  const team = ['alex-slater', 'marc-louvion', 'julia-pintar'].map(slug => getFounder(slug)!);
  for (const recipient of ['auto', 'team', 'julia-pintar']) {
    assert.deepEqual(callRespondents('Hey Marc, what do you think of this?', team, 'alex-slater', recipient), ['marc-louvion']);
    assert.deepEqual(callRespondents('Hey Marc and Alex, what do you think of this?', team, 'alex-slater', recipient), ['marc-louvion', 'alex-slater']);
  }
  for (const text of [
    'Hey, Mark and Alex. What do you think?',
    'Marc Louvion then Alex Slater, your take?',
    'Hey @marc-louvion & @alex-slater, can you help?',
    'Same question for Marc and Alex.',
    'What do you think, Marc and Alex?',
    'Salut Marc et Alex, que pensez-vous de mon idée ?',
    'Marc puis Alex, votre avis ?',
    'Hey Marc and Alex and Marc, what do you think?',
  ]) assert.deepEqual(callRespondents(text, team, 'julia-pintar', 'team'), ['marc-louvion', 'alex-slater'], text);
  assert.deepEqual(callRespondents('Hey Julia, Marc, and Alex, can you help?', team, 'alex-slater'), ['julia-pintar', 'marc-louvion', 'alex-slater']);
  assert.deepEqual(callRespondents('Alex and Marc, what do you think?', team, 'julia-pintar'), ['alex-slater', 'marc-louvion']);
});

test('names in the question topic do not add speakers and ambiguous first names are not guessed', () => {
  const team = ['alex-slater', 'marc-louvion', 'julia-pintar'].map(slug => getFounder(slug)!);
  assert.deepEqual(callRespondents('Hey Marc, what do you think of Alex’s app?', team, 'alex-slater', 'team'), ['marc-louvion']);
  for (const text of ['What do you think of Marc and Alex’s launch?', 'I watched Marc and Alex talk about pricing.', 'Marc and Alex built successful apps.']) {
    assert.deepEqual(callRespondents(text, team, 'julia-pintar'), ['julia-pintar'], text);
    assert.deepEqual(callRespondents(text, team, 'julia-pintar', 'team'), team.map(p => p.slug), text);
  }
  const ambiguous = [...team, getFounder('alex-vech')!];
  assert.deepEqual(callRespondents('Hey Alex, what do you think?', ambiguous, 'marc-louvion'), ['marc-louvion']);
  assert.deepEqual(callRespondents('Alex Vech and Alex Slater, what do you think?', ambiguous, 'marc-louvion'), ['alex-vech', 'alex-slater']);
  assert.deepEqual(callRespondents('Hey Pieter, what do you think?', team, 'marc-louvion'), ['marc-louvion']);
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

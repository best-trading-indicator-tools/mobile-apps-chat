import test from 'node:test';
import assert from 'node:assert/strict';
import { HANDOFF_ASSISTANTS, freeToolsFor, handoffPrompt } from '../src/lib/no-ai-handoff';

test('the handoff prompt names every mentor, links their research and carries the question', () => {
  const prompt = handoffPrompt([{ name: 'Ana', slug: 'ana' }, { name: 'Bo', slug: 'bo' }], '  How do I price my app?  ');
  assert.match(prompt, /Answer like Ana and Bo would/);
  assert.match(prompt, /not the real persons/);
  assert.match(handoffPrompt([{ name: 'A', slug: 'a' }, { name: 'B', slug: 'b' }, { name: 'C', slug: 'c' }], 'q'), /Answer like A, B and C would/);
  assert.match(prompt, /gimmethesauce\.com\/chat\/ana , https:\/\/gimmethesauce\.com\/chat\/bo/);
  assert.match(prompt, /My question: How do I price my app\?$/);
  assert.equal(handoffPrompt([{ name: 'A', slug: 'a' }], 'x'.repeat(5000)).split('My question: ')[1].length, 1800);
  assert.match(handoffPrompt([{ name: 'A', slug: 'a' }], 'look', true), /attach my screenshots/);
});

test('assistant links open a prefilled chat', () => {
  const [claude, chatgpt] = HANDOFF_ASSISTANTS;
  assert.equal(chatgpt.href('a b&c'), 'https://chatgpt.com/?q=a%20b%26c');
  assert.equal(claude.href('hi'), 'https://claude.ai/new?q=hi');
});

test('a free tool shows only when it clearly fits the question and the product', () => {
  const pick = (q: string, type?: 'mobile' | 'saas' | 'both') => freeToolsFor(q, type).map(t => t.href);
  assert.deepEqual(pick('My app paywall converts at 3%'), ['/tools/paywall-roast']);
  assert.deepEqual(pick('My paywall converts at 2%, is that bad?', 'mobile'), ['/tools/paywall-roast']);
  assert.deepEqual(pick('https://apps.apple.com/app/id1'), ['/tools/app-store-roast']);
  assert.deepEqual(pick('Our iOS D7 retention is 9%'), ['/tools/retention-doctor']);
  // No product saved and no app words: a mobile-app roast would be a guess.
  assert.deepEqual(pick('My paywall converts at 2%, is that bad?'), []);
  // SaaS and personal brand questions never get the mobile app tools.
  assert.deepEqual(pick('My SaaS paywall converts at 2%'), []);
  assert.deepEqual(pick('How should I handle onboarding?', 'saas'), []);
  assert.deepEqual(pick('How do I grow my personal brand on X?'), []);
  assert.deepEqual(pick('How do I get my first 10 customers with no audience?'), []);
  assert.deepEqual(pick('Should I build a newsletter to generate leads at a better rate?'), []);
  // Tools that work for any product still show for SaaS.
  assert.deepEqual(pick('Should I price my SaaS at $19 monthly or $190 yearly?'), ['/tools/subscription-pricing']);
  assert.deepEqual(pick('Only 4% of free trials convert to paid', 'saas'), ['/tools/trial-to-paid']);
  assert.deepEqual(pick('My TikTok hook gets no views, what should I change?'), ['/tools/hook-roast']);
});

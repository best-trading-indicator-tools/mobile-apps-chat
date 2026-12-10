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
  const [chatgpt, claude] = HANDOFF_ASSISTANTS;
  assert.equal(chatgpt.href('a b&c'), 'https://chatgpt.com/?q=a%20b%26c');
  assert.equal(claude.href('hi'), 'https://claude.ai/new?q=hi');
});

test('free tools match the question and fall back to the benchmark checker', () => {
  assert.deepEqual(freeToolsFor('My paywall converts at 3%').map(t => t.href), ['/tools/paywall-roast', '/benchmarks/check']);
  assert.deepEqual(freeToolsFor('https://apps.apple.com/app/id1').map(t => t.href), ['/tools/app-store-roast']);
  assert.deepEqual(freeToolsFor('what should I build next?').map(t => t.href), ['/benchmarks/check']);
});

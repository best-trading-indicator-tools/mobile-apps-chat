import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { HistoryMessage as Message } from '../src/lib/chat-history';
import { canShowSponsor, claimSponsor, completedSponsorRounds, emptySponsorLedger, readSponsorLedger, recordSponsorProgress, SPONSOR_DAY, SPONSOR_TIME_GAP } from '../src/lib/sponsor-placement';
import { SPONSOR_EMAIL, SPONSOR_REQUEST_URL } from '../src/lib/sponsorship';

const turn = (mentors = 1, status: Message['replyStatus'] = 'complete'): Message[] => [
  { role: 'user', content: 'Help my app grow.' },
  ...Array.from({ length: mentors }, () => ({ role: 'assistant' as const, content: 'A useful answer.', replyStatus: status })),
];

test('a three-mentor round counts once and must fully finish', () => {
  assert.equal(completedSponsorRounds(turn(3)), 1);
  for (const status of ['queued', 'pending', 'error', 'stopped'] as const) {
    const messages = turn(3); messages[3].replyStatus = status;
    assert.equal(completedSponsorRounds(messages), 0);
  }
  assert.equal(completedSponsorRounds([{ role: 'assistant', content: 'Orphan reply' }, ...turn(3), ...turn()]), 2);
  assert.equal(completedSponsorRounds([{ role: 'user', content: 'Question' }]), 0);
  assert.equal(completedSponsorRounds([{ role: 'user', content: 'Question' }, { role: 'assistant', content: '' }]), 0);
  assert.equal(completedSponsorRounds([{ role: 'user', content: 'Legacy' }, { role: 'assistant', content: 'Saved answer' }]), 1);
});

test('saved history, replayed progress and reopening a chat do not count twice', () => {
  const s = emptySponsorLedger();
  assert.equal(recordSponsorProgress(s, 'chat:a', 5, 5, 1000), 0);
  assert.equal(recordSponsorProgress(s, 'chat:a', 5, 6, 1001), 1);
  assert.equal(recordSponsorProgress(s, 'chat:a', 0, 6, 1002), 0);
  assert.equal(recordSponsorProgress(s, 'chat:a', 6, 6, 1003), 0);
  assert.equal(recordSponsorProgress(s, 'chat:b', 0, 2, 1004), 2);
  assert.equal(s.rounds, 3);
});

test('first placement waits for six completed rounds, then enforces both gaps', () => {
  const s = emptySponsorLedger(); const now = 10_000;
  s.rounds = 5; assert.equal(claimSponsor(s, 'first', now), false);
  s.rounds = 6; assert.equal(claimSponsor(s, 'first', now), true);
  s.rounds = 15; assert.equal(canShowSponsor(s, 'second', now + SPONSOR_TIME_GAP), false);
  s.rounds = 16; assert.equal(canShowSponsor(s, 'second', now + SPONSOR_TIME_GAP - 1), false);
  assert.equal(claimSponsor(s, 'second', now + SPONSOR_TIME_GAP), true);
});

test('same brand appears once and all brands combined at most twice per rolling day', () => {
  const s = emptySponsorLedger(); const now = 10_000;
  s.rounds = 6; assert.equal(claimSponsor(s, 'first', now), true);
  s.rounds = 16;
  assert.equal(claimSponsor(s, 'first', now + SPONSOR_TIME_GAP), false);
  assert.equal(claimSponsor(s, 'second', now + SPONSOR_TIME_GAP), true);
  s.rounds = 26;
  assert.equal(claimSponsor(s, 'third', now + SPONSOR_TIME_GAP * 2), false);
  assert.equal(claimSponsor(s, 'first', now + SPONSOR_DAY - 1), false);
  assert.equal(claimSponsor(s, 'first', now + SPONSOR_DAY), true);
  assert.equal(canShowSponsor(s, 'third', now - 1), false);
});

test('frequency limits survive reloads and invalid storage fails closed', () => {
  const s = emptySponsorLedger(); s.rounds = 6; claimSponsor(s, 'house', 1000);
  const loaded = readSponsorLedger(JSON.stringify(s));
  assert.ok(loaded);
  loaded.rounds = 16;
  assert.equal(canShowSponsor(loaded, 'house', 1000 + SPONSOR_TIME_GAP), false);
  for (const value of ['broken', 'null', '{}', '{"version":2}', JSON.stringify({ ...s, rounds: -1 }), JSON.stringify({ ...s, placements: [{ brand: 'x', at: 0, round: 100 }] })]) assert.equal(readSponsorLedger(value), null);
  assert.deepEqual(readSponsorLedger(null), emptySponsorLedger());
});

test('progress storage is bounded and pruned chats establish a fresh baseline', () => {
  const s = emptySponsorLedger();
  for (let i = 0; i < 80; i++) recordSponsorProgress(s, `chat:${i}`, 0, 1, i);
  assert.equal(Object.keys(s.progress).length, 64);
  const total = s.rounds;
  assert.equal(recordSponsorProgress(s, 'chat:0', 1, 1, 100), 0);
  assert.equal(s.rounds, total);
});

test('request CTA addresses the approved public email with price and approval context', () => {
  const url = new URL(SPONSOR_REQUEST_URL);
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, SPONSOR_EMAIL);
  assert.match(url.searchParams.get('body')!, /US\$399\/month/);
  assert.match(url.searchParams.get('body')!, /before sending checkout/);
});

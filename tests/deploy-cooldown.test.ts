import test from 'node:test';
import assert from 'node:assert/strict';
import { COOLDOWN_MINUTES, pushDecision, scheduleDecision } from '../scripts/deploy-cooldown.mjs';

const now = Date.UTC(2026, 11, 10, 12);
const minutes = (n: number) => now - n * 60_000;

test('a push waits while production is younger than the cooldown', () => {
  assert.equal(pushDecision({ productionCreatedAt: minutes(30), now, message: 'Scout note' }), true);
  assert.equal(pushDecision({ productionCreatedAt: minutes(COOLDOWN_MINUTES + 1), now, message: 'Scout note' }), false);
});

test('[deploy now] and missing data always deploy', () => {
  assert.equal(pushDecision({ productionCreatedAt: minutes(5), now, message: 'Fix checkout [deploy now]' }), false);
  assert.equal(pushDecision({ productionCreatedAt: Number.NaN, now, message: '' }), false);
});

test('the schedule deploys only what production lacks', () => {
  const paths = ['content/knowledge/**'];
  assert.equal(scheduleDecision({ productionSha: 'abc', head: 'abc', changed: [], paths }), true);
  assert.equal(scheduleDecision({ productionSha: 'abc', head: 'def', changed: ['src/app/page.tsx'], paths }), false);
  assert.equal(scheduleDecision({ productionSha: 'abc', head: 'def', changed: ['docs/a.md'], paths }), true);
  assert.equal(scheduleDecision({ productionSha: 'abc', head: 'def', changed: ['content/knowledge/x.md'], paths }), true);
  assert.equal(scheduleDecision({ productionSha: 'abc', head: 'def', changed: [], paths }), false);
  assert.equal(scheduleDecision({ productionSha: undefined, head: 'def', changed: [], paths }), false);
});

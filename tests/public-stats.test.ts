import test from 'node:test';
import assert from 'node:assert/strict';
import { activityWindow, periodTotals, type StatsSnapshot } from '../src/lib/public-stats';

const report: StatsSnapshot = { since: '2026-12-30', updatedAt: '2027-01-04T00:15:00Z', days: [
  { date: '2026-12-30', starts: 4, mentors: { alice: 6 } },
  { date: '2027-01-03', starts: 7, mentors: { bob: 9 } },
  { date: '2027-01-04', starts: 2, mentors: { bob: 1, alice: 1 } },
] };

test('calendar totals reset at UTC midnight, Monday, and the start of the month', () => {
  assert.deepEqual(periodTotals(report), [2, 2, 9]);
});

test('buckets include quiet days, clip at coverage boundaries and preserve the same totals', () => {
  const daily = activityWindow(report, 'Daily');
  assert.deepEqual(daily.bins.map(b => b.starts), [4, 0, 0, 0, 7, 2]);
  assert.equal(daily.messages, 17);
  assert.equal(daily.mentors.get('bob'), 10);
  assert.deepEqual(activityWindow(report, 'Weekly').bins, [
    { key: '2026-12-28', from: '2026-12-30', to: '2027-01-03', starts: 11 },
    { key: '2027-01-04', from: '2027-01-04', to: '2027-01-04', starts: 2 },
  ]);
  assert.deepEqual(activityWindow(report, 'Monthly').bins.map(b => b.starts), [4,9]);
});

test('each window filters mentor usage and starts over the same dates', () => {
  const extended = { ...report, since: '2026-01-01', days: [
    { date: '2026-01-04', starts: 9, mentors: { early: 10 } },
    { date: '2026-09-01', starts: 6, mentors: { middle: 7 } }, ...report.days,
  ] };
  assert.equal(activityWindow(extended, 'Daily').bins.length, 14);
  assert.equal(activityWindow(extended, 'Weekly').bins.length, 12);
  const monthly = activityWindow(extended, 'Monthly');
  assert.equal(monthly.bins.length, 12);
  assert.equal(monthly.mentors.has('early'), false);
  assert.equal(monthly.mentors.get('middle'), 7);
  assert.equal(activityWindow(extended, 'Weekly').mentors.has('middle'), false);
});

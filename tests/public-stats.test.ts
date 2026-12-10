import test from 'node:test';
import assert from 'node:assert/strict';
import { activityWindow, periodTotals, mentorTrends, reportDetails, mentorQuestionCounts, type StatsSnapshot } from '../src/lib/public-stats';

const report: StatsSnapshot = { since: '2026-12-30', updatedAt: '2027-01-04T00:15:00Z', days: [
  { date: '2026-12-30', starts: 4, mentors: { alice: 6 } },
  { date: '2027-01-03', starts: 7, mentors: { bob: 9 } },
  { date: '2027-01-04', starts: 2, mentors: { bob: 1, alice: 1 } },
] };

test('totals cover the last complete UTC day, its week and its month, not the refresh day', () => {
  assert.deepEqual(periodTotals(report), [7, 11, 7]);
  assert.deepEqual(periodTotals({ ...report, updatedAt: '2027-01-05T00:15:00Z' }), [2, 2, 9]);
});

test('buckets include quiet days, clip at coverage boundaries and preserve the same totals', () => {
  const daily = activityWindow(report, 'Daily');
  assert.deepEqual(daily.bins.map(b => b.starts), [4, 0, 0, 0, 7]);
  assert.equal(daily.end, '2027-01-03');
  assert.equal(daily.messages, 15);
  assert.equal(daily.mentors.get('bob'), 9);
  assert.deepEqual(activityWindow(report, 'Weekly').bins, [
    { key: '2026-12-28', from: '2026-12-30', to: '2027-01-03', starts: 11 },
  ]);
  assert.deepEqual(activityWindow(report, 'Monthly').bins.map(b => b.starts), [4,7]);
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

test('mentor trends use two completed seven-day periods, skip partial launch day and preserve missing coverage', () => {
  const snapshot = { since: '2026-10-30', updatedAt: '2026-11-14T03:00:00Z', days: [
    { date: '2026-10-31', starts: 1, mentors: { alice: 3 } },
    { date: '2026-11-13', starts: 1, mentors: { alice: 7 } },
    { date: '2026-11-14', starts: 1, mentors: { alice: 101 } },
  ] };
  const report = mentorTrends(snapshot, ['alice']);
  assert.equal(report.readyOn, '2026-11-14');
  assert.equal(report.rising[0][1].gain, 4);
  assert.deepEqual(report.trends.get('alice')?.recent, [0,0,0,0,0,0,7]);
  const early = mentorTrends({ ...snapshot, updatedAt: '2026-11-03T03:00:00Z' }, ['alice']);
  assert.equal(early.rising.length, 0);
  assert.deepEqual(early.trends.get('alice')?.recent, [null,null,null,0,3,0,0]);
});

test('each question counts once regardless of the number of mentors asked', () => {
  assert.deepEqual(mentorQuestionCounts({1:48,3:3,5:1}), {total:52,solo:48,multiple:4,groups:[['3',3],['5',1]]});
  assert.deepEqual(mentorQuestionCounts({3:1}), {total:1,solo:0,multiple:1,groups:[['3',1]]});
  assert.deepEqual(mentorQuestionCounts({1:7}), {total:7,solo:7,multiple:0,groups:[]});
  assert.deepEqual(mentorQuestionCounts({}), {total:0,solo:0,multiple:0,groups:[]});
});

test('follow-ups stay with their start date at midnight and only complete cohorts are ranked', () => {
  const snapshot: StatsSnapshot = { since:'2026-11-03', updatedAt:'2026-11-06T08:00:00Z', days:[
    {date:'2026-11-03', starts:2, mentors:{}, cohorts:{alice:5}, nextDay:{alice:5}},
    {date:'2026-11-04', starts:30, mentors:{}, cohorts:{alice:20,bob:8}, sameDay:{alice:3,bob:2}, nextDay:{alice:1}, pairs:{'alice|bob':2}, sizes:{2:2}, modes:{deep:4}},
    {date:'2026-11-05', starts:2, mentors:{}, cohorts:{alice:2}, nextDay:{alice:4}, sameDay:{alice:2}},
  ] };
  const details = reportDetails(snapshot,'2026-11-04','2026-11-06');
  assert.equal(details.chats,28);
  assert.equal(details.pending,2);
  assert.equal(details.followed,9);
  assert.deepEqual(details.eligible,[{slug:'alice', chats:20, followed:7}]);
  assert.deepEqual(details.pairs,{'alice|bob':2});
  assert.equal(reportDetails(snapshot,'2026-11-03','2026-11-03').followed,1);
});

test('MCP tool calls and assistant sessions add up over the report window only', () => {
  const snap: StatsSnapshot = { ...report, days: [
    { date: '2026-12-30', starts: 0, mentors: {}, tools: { find_mentors: 2 }, hosts: { claude: 1 } },
    { date: '2027-01-03', starts: 0, mentors: {}, tools: { find_mentors: 1, search_sources: 4 }, hosts: { chatgpt: 2, claude: 1 } },
    { date: '2027-01-04', starts: 0, mentors: {}, tools: { search_sources: 9 } },
  ] };
  const details = reportDetails(snap, '2026-12-30', '2027-01-03');
  assert.deepEqual(details.tools, { find_mentors: 3, search_sources: 4 });
  assert.deepEqual(details.hosts, { claude: 2, chatgpt: 2 });
});

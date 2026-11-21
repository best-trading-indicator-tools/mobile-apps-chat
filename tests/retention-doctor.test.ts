import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import raw from '../content/research/retention-benchmarks.json';
import { retentionReference } from '../src/lib/retention/data';
import { benchmarkFor, CATEGORIES, diagnoseRetention, GAME_GENRES, type RetentionInput } from '../src/lib/retention/diagnose';
import { STAGE_ADVICE } from '../src/lib/retention/advice';
import { diagnoseRetentionTool } from '../src/lib/retention/tool';
import { GROWTH_TOOLS } from '../src/lib/growth-tools';

const ref = retentionReference();
const base: RetentionInput = { category: 'games', platform: 'all', definition: 'classic', d1: 22, d7: 4, d30: 0.74, subscription: false };

test('benchmark file: every source is dated, linked and states its definition and limits', () => {
  for (const [id, s] of Object.entries(raw.sources)) {
    assert.match(s.url, /^https:\/\//, id);
    assert.match(s.publishedAt, /^\d{4}-\d{2}-\d{2}$/, id);
    assert.match(s.checkedAt, /^\d{4}-\d{2}-\d{2}$/, id);
    for (const k of ['dataPeriod', 'sample', 'statistic', 'definition', 'limits'] as const) assert.ok(s[k].length > 5, `${id} ${k}`);
  }
  assert.deepEqual(Object.keys(raw.sources['appsflyer-gaming-q3-2026'].usRows).sort(), [...GAME_GENRES].sort());
  for (const day of ['d1', 'd7', 'd30'] as const) {
    const q = raw.sources['gameanalytics-2026'].percentiles[day];
    assert.ok(q.p25.high <= q.p50.low && q.p50.high <= q.p75.low, `${day} quartiles ordered`);
  }
});

test('benchmark lookup: games use GameAnalytics quartiles, other apps Adjust, with labeled fallbacks', () => {
  const g = benchmarkFor('d1', base, ref);
  assert.equal(g.bench?.sourceId, 'gameanalytics-2026');
  assert.equal(g.bench?.value, 22);
  assert.deepEqual(g.bench?.band, { low: (12.45 + 13.42) / 2, high: 30 });
  const fit = benchmarkFor('d1', { category: 'health-fitness', platform: 'ios' }, ref);
  assert.equal(fit.bench?.value, 27); assert.equal(fit.bench?.fallback, undefined);
  const fit30 = benchmarkFor('d30', { category: 'health-fitness', platform: 'ios' }, ref);
  assert.equal(fit30.bench?.value, 8); assert.match(fit30.bench!.fallback!, /No published day 30 figure for Health & Fitness/);
  const edu = benchmarkFor('d1', { category: 'education', platform: 'android' }, ref);
  assert.equal(edu.bench?.value, 24); assert.match(edu.bench!.fallback!, /all-vertical median/);
  assert.equal(benchmarkFor('d60', base, ref).bench, undefined);
  assert.equal(benchmarkFor('d90', { category: 'finance', platform: 'all' }, ref).bench, undefined);
  for (const c of CATEGORIES) assert.ok(benchmarkFor('d1', { category: c.id, platform: 'all' }, ref).bench, c.id);
});

test('subscription benchmarks come from the same Adapty tables as /benchmarks', () => {
  assert.deepEqual(ref.trialToPaid['Health & Fitness'].All, { median: 28.1, p25: 17.3, p75: 40.8, p90: 53.6 });
  assert.equal(ref.cancel24h['Health & Fitness'], 31);
  assert.equal(ref.cancel24h['All categories'], 44.1);
  assert.equal(ref.firstRenewal, 59.2);
});

test('definition mismatch: rolling retention is refused, never compared or scored', () => {
  const d = diagnoseRetention({ ...base, definition: 'rolling', d1: 40, d7: 25, d30: 15 }, ref);
  assert.equal(d.comparable, false);
  assert.match(d.refusal!, /rolling/);
  assert.ok(d.points.every(p => p.verdict === 'not-comparable' && !p.bench));
  assert.equal(d.score, null);
  assert.equal(d.leaks.length, 0);
  assert.equal(d.context.length, 0);
  // Subscription metrics don't depend on the retention definition, so they are still compared.
  const s = diagnoseRetention({ ...base, category: 'education', definition: 'rolling', subscription: true, trialToPaid: 15 }, ref);
  assert.equal(s.subscription[0].id, 'trial-to-paid');
  assert.deepEqual(s.leaks.map(l => l.stage), ['trial']);
  assert.deepEqual(diagnoseRetention({ ...base, definition: 'rolling', d7: 30 }, ref).errors.length, 1);
});

test('leak diagnosis: weak D1 points to the first session', () => {
  const d = diagnoseRetention({ ...base, d1: 12, d7: 2.2, d30: 0.4 }, ref);
  assert.equal(d.leaks[0].stage, 'first-session');
  assert.equal(d.tests[0].stage, 'first-session');
  assert.equal(d.tests[0].status, 'leak');
  assert.equal(d.points[0].verdict, 'bottom');
  assert.match(d.headline, /^Your biggest leak is first session/);
});

test('leak diagnosis: fine D1 with a steep D7 → D30 points to the habit', () => {
  const d = diagnoseRetention({ category: 'health-fitness', platform: 'ios', definition: 'classic', d1: 32, d7: 14, d30: 3, subscription: false }, ref);
  assert.equal(d.points[0].verdict, 'above');
  assert.equal(d.leaks[0].stage, 'habit');
  assert.deepEqual(d.tests.map(t => t.rank), [1, 2, 3]);
  assert.match(d.tests[0].why, /21% of your D7 users still there on D30 vs 57%/);
});

test('leak diagnosis: subscription trial and renewal leaks are found and ranked', () => {
  const d = diagnoseRetention({ category: 'health-fitness', platform: 'all', definition: 'classic', d1: 28, d7: 13, d30: 7, subscription: true, region: 'US', trialToPaid: 12, trialCancel24h: 60, firstRenewal: 55 }, ref);
  assert.equal(d.leaks[0].stage, 'trial');
  const trial = d.subscription.find(s => s.id === 'trial-to-paid')!;
  assert.equal(trial.value, 33.3); assert.equal(trial.verdict, 'bottom');
  assert.equal(d.subscription.find(s => s.id === 'cancel-24h')!.verdict, 'below');
  assert.equal(d.subscription.find(s => s.id === 'first-renewal')!.verdict, 'around');
  assert.ok(d.chatBrief.length <= 600 && d.chatBrief.endsWith('what am I missing?'));
});

test('a healthy curve has no leak and scores near the median', () => {
  const d = diagnoseRetention(base, ref);
  assert.ok(d.tests.every(t => t.status === 'watch'));
  assert.match(d.headline, /^No (clear )?leak/);
  assert.ok(d.score! >= 45 && d.score! <= 55, String(d.score));
});

test('games show the closer AppsFlyer genre row as context, never averaged in', () => {
  const d = diagnoseRetention({ ...base, genre: 'Puzzle', platform: 'ios', d1: 28, d7: 5 }, ref);
  const af = d.context.filter(c => c.sourceId === 'appsflyer-gaming-q3-2026');
  assert.deepEqual(af.map(c => c.value), [34.08, 14.06]);
  assert.equal(d.points[0].bench?.sourceId, 'gameanalytics-2026');
});

test('validation rejects impossible numbers', () => {
  assert.ok(diagnoseRetention({ ...base, d1: 0 }, ref).errors.length);
  assert.ok(diagnoseRetention({ ...base, d1: 140 }, ref).errors.length);
  assert.ok(diagnoseRetention({ ...base, d1: undefined }, ref).errors.length);
  assert.equal(diagnoseRetention({ ...base, d7: 30 }, ref).warnings.length, 1);
});

test('every test cites a note that is still in the knowledge base', () => {
  const urls = new Set<string>();
  for (const dir of readdirSync('content/founders')) {
    try { for (const d of JSON.parse(readFileSync(`content/founders/${dir}/library.json`, 'utf8')).documents) urls.add(`${dir} ${d.url}`); } catch { /* no library */ }
  }
  for (const a of Object.values(STAGE_ADVICE)) {
    assert.ok(a.sources.length >= 2, a.stage);
    for (const s of a.sources) assert.ok(urls.has(`${s.mentor} ${s.url}`), `${a.stage}: ${s.url}`);
    assert.ok(!/revenuecat|superwall/i.test(JSON.stringify(a)), a.stage);
  }
});

test('MCP tool and registry', () => {
  const r = diagnoseRetentionTool({ category: 'games', platform: 'all', definition: 'classic', d1: 15, d7: 2, d30: 0.5, subscription: false });
  assert.equal(r.toolUrl, 'https://gimmethesauce.com/tools/retention-doctor');
  assert.equal(r.points[0].benchmark?.source, 'GameAnalytics, 2026 Mobile & PC Gaming Benchmarks');
  assert.equal(r.tests.length, 3);
  assert.ok(GROWTH_TOOLS.some(t => t.slug === 'retention-doctor'));
});

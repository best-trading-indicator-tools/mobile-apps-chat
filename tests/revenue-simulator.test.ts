import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULTS, FORMATS, simulate, normalizeScenario } from '../src/lib/revenue-simulator-model';
import { parseTrialBenchmarks, parseInstallBenchmarks, benchmarkCategory, benchmarkPosition } from '../src/lib/revenue-benchmarks';

const scenario = () => ({ ...DEFAULTS, ...Object.fromEntries(FORMATS.map(f => ['v_'+f.key, 0])), v_slides: 10000, r_slides: 1, c_slides: 1, conv: 10, price: 10, churn: 20, fee: 15 });
test('the forecast reconciles subscriber cohorts, fees and cumulative contribution', () => {
  const rows = simulate(scenario());
  assert.equal(rows[0].mrr, 0);
  assert.equal(rows[1].downloads, 100);
  assert.equal(rows[1].active, 10);
  assert.equal(rows[1].net, 85);
  assert.equal(rows[1].profit, 75);
  assert.equal(rows[2].active, 18);
  assert.equal(rows[2].mrr, 180);
  assert.equal(rows[2].cumProfit, 218);
  for (const row of rows) assert.ok(Math.abs(Object.values(row.byFmt).reduce((a: number, b) => a + Number(b), 0) - row.mrr) < 1e-8);
});
test('trial delay, 100% churn and zero acquisition have explicit outcomes', () => {
  const trial = simulate({ ...scenario(), trial: 1, tStart: 50, tPaid: 20, tLen: 30 });
  assert.equal(trial[1].newSubs, 0);
  assert.equal(trial[2].newSubs, 10);
  const highChurn = simulate({ ...scenario(), churn: 100 });
  assert.equal(highChurn[12].active, 10);
  const empty = simulate({ ...scenario(), v_slides: 0 });
  assert.ok(empty.every(row => row.mrr === 0 && row.cost === 0));
});
test('canonical category, region and plan benchmarks remain distinct', () => {
  const report = readFileSync('content/founders/adapty/persona.md', 'utf8');
  const data = parseTrialBenchmarks(report);
  assert.equal(data.length, 216);
  const health = data.find(b => b.category === 'Health & Fitness' && b.region === 'Europe' && b.plan === 'All plans')!;
  assert.equal(health.median, 27.4);
  assert.equal(health.p25, 17.4);
  assert.equal(benchmarkPosition(21, health), 'Below the median');
  assert.equal(data.find(b => b.category === 'Health & Fitness' && b.region === 'Europe' && b.plan === 'Monthly')!.median, 39.2);
  assert.equal(benchmarkCategory('HEALTH_AND_FITNESS', ['Health & Fitness']), 'Health & Fitness');
  assert.equal(benchmarkCategory('Medical', ['Health & Fitness']), '', 'do not silently turn medical apps into fitness apps');
  assert.throws(() => parseTrialBenchmarks('missing report'));
});

test('invalid saved inputs cannot inject fields or create non-finite forecasts', () => {
  const clean = normalizeScenario({ v_slides: -1, price: Infinity, churn: 0, fee: 99, tPaid: 400, privateNote: 'secret' });
  assert.equal(clean.v_slides, 0);
  assert.equal(clean.price, DEFAULTS.price);
  assert.equal(clean.churn, 0.1);
  assert.equal(clean.fee, DEFAULTS.fee);
  assert.equal(clean.tPaid, 100);
  assert.equal('privateNote' in clean, false);
  assert.ok(simulate(clean).every(row => Number.isFinite(row.mrr) && row.mrr >= 0));
});

test('subscription report install LTV is category-specific and distinct from trial conversion', () => {
  const data = parseInstallBenchmarks(readFileSync('content/founders/adapty-subscriptions/persona.md', 'utf8'));
  assert.equal(data.length, 8);
  assert.equal(data.find(row => row.category === 'Health & Fitness')!.value, 1.21);
  assert.equal(data.find(row => row.category === 'Productivity')!.value, 1.10);
  assert.equal(data.find(row => row.category === 'All categories'), undefined);
  assert.throws(() => parseInstallBenchmarks('missing table'));
});

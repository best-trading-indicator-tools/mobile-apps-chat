import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULTS, FORMATS, simulate, normalizeScenario, setPlanShare, exampleScenario } from '../src/lib/revenue-simulator-model';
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

test('monthly and annual offers use subscriber shares, not revenue shares or upfront annual cash', () => {
  const mix = normalizeScenario({ ...scenario(), planCount: 2,
    p0_price: 12, p0_interval: 1, p0_share: 60,
    p1_price: 60, p1_interval: 2, p1_share: 40 });
  // 60% × $12 + 40% × ($60/12) = $9.20 monthly ARPU.
  assert.ok(Math.abs(mix.price - 9.2) < 1e-10);
  const rows = simulate(mix);
  assert.ok(Math.abs(rows[1].mrr - 92) < 1e-10);
  assert.ok(Math.abs(rows[2].mrr - 165.6) < 1e-10);
  assert.ok(Math.abs(rows[1].net - 78.2) < 1e-10);
  assert.deepEqual(normalizeScenario(JSON.parse(JSON.stringify(mix))), mix);
  const annualOnly = normalizeScenario(setPlanShare(mix, 1, 100));
  assert.equal(annualOnly.price, 5);
  assert.equal(annualOnly.p0_share, 0);
});

test('weekly normalization, legacy saved price and malformed plan inputs remain finite', () => {
  assert.equal(normalizeScenario({ price: 24 }).p0_price, 24);
  const weekly = normalizeScenario({ planCount: 1, p0_price: 3, p0_interval: 0, p0_share: 100 });
  assert.equal(weekly.price, 13);
  const clean = normalizeScenario({ planCount: 99, p0_price: Infinity, p0_interval: 99, p0_share: -1, p1_share: 0, p2_share: 0, p3_share: 0, p4_price: 100 });
  assert.equal(clean.planCount, 4);
  assert.equal('p4_price' in clean, false);
  assert.equal(clean.p0_interval, 1);
  assert.equal(clean.p0_share + clean.p1_share + clean.p2_share + clean.p3_share, 100);
  assert.ok(simulate(clean).every(row => Number.isFinite(row.mrr)));
});

test('examples answer distinct questions and the target action reaches $10k by month 12', () => {
  const creator = simulate(exampleScenario('creator'));
  assert.equal(creator[1].cost, 500);
  assert.equal(creator[1].newSubs, 9);
  const trial = exampleScenario('trial');
  const before = simulate(trial), after = simulate({ ...trial, tPaid: 30 });
  assert.ok(Math.abs(after[12].mrr / before[12].mrr - 1.5) < 1e-10);
  assert.equal(before[12].cost, after[12].cost);
  const target = exampleScenario('target');
  const needed = Math.ceil(target.v_short * target.target / simulate(target)[12].mrr);
  const applied = simulate({ ...target, v_short: needed });
  assert.ok(applied[12].mrr >= 10000 && applied[12].mrr < 10000.01);
});

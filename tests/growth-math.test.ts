import test from 'node:test';
import assert from 'node:assert/strict';
import { CHURN_DEFAULTS, FEE_DEFAULTS, LTV_DEFAULTS, TRIAL_DEFAULTS, churnLifetime, ltvModel, storeFees, trialForecast, trialsForMrr } from '../src/lib/growth-math';
const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('LTV matches the glossary example and payback month', () => {
  const r = ltvModel({ ...LTV_DEFAULTS, refund: 0, variable: 0 });
  close(r.contribution, 8.5); close(r.simple, 106.25); close(r.lifetime, 12.5);
  assert.equal(r.payback, 8); close(r.ratio!, 106.25 / 50);
  assert.ok(r.horizonLtv < r.simple);
  assert.equal(ltvModel({ ...LTV_DEFAULTS, cac: 0 }).ratio, null);
  assert.throws(() => ltvModel({ ...LTV_DEFAULTS, churn: 0 }));
  assert.throws(() => ltvModel({ ...LTV_DEFAULTS, horizon: 2.5 }));
});

test('store fees remove tax before commission', () => {
  const r = storeFees(FEE_DEFAULTS);
  close(r.proceeds, 9.99 * 0.85); close(r.monthlyProceeds, 9.99 * 0.85 * 1000);
  const vat = storeFees({ ...FEE_DEFAULTS, price: 12, tax: 20, rate: 30 });
  close(vat.net, 10); close(vat.commission, 3); close(vat.proceeds, 7);
  assert.deepEqual(r.compare.map(c => c.rate), [30, 15]);
  assert.throws(() => storeFees({ ...FEE_DEFAULTS, units: 1.5 }));
});

test('trial forecast accumulates payers toward steady state', () => {
  const r = trialForecast(TRIAL_DEFAULTS);
  close(r.newPayers, 150); close(r.steadyPayers!, 1500);
  close(r.rows[0].payers, 150); close(r.rows[1].payers, 150 * 0.9 + 150);
  assert.ok(r.payers < r.steadyPayers!);
  close(trialsForMrr(TRIAL_DEFAULTS, 1500 * 9.99)!, 500);
  assert.equal(trialForecast({ ...TRIAL_DEFAULTS, churn: 0 }).steadyPayers, null);
});

test('churn converts to lifetime, half-life and retention', () => {
  const r = churnLifetime(CHURN_DEFAULTS);
  close(r.lifetime, 12.5); close(r.halfLife, Math.log(0.5) / Math.log(0.92));
  close(r.checkpoints.find(c => c.month === 12)!.share, 0.92 ** 12);
  close(r.lifetimeRevenue, 9.99 / 0.08);
  assert.ok(r.revenue12 < r.revenue24 && r.revenue24 < r.lifetimeRevenue);
  assert.equal(churnLifetime({ ...CHURN_DEFAULTS, churn: 100 }).halfLife, 0);
});

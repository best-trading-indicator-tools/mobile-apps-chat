import test from 'node:test';
import assert from 'node:assert/strict';
import { CPM_DEFAULTS, ROAS_DEFAULTS, cpmModel, roasModel } from '../src/lib/ad-math';
import glossary from '../content/glossary.json';
const close = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('ROAS matches the glossary example and finds break-even from the margin', () => {
  const r = roasModel(ROAS_DEFAULTS);
  close(r.roas, 1.5); close(r.margin, 0.85); close(r.breakEven!, 1 / 0.85);
  close(r.fees, 675); close(r.kept, 3825); close(r.profit, 825); close(r.netRoas, 1.275);
  close(r.breakEvenRevenue!, 3000 / 0.85); close(r.maxSpend, 3825);
  assert.match((glossary as { slug: string; example: string }[]).find(t => t.slug === 'roas')!.example, /\$4,500 .* \$3,000 .* 1\.5/);
});

test('a ROAS of 1 loses the store fee, and break-even is 1 ÷ margin', () => {
  const even = roasModel({ ...ROAS_DEFAULTS, revenue: 3000 });
  close(even.roas, 1); close(even.profit, -450);
  const shop = roasModel({ spend: 1000, revenue: 2500, fee: 3, costs: 57 });
  close(shop.margin, 0.4); close(shop.breakEven!, 2.5); close(shop.profit, 0); close(shop.breakEvenRevenue!, 2500);
  assert.deepEqual(shop.table.find(row => row.margin === 50), { margin: 50, roas: 2 });
});

test('no ROAS breaks even when fees and costs take all revenue', () => {
  const r = roasModel({ ...ROAS_DEFAULTS, fee: 30, costs: 80 });
  assert.equal(r.breakEven, null); assert.equal(r.breakEvenRevenue, null);
  close(r.margin, 0); close(r.kept, 0); close(r.profit, -3000);
  assert.throws(() => roasModel({ ...ROAS_DEFAULTS, spend: 0 }));
  assert.throws(() => roasModel({ ...ROAS_DEFAULTS, revenue: NaN }));
});

test('CPM solves for whichever number is missing', () => {
  const r = cpmModel(CPM_DEFAULTS);
  close(r.cpm, 2.5); close(r.perImpression, 0.0025);
  assert.match((glossary as { slug: string; example: string }[]).find(t => t.slug === 'cpm')!.example, /\$500 .* 200,000 views .* \$2\.50 CPM/);
  const cost = cpmModel({ ...CPM_DEFAULTS, mode: 1, cpm: 5, impressions: 1_000_000, cost: 0 });
  close(cost.cost, 5000);
  const reach = cpmModel({ ...CPM_DEFAULTS, mode: 2, cost: 1000, cpm: 8, impressions: 0 });
  close(reach.impressions, 125000);
  assert.deepEqual(r.volumes.map(v => v.cost), [25, 250, 2500, 25000]);
});

test('CPM carries through to cost per click and per install', () => {
  const r = cpmModel({ ...CPM_DEFAULTS, cost: 1000, impressions: 100000, ctr: 2, install: 25 });
  close(r.cpm, 10); close(r.clicks, 2000); close(r.cpc!, 0.5); close(r.installs, 500); close(r.cpi!, 2);
  assert.equal(cpmModel({ ...CPM_DEFAULTS, ctr: 0 }).cpc, null);
  assert.equal(cpmModel({ ...CPM_DEFAULTS, install: 0 }).cpi, null);
  assert.throws(() => cpmModel({ ...CPM_DEFAULTS, impressions: 0 }));
  assert.throws(() => cpmModel({ ...CPM_DEFAULTS, mode: 3 }));
  // The number being solved for is not validated: a blank field for it must not block the result.
  assert.doesNotThrow(() => cpmModel({ ...CPM_DEFAULTS, cpm: NaN }));
});

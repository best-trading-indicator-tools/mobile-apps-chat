import { checkNumbers } from './creator-deal';

// Two small advertising calculators. All money is hypothetical USD.

// ── ROAS and break-even ROAS ──────────────────────────────────────────
export const ROAS_DEFAULTS = { spend: 3000, revenue: 4500, fee: 15, costs: 0 };
export type RoasInput = typeof ROAS_DEFAULTS;
/** Margins shown in the break-even table: 100 ÷ margin. */
export const ROAS_MARGINS = [85, 70, 60, 50, 40, 30, 20] as const;
export function roasModel(s: RoasInput) {
  checkNumbers(s, { spend: [0.01, 1e9], revenue: [0, 1e10], fee: [0, 100], costs: [0, 100] });
  // Fees and other costs are both a share of revenue, so they add up.
  const margin = Math.max(0, 1 - s.fee / 100 - s.costs / 100);
  const fees = s.revenue * s.fee / 100;
  const otherCosts = Math.min(s.revenue - fees, s.revenue * s.costs / 100);
  const kept = s.revenue - fees - otherCosts; // What reaches you before paying for the ads.
  const breakEven = margin > 0 ? 1 / margin : null;
  return {
    roas: s.revenue / s.spend, margin, fees, otherCosts, kept, profit: kept - s.spend, netRoas: kept / s.spend,
    breakEven, breakEvenRevenue: breakEven === null ? null : s.spend * breakEven, maxSpend: kept,
    table: ROAS_MARGINS.map(m => ({ margin: m, roas: 100 / m })),
  };
}

// ── CPM ───────────────────────────────────────────────────────────────
/** What the calculator solves for. The other two numbers are the inputs. */
export const CPM_MODES = ['CPM', 'Cost', 'Impressions'] as const;
export const CPM_DEFAULTS = { mode: 0, cost: 500, impressions: 200000, cpm: 2.5, ctr: 1.5, install: 25 };
export type CpmInput = typeof CPM_DEFAULTS;
export const CPM_VOLUMES = [10_000, 100_000, 1_000_000, 10_000_000] as const;
export function cpmModel(s: CpmInput) {
  if (![0, 1, 2].includes(s.mode)) throw Error('Pick what to calculate: CPM, cost or impressions.');
  checkNumbers(s, { ctr: [0, 100], install: [0, 100] });
  if (s.mode !== 1) checkNumbers(s, { cost: [0, 1e10] });
  if (s.mode !== 2) checkNumbers(s, { impressions: [1, 1e13] });
  if (s.mode !== 0) checkNumbers(s, { cpm: [0.01, 1e5] });
  const cpm = s.mode === 0 ? s.cost / s.impressions * 1000 : s.cpm;
  const impressions = s.mode === 2 ? s.cost / s.cpm * 1000 : s.impressions;
  const cost = s.mode === 1 ? s.cpm * s.impressions / 1000 : s.cost;
  const clicks = impressions * s.ctr / 100;
  const installs = clicks * s.install / 100;
  return {
    cpm, impressions, cost, perImpression: cpm / 1000,
    clicks, cpc: clicks > 0 ? cost / clicks : null,
    installs, cpi: installs > 0 ? cost / installs : null,
    volumes: CPM_VOLUMES.map(n => ({ impressions: n, cost: cpm * n / 1000 })),
  };
}

import { checkNumbers } from './creator-deal';

// Four small, transparent subscription calculators. All money is hypothetical USD.

// ── LTV ────────────────────────────────────────────────────────────────
export const LTV_DEFAULTS = { price: 10, fee: 15, refund: 2, variable: 0.5, churn: 8, cac: 50, horizon: 24 };
export type LtvInput = typeof LTV_DEFAULTS;
export function ltvModel(s: LtvInput) {
  checkNumbers(s, { price: [0, 1e6], fee: [0, 100], refund: [0, 100], variable: [0, 1e6], churn: [0.1, 100], cac: [0, 1e7], horizon: [1, 120] });
  if (!Number.isInteger(s.horizon)) throw Error('Horizon must be a whole number of months.');
  const retained = 1 - s.churn / 100;
  const contribution = s.price * (1 - s.refund / 100) * (1 - s.fee / 100) - s.variable;
  const simple = contribution / (s.churn / 100);
  const rows: { month: number; active: number; cumulative: number }[] = [];
  let cumulative = 0; let payback: number | null = null;
  for (let month = 1; month <= s.horizon; month++) {
    const active = retained ** (month - 1); // Everyone pays month 1; churn applies at each renewal.
    cumulative += active * contribution;
    if (payback === null && cumulative >= s.cac - 1e-9) payback = month;
    rows.push({ month, active, cumulative });
  }
  return {
    contribution, simple, horizonLtv: cumulative, lifetime: 100 / s.churn,
    ratio: s.cac > 0 ? simple / s.cac : null, horizonRatio: s.cac > 0 ? cumulative / s.cac : null, payback: s.cac === 0 ? 0 : payback, rows,
  };
}

// ── App store fees ────────────────────────────────────────────────────
export const FEE_DEFAULTS = { price: 9.99, units: 1000, rate: 15, tax: 0 };
export type FeeInput = typeof FEE_DEFAULTS;
export const FEE_RATES = [
  { rate: 30, label: 'Standard rate (30%)' },
  { rate: 15, label: 'Reduced rate (15%)' },
];
export function storeFees(s: FeeInput) {
  checkNumbers(s, { price: [0, 1e5], units: [0, 1e9], rate: [0, 100], tax: [0, 100] });
  if (!Number.isInteger(s.units)) throw Error('Units must be a whole number.');
  const net = s.price / (1 + s.tax / 100); // Tax-inclusive price: remove sales tax or VAT first.
  const commission = net * s.rate / 100;
  const proceeds = net - commission;
  const compare = FEE_RATES.map(r => ({ ...r, proceeds: (net - net * r.rate / 100) * s.units }));
  return { net, taxPerUnit: s.price - net, commission, proceeds, monthlyGross: s.price * s.units, monthlyProceeds: proceeds * s.units, monthlyCommission: commission * s.units, keepShare: s.price > 0 ? proceeds / s.price : null, compare };
}

// ── Trial to paid ─────────────────────────────────────────────────────
export const TRIAL_DEFAULTS = { trials: 500, conversion: 30, price: 9.99, churn: 10, fee: 15, months: 12 };
export type TrialInput = typeof TRIAL_DEFAULTS;
export function trialForecast(s: TrialInput) {
  checkNumbers(s, { trials: [0, 1e8], conversion: [0, 100], price: [0, 1e5], churn: [0, 100], fee: [0, 100], months: [1, 60] });
  if (!Number.isInteger(s.months)) throw Error('Months must be a whole number.');
  const newPayers = s.trials * s.conversion / 100;
  const rows: { month: number; payers: number; mrr: number; proceeds: number }[] = [];
  let payers = 0; let cumulative = 0;
  for (let month = 1; month <= s.months; month++) {
    payers = payers * (1 - s.churn / 100) + newPayers; // Existing payers renew, then this month's trials convert.
    cumulative += payers * s.price * (1 - s.fee / 100);
    rows.push({ month, payers, mrr: payers * s.price, proceeds: cumulative });
  }
  const steady = s.churn > 0 ? newPayers / (s.churn / 100) : null;
  return { newPayers, payers, mrr: payers * s.price, proceeds: cumulative, steadyPayers: steady, steadyMrr: steady === null ? null : steady * s.price, rows };
}
/** Trials a month needed to reach a target MRR at steady state. */
export function trialsForMrr(s: TrialInput, target: number) {
  if (s.churn <= 0 || s.conversion <= 0 || s.price <= 0) return null;
  return target * (s.churn / 100) / (s.price * s.conversion / 100);
}

// ── Churn to lifetime ─────────────────────────────────────────────────
export const CHURN_DEFAULTS = { churn: 8, subscribers: 1000, price: 9.99 };
export type ChurnInput = typeof CHURN_DEFAULTS;
export function churnLifetime(s: ChurnInput) {
  checkNumbers(s, { churn: [0.1, 100], subscribers: [0, 1e9], price: [0, 1e5] });
  const kept = 1 - s.churn / 100;
  const remaining = (months: number) => s.subscribers * kept ** months;
  const revenueOver = (months: number) => s.price * (1 - kept ** months) / (1 - kept); // Per starting subscriber.
  return {
    lifetime: 100 / s.churn,
    halfLife: kept > 0 ? Math.log(0.5) / Math.log(kept) : 0,
    annualRetention: kept ** 12,
    checkpoints: [1, 3, 6, 12, 24].map(m => ({ month: m, remaining: remaining(m), share: kept ** m })),
    revenue12: revenueOver(12), revenue24: revenueOver(24), lifetimeRevenue: s.price / (s.churn / 100),
  };
}

import { checkNumbers } from './creator-deal';

// Generic creator campaign: views → installs → (trial) → paying subscribers, against a
// monthly fee, a capped per-view bonus and a revenue share. Every rate is an input.
// Trial defaults: Adapty State of In-App Subscriptions 2026 global averages, as recorded
// in content/founders/adapty-subscriptions/persona.md. Views → installs has no public benchmark.
export const INFLUENCER_DEFAULTS = {
  views: 500000, months: 3, viewToInstall: 0.2, trial: 1, trialStart: 11.2, trialToPaid: 27.8, installToPaid: 3.1,
  revenue: 49.99, fee: 15, other: 0, fixed: 1500, share: 20, perThousand: 2, threshold: 400000, cap: 500,
};
export type InfluencerInput = typeof INFLUENCER_DEFAULTS;
export const VIEW_TO_INSTALL_STEPS = [0.05, 0.1, 0.2, 0.3, 0.5, 1];
export const VIEW_MULTIPLIERS = [0.25, 0.5, 1, 2, 4];

function validate(s: InfluencerInput) {
  checkNumbers(s, { views:[0,1e10], months:[1,24], viewToInstall:[0,100], trial:[0,1], trialStart:[0,100], trialToPaid:[0,100], installToPaid:[0,100], revenue:[0,1e5], fee:[0,100], other:[0,1e8], fixed:[0,1e7], share:[0,100], perThousand:[0,1e4], threshold:[0,1e10], cap:[0,1e7] });
  if (!Number.isInteger(s.months) || ![0, 1].includes(s.trial)) throw Error('Deal length must be a whole number of months.');
}

/** Monthly view bonus: paid per 1,000 views above the threshold, capped each month. */
export const monthlyBonus = (s: InfluencerInput, views = s.views) => Math.min(s.cap, Math.max(0, views - s.threshold) / 1000 * s.perThousand);
export const installToPaidRate = (s: InfluencerInput) => s.trial ? s.trialStart / 100 * s.trialToPaid / 100 : s.installToPaid / 100;

export function influencerProfit(s: InfluencerInput) {
  validate(s);
  const conversion = installToPaidRate(s);
  const netPerPayer = s.revenue * (1 - s.fee / 100);
  const run = (views: number, viewToInstall: number) => {
    const totalViews = views * s.months, installs = totalViews * viewToInstall / 100;
    const trials = s.trial ? installs * s.trialStart / 100 : null, payers = installs * conversion;
    const gross = payers * s.revenue, net = payers * netPerPayer;
    const fixed = s.fixed * s.months, bonus = monthlyBonus(s, views) * s.months, revenueShare = net * s.share / 100;
    const creator = fixed + bonus + revenueShare, result = net - creator - s.other;
    return { totalViews, installs, trials, payers, gross, storeFee: gross - net, net, fixed, bonus, revenueShare, creator, result, costPerPayer: payers > 0 ? (creator + s.other) / payers : null };
  };
  const base = run(s.views, s.viewToInstall);
  // The result is linear in views → installs: the bonus depends on views, not conversion.
  const keptPerInstallPoint = s.views * s.months / 100 * conversion * netPerPayer * (1 - s.share / 100);
  const costs = base.fixed + base.bonus + s.other;
  const breakEvenViewToInstall = costs === 0 ? 0 : keptPerInstallPoint > 0 ? costs / keptPerInstallPoint : null;
  const matrixRates = [...new Set([...VIEW_TO_INSTALL_STEPS, s.viewToInstall])].sort((a, b) => a - b);
  const matrix = VIEW_MULTIPLIERS.map(multiplier => ({ multiplier, views: Math.round(s.views * multiplier), cells: matrixRates.map(rate => ({ rate, result: run(Math.round(s.views * multiplier), rate).result })) }));
  return { ...base, conversion, breakEvenViewToInstall, breakEvenViews: breakEvenMonthlyViews(s), matrixRates, matrix };
}

/** Smallest monthly view count at which the campaign breaks even, or null if none exists. */
export function breakEvenMonthlyViews(s: InfluencerInput) {
  const kept = s.viewToInstall / 100 * installToPaidRate(s) * s.revenue * (1 - s.fee / 100) * (1 - s.share / 100);
  const result = (v: number) => s.months * (kept * v - s.fixed - monthlyBonus(s, v)) - s.other;
  const capEnd = s.perThousand > 0 ? s.threshold + s.cap / s.perThousand * 1000 : s.threshold;
  const segments: [number, number][] = [[0, s.threshold], [s.threshold, capEnd], [capEnd, Infinity]];
  for (const [lo, hi] of segments) {
    if (hi < lo || (hi === lo && hi !== Infinity)) continue;
    const start = result(lo);
    if (start >= -1e-9) return Math.ceil(lo);
    const slope = hi === Infinity ? s.months * kept : (result(hi) - start) / (hi - lo);
    if (slope <= 0) continue;
    const root = lo - start / slope;
    if (root <= hi) return Math.ceil(root - 1e-9);
  }
  return null;
}

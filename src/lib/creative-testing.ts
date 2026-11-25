import { checkNumbers } from './creator-deal';

// How many ad creatives can you test? A budget-only rule ("$5K a day = 10–15 creatives a week")
// ignores the cost of each test: CPA on the event you judge creatives by × the conversions you
// need before you call a test. Win rate turns the winners you need into tests you need.
// Every value is an input: no public benchmark exists for win rate or conversions per test.
export const CREATIVE_EVENTS = ['install', 'registration', 'trial', 'purchase'] as const;
export const CREATIVE_DEFAULTS = {
  spend: 150000, testShare: 20, event: 2, cpa: 40, conversions: 25, winRate: 10, winners: 3,
  video: 50, statics: 30, other: 20,
};
export type CreativeInput = typeof CREATIVE_DEFAULTS;
export const WEEKS_PER_MONTH = 52 / 12;
export const CPA_STEPS = [10, 20, 40, 80, 150, 400];
export const CONVERSION_STEPS = [10, 25, 50, 100];
export const FORMATS = [['video', 'UGC & video'], ['statics', 'Statics'], ['other', 'Motion & other']] as const;

function validate(s: CreativeInput) {
  checkNumbers(s, { spend:[0,1e9], testShare:[0,100], event:[0,3], cpa:[0.01,1e5], conversions:[1,1e4], winRate:[0.1,100], winners:[0,1000], video:[0,100], statics:[0,100], other:[0,100] });
  if (!Number.isInteger(s.event)) throw Error('Pick the event you judge creatives by.');
  if (!Number.isInteger(s.conversions)) throw Error('Conversions per test must be a whole number.');
  if (s.video + s.statics + s.other <= 0) throw Error('Give at least one format a share above 0%.');
}

/** Split a whole number of tests into parts proportional to weights, summing exactly to total (largest remainder). */
export function splitWhole(total: number, weights: number[]) {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (total <= 0 || sum <= 0) return weights.map(() => 0);
  const raw = weights.map(w => total * w / sum), parts = raw.map(Math.floor);
  const order = raw.map((r, i) => [r - parts[i], i] as const).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  const left = total - parts.reduce((a, b) => a + b, 0);
  for (let k = 0; k < left; k++) parts[order[k][1]]++;
  return parts;
}

export function creativeTesting(s: CreativeInput) {
  validate(s);
  const costPerTest = s.cpa * s.conversions;
  const budget = s.spend * s.testShare / 100;
  const testsPerMonth = (cpa: number, conversions: number) => Math.floor(budget / (cpa * conversions) + 1e-9);
  const affordable = testsPerMonth(s.cpa, s.conversions);
  const perWeek = budget / costPerTest / WEEKS_PER_MONTH;
  const needed = s.winners > 0 ? Math.ceil(s.winners / (s.winRate / 100) - 1e-9) : 0;
  const neededBudget = needed * costPerTest;
  const coverage = needed > 0 ? affordable / needed : null;
  const expectedWinners = affordable * s.winRate / 100;
  // What would have to change to run every needed test on today's testing budget.
  const shareNeeded = s.spend > 0 ? neededBudget / s.spend * 100 : null;
  const maxCpa = needed > 0 ? budget / (needed * s.conversions) : null;
  const maxConversions = needed > 0 ? Math.floor(budget / (needed * s.cpa) + 1e-9) : null;
  const run = Math.min(affordable, needed || affordable);
  const weights = FORMATS.map(([k]) => s[k]);
  // Week-by-week: spread the tests you run this month over four weeks, then split each week by format.
  const weekly = splitWhole(run, [1, 1, 1, 1]).map((tests, i) => ({ week: i + 1, tests, cost: tests * costPerTest, formats: splitWhole(tests, weights) }));
  const cpaSteps = [...new Set([...CPA_STEPS, s.cpa])].sort((a, b) => a - b);
  const conversionSteps = [...new Set([...CONVERSION_STEPS, s.conversions])].sort((a, b) => a - b);
  const matrix = cpaSteps.map(cpa => ({ cpa, cells: conversionSteps.map(conversions => ({ conversions, perWeek: budget / (cpa * conversions) / WEEKS_PER_MONTH, perMonth: testsPerMonth(cpa, conversions) })) }));
  return { costPerTest, budget, affordable, perWeek, needed, neededBudget, coverage, expectedWinners, shareNeeded, maxCpa, maxConversions, run, weekly, cpaSteps, conversionSteps, matrix };
}

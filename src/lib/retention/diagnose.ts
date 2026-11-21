// Retention Doctor: compares a retention curve with published day-N benchmarks and finds the leak.
// Pure code, no model call: the same function runs in the browser, on the page and behind the MCP tool.
import { STAGE_ADVICE, type LeakStage, type StageAdvice } from './advice';

export type Definition = 'classic' | 'rolling';
export type Platform = 'all' | 'ios' | 'android';
export type Region = 'All' | 'US' | 'Europe' | 'APAC' | 'LATAM' | 'MEA';
export const REGIONS: Region[] = ['All', 'US', 'Europe', 'APAC', 'LATAM', 'MEA'];
export const DAYS = ['d1', 'd7', 'd30', 'd60', 'd90'] as const;
export type Day = (typeof DAYS)[number];
export const DAY_NUMBER: Record<Day, number> = { d1: 1, d7: 7, d30: 30, d60: 60, d90: 90 };

export type Range = { low: number; high: number; printed: string };
export type SourceInfo = { id: string; publisher: string; title: string; url: string; publishedAt: string; dataPeriod: string; sample: string; statistic: string; definition: string; limits: string };
export type Quartiles = { p25: Range; p50: Range; p75: Range; p90?: Range };
export type Split = { median: number; p25: number; p75: number; p90: number };
/** Everything the diagnosis compares with. Built on the server from dated sources (data.ts) and passed as plain data. */
export type RetentionReference = {
  checkedAt: string;
  sources: Record<string, SourceInfo>;
  adjust: { rows: Record<Platform, { label: string; d1: number; d7: number; d14: number; d30: number }>; verticalD1: Record<string, number> };
  gameanalytics: Record<'d1' | 'd7' | 'd30', Quartiles>;
  appsflyer: Record<string, Record<'ios' | 'android', { d1: number; d7: number }>>;
  trialToPaid: Record<string, Partial<Record<Region, Split>>>;
  cancel24h: Record<string, number>;
  firstRenewal: number;
};

export type CategoryId = 'games' | 'health-fitness' | 'education' | 'productivity' | 'utilities' | 'photo-video' | 'graphics-design' | 'lifestyle' | 'entertainment' | 'social' | 'finance' | 'shopping' | 'travel' | 'food-drink' | 'other';
/** `adjust` is the vertical in Adjust's day-1 chart; `adapty` the category in Adapty's subscription tables. */
export const CATEGORIES: { id: CategoryId; label: string; adjust?: string; adapty?: string }[] = [
  { id: 'games', label: 'Games', adjust: 'Games' },
  { id: 'health-fitness', label: 'Health & Fitness', adjust: 'Health & fitness', adapty: 'Health & Fitness' },
  { id: 'education', label: 'Education', adapty: 'Education' },
  { id: 'productivity', label: 'Productivity', adapty: 'Productivity' },
  { id: 'utilities', label: 'Utilities', adjust: 'Utilities', adapty: 'Utilities' },
  { id: 'photo-video', label: 'Photo & Video', adapty: 'Photo & Video' },
  { id: 'graphics-design', label: 'Graphics & Design', adapty: 'Graphics & Design' },
  { id: 'lifestyle', label: 'Lifestyle', adapty: 'Lifestyle' },
  { id: 'entertainment', label: 'Entertainment', adjust: 'Entertainment', adapty: 'Entertainment' },
  { id: 'social', label: 'Social', adjust: 'Social' },
  { id: 'finance', label: 'Finance', adjust: 'Fintech' },
  { id: 'shopping', label: 'Shopping', adjust: 'Shopping' },
  { id: 'travel', label: 'Travel', adjust: 'Travel' },
  { id: 'food-drink', label: 'Food & Drink', adjust: 'Food & drink' },
  { id: 'other', label: 'Other' },
];
export const CATEGORY_IDS = CATEGORIES.map(c => c.id) as [CategoryId, ...CategoryId[]];
export const GAME_GENRES = ['Puzzle', 'Hypercasual', 'Match', 'Simulation', 'RPG', 'Strategy', 'Action', 'Sports', 'Casino'] as const;

export type RetentionInput = {
  category: CategoryId; genre?: string; platform: Platform; definition: Definition;
  d1?: number; d7?: number; d30?: number; d60?: number; d90?: number;
  subscription: boolean; region?: Region; trialToPaid?: number; trialCancel24h?: number; firstRenewal?: number;
};

export type Verdict = 'bottom' | 'below' | 'around' | 'above' | 'top' | 'none' | 'not-comparable';
export const VERDICT_LABEL: Record<Verdict, string> = { bottom: 'Bottom quarter', below: 'Below', around: 'On par', above: 'Above', top: 'Top quarter', none: 'No benchmark', 'not-comparable': 'Not comparable' };
export type Bench = { value: number; low: number; high: number; printed: string; label: string; stat: string; sourceId: string; fallback?: string; band?: { low: number; high: number } };
export type PointResult = { day: Day; you: number; bench?: Bench; verdict: Verdict };
export type ContextRow = { day: Day; label: string; value: number; sourceId: string; verdict: Verdict; you: number };
export type SubscriptionRow = { id: 'trial-to-paid' | 'cancel-24h' | 'first-renewal'; label: string; you: number; bench: string; value: number; verdict: Verdict; sourceId: string; higherIsBetter: boolean };
/** gap: shortfall against the benchmark (0.2 = 20% behind); negative when ahead. */
export type Leak = { stage: LeakStage; gap: number; you: string; bench: string };
export type PlannedTest = StageAdvice & { rank: number; status: 'leak' | 'watch'; why: string };
export type Diagnosis = {
  errors: string[]; warnings: string[]; comparable: boolean; refusal?: string;
  category: (typeof CATEGORIES)[number]; points: PointResult[]; context: ContextRow[]; subscription: SubscriptionRow[];
  leaks: Leak[]; tests: PlannedTest[]; score: number | null; headline: string; chatBrief: string; sourceIds: string[];
};

const LEAK_GAP = 0.15;
const r1 = (n: number) => Math.round(n * 10) / 10;
export const pct = (n: number) => `${n < 10 ? r1(n) : Math.round(n * 10) / 10}%`;
const mid = (r: Range) => (r.low + r.high) / 2;

function singleVerdict(you: number, value: number, higherIsBetter = true): Verdict {
  const ratio = higherIsBetter ? you / value : value / you;
  return ratio < 0.85 ? 'below' : ratio > 1.15 ? 'above' : 'around';
}

function quartileVerdict(you: number, q: Quartiles): Verdict {
  if (you < q.p25.low) return 'bottom';
  if (you < q.p50.low * 0.97) return 'below';
  if (you <= q.p50.high * 1.03) return 'around';
  if (you < q.p75.low) return 'above';
  return 'top';
}

/** 0–100 for one point: the median of the benchmark sits at 50, the top-quarter line at 75. */
function pointScore(you: number, b: Bench, q?: Quartiles): number {
  if (!q) return Math.min(100, (50 * you) / b.value);
  const steps: [number, number][] = [[0, 0], [mid(q.p25), 25], [mid(q.p50), 50], [mid(q.p75), 75], [q.p90 ? mid(q.p90) : 2 * mid(q.p75) - mid(q.p50), 100]];
  for (let i = 1; i < steps.length; i++) {
    const [x0, s0] = steps[i - 1], [x1, s1] = steps[i];
    if (you <= x1) return s0 + ((you - x0) / (x1 - x0)) * (s1 - s0);
  }
  return 100;
}

/** The primary benchmark for one day: GameAnalytics quartiles for games, Adjust for everything else. */
export function benchmarkFor(day: Day, input: Pick<RetentionInput, 'category' | 'platform'>, ref: RetentionReference): { bench?: Bench; quartiles?: Quartiles } {
  const cat = CATEGORIES.find(c => c.id === input.category) ?? CATEGORIES[CATEGORIES.length - 1];
  if (cat.id === 'games') {
    if (day !== 'd1' && day !== 'd7' && day !== 'd30') return {};
    const q = ref.gameanalytics[day];
    return { quartiles: q, bench: { value: mid(q.p50), low: q.p50.low, high: q.p50.high, printed: q.p50.printed, label: 'Median mobile game, 2025', stat: 'median (P50) across 16,000+ games', sourceId: 'gameanalytics-2026', band: { low: mid(q.p25), high: mid(q.p75) } } };
  }
  const row = ref.adjust.rows[input.platform];
  const platform = input.platform === 'all' ? 'all platforms' : input.platform === 'ios' ? 'iOS' : 'Android';
  if (day === 'd1') {
    const v = cat.adjust ? ref.adjust.verticalD1[cat.adjust] : undefined;
    if (v !== undefined) return { bench: { value: v, low: v, high: v, printed: `${v}%`, label: `${cat.adjust} apps`, stat: 'day 1 by vertical, all platforms', sourceId: 'adjust-2024' } };
    return { bench: { value: row.d1, low: row.d1, high: row.d1, printed: `${row.d1}%`, label: `All app verticals, ${platform}`, stat: 'median', sourceId: 'adjust-2024', fallback: `No published day 1 figure for ${cat.label}: compared with the all-vertical median.` } };
  }
  if (day === 'd7' || day === 'd30') {
    const v = row[day];
    const fallback = cat.id === 'other' ? undefined : `No published day ${DAY_NUMBER[day]} figure for ${cat.label}: compared with the all-vertical median.`;
    return { bench: { value: v, low: v, high: v, printed: `${v}%`, label: `All app verticals, ${platform}`, stat: 'median', sourceId: 'adjust-2024', fallback } };
  }
  return {};
}

/** Benchmark shape between two days, from one source row so the ratio is internally consistent. */
function benchRatio(from: Day, to: Day, input: RetentionInput, ref: RetentionReference): { ratio: number; label: string } | undefined {
  if (input.category === 'games') {
    const g = ref.gameanalytics;
    if ((from === 'd1' || from === 'd7') && (to === 'd7' || to === 'd30')) return { ratio: mid(g[to].p50) / mid(g[from].p50), label: 'median mobile game (GameAnalytics 2025)' };
    return undefined;
  }
  const row = ref.adjust.rows[input.platform];
  if ((from === 'd1' || from === 'd7') && (to === 'd7' || to === 'd30')) return { ratio: row[to] / row[from], label: `all-vertical median (Adjust, ${input.platform === 'all' ? 'all platforms' : input.platform === 'ios' ? 'iOS' : 'Android'})` };
  return undefined;
}

export function validateInput(input: RetentionInput): { errors: string[]; warnings: string[] } {
  const errors: string[] = [], warnings: string[] = [];
  const bad = (v: number | undefined) => v !== undefined && !(Number.isFinite(v) && v > 0 && v <= 100);
  for (const d of DAYS) if (bad(input[d])) errors.push(`D${DAY_NUMBER[d]} must be a percentage between 0 and 100.`);
  for (const [k, label] of [['trialToPaid', 'Trial → paid'], ['trialCancel24h', 'Trials cancelled within 24h'], ['firstRenewal', 'First renewal']] as const) if (bad(input[k])) errors.push(`${label} must be a percentage between 0 and 100.`);
  if (input.d1 === undefined) errors.push('Enter at least your D1 retention.');
  const given = DAYS.filter(d => input[d] !== undefined);
  for (let i = 1; i < given.length; i++) {
    const a = input[given[i - 1]]!, b = input[given[i]]!;
    if (b > a) {
      const msg = `D${DAY_NUMBER[given[i]]} (${b}%) is higher than D${DAY_NUMBER[given[i - 1]]} (${a}%).`;
      if (input.definition === 'rolling') errors.push(msg + ' Rolling retention can only go down: check the numbers.');
      else warnings.push(msg + ' Possible with classic retention, but check the cohort.');
    }
  }
  if (input.category !== 'games' && input.genre) warnings.push('Genre only applies to games; it was ignored.');
  return { errors, warnings };
}

function gapFor(stage: LeakStage, input: RetentionInput, points: PointResult[], subs: SubscriptionRow[], ref: RetentionReference): Leak | undefined {
  const pt = (d: Day) => points.find(p => p.day === d);
  if (stage === 'first-session') {
    const p = pt('d1'); if (!p?.bench) return undefined;
    return { stage, gap: 1 - p.you / p.bench.value, you: `D1 ${pct(p.you)}`, bench: `${p.bench.printed} (${p.bench.label})` };
  }
  if (stage === 'early-habit' || stage === 'habit') {
    const [from, to]: [Day, Day] = stage === 'early-habit' ? ['d1', 'd7'] : ['d7', 'd30'];
    const a = input[from], b = input[to]; if (a === undefined || b === undefined) return undefined;
    const br = benchRatio(from, to, input, ref); if (!br) return undefined;
    const ratio = b / a;
    return { stage, gap: 1 - ratio / br.ratio, you: `${Math.round(ratio * 100)}% of your D${DAY_NUMBER[from]} users still there on D${DAY_NUMBER[to]}`, bench: `${Math.round(br.ratio * 100)}% for the ${br.label}` };
  }
  if (stage === 'trial') {
    const t = subs.find(s => s.id === 'trial-to-paid'), c = subs.find(s => s.id === 'cancel-24h');
    const gaps = [t && 1 - t.you / t.value, c && c.you / c.value - 1].filter((g): g is number => g !== undefined);
    if (!gaps.length) return undefined;
    const worst = t && (!c || 1 - t.you / t.value >= c.you / c.value - 1) ? t : c!;
    return { stage, gap: Math.max(...gaps), you: `${worst.label} ${pct(worst.you)}`, bench: worst.bench };
  }
  const f = subs.find(s => s.id === 'first-renewal'); if (!f) return undefined;
  return { stage, gap: 1 - f.you / f.value, you: `First renewal ${pct(f.you)}`, bench: f.bench };
}

function subscriptionRows(input: RetentionInput, ref: RetentionReference): SubscriptionRow[] {
  if (!input.subscription) return [];
  const cat = CATEGORIES.find(c => c.id === input.category);
  const rows: SubscriptionRow[] = [];
  const region = input.region ?? 'All';
  const key = cat?.adapty && ref.trialToPaid[cat.adapty] ? cat.adapty : 'All categories';
  const scope = key === 'All categories' ? `all categories${cat?.adapty ? '' : ` (no ${cat?.label ?? 'category'} figure)`}` : key;
  if (input.trialToPaid !== undefined) {
    const s = ref.trialToPaid[key]?.[region] ?? ref.trialToPaid[key]?.All;
    if (s) {
      const verdict: Verdict = input.trialToPaid < s.p25 ? 'bottom' : input.trialToPaid < s.median * 0.97 ? 'below' : input.trialToPaid <= s.median * 1.03 ? 'around' : input.trialToPaid < s.p75 ? 'above' : 'top';
      rows.push({ id: 'trial-to-paid', label: 'Trial → paid', you: input.trialToPaid, value: s.median, verdict, sourceId: 'adapty-paywalls-2026', higherIsBetter: true,
        bench: `${s.median}% median, middle half ${s.p25}–${s.p75}% (${scope}, ${region === 'All' ? 'all regions' : region})` });
    }
  }
  if (input.trialCancel24h !== undefined) {
    const v = ref.cancel24h[cat?.adapty ?? ''] ?? ref.cancel24h['All categories'];
    const label = cat?.adapty && ref.cancel24h[cat.adapty] !== undefined ? cat.adapty : `all categories${cat?.adapty ? '' : ` (no ${cat?.label ?? 'category'} figure)`}`;
    rows.push({ id: 'cancel-24h', label: 'Trials cancelled within 24h', you: input.trialCancel24h, value: v, verdict: singleVerdict(input.trialCancel24h, v, false), sourceId: 'adapty-paywalls-2026', higherIsBetter: false, bench: `${v}% median (${label}, all regions)` });
  }
  if (input.firstRenewal !== undefined) rows.push({ id: 'first-renewal', label: 'First renewal', you: input.firstRenewal, value: ref.firstRenewal, verdict: singleVerdict(input.firstRenewal, ref.firstRenewal), sourceId: 'adapty-subscriptions-2026', higherIsBetter: true, bench: `${ref.firstRenewal}% global average, all categories and plans` });
  return rows;
}

const STAGES: LeakStage[] = ['first-session', 'early-habit', 'habit', 'trial', 'renewal'];

function headlineFor(top: Leak | undefined, comparable: boolean, input: RetentionInput): string {
  if (!top) return comparable ? 'No leak stands out against the benchmarks you can be compared with.' : input.subscription ? 'Your retention can’t be compared until it is in day-N (classic) form.' : 'Your retention can’t be compared until it is in day-N (classic) form.';
  const where = STAGE_ADVICE[top.stage];
  if (top.gap <= 0) return `No leak: you are at or above the benchmark at every stage compared. Smallest margin: ${where.label.toLowerCase()}, ${top.you} vs ${top.bench}.`;
  if (top.gap < LEAK_GAP) return `No clear leak. The weakest spot is ${where.label.toLowerCase()}: ${top.you} vs ${top.bench}.`;
  return `Your biggest leak is ${where.label.toLowerCase()}: ${top.you} vs ${top.bench}.`;
}

export function diagnoseRetention(input: RetentionInput, ref: RetentionReference): Diagnosis {
  const { errors, warnings } = validateInput(input);
  const category = CATEGORIES.find(c => c.id === input.category) ?? CATEGORIES[CATEGORIES.length - 1];
  const comparable = input.definition === 'classic';
  const refusal = comparable ? undefined : 'You measure rolling (unbounded) retention: users active on day N or later. Every published benchmark here counts users active on day N itself, which is always lower. Comparing the two would flatter your app, so Sauce doesn’t. Export classic day-N retention from your analytics (in Amplitude, “N-day” retention; in Mixpanel, “on” day N rather than “on or after”) and run the doctor again.';
  const empty: Diagnosis = { errors, warnings, comparable, refusal, category, points: [], context: [], subscription: [], leaks: [], tests: [], score: null, headline: errors[0] ?? '', chatBrief: '', sourceIds: [] };
  if (errors.length) return empty;

  const scores: number[] = [];
  const points: PointResult[] = DAYS.filter(d => input[d] !== undefined).map(day => {
    const you = input[day]!;
    if (!comparable) return { day, you, verdict: 'not-comparable' as Verdict };
    const { bench, quartiles } = benchmarkFor(day, input, ref);
    if (!bench) return { day, you, verdict: 'none' as Verdict };
    scores.push(pointScore(you, bench, quartiles));
    return { day, you, bench, verdict: quartiles ? quartileVerdict(you, quartiles) : singleVerdict(you, bench.value) };
  });

  const context: ContextRow[] = [];
  if (comparable && category.id === 'games') {
    const platform = input.platform === 'android' ? 'android' : 'ios';
    const row = input.genre ? ref.appsflyer[input.genre]?.[platform] : undefined;
    if (row && input.platform !== 'all') for (const day of ['d1', 'd7'] as const) if (input[day] !== undefined)
      context.push({ day, you: input[day]!, label: `${input.genre}, US paid users, ${platform === 'ios' ? 'iOS' : 'Android'}, Q3 2026`, value: row[day], sourceId: 'appsflyer-gaming-q3-2026', verdict: singleVerdict(input[day]!, row[day]) });
    if (input.d1 !== undefined) context.push({ day: 'd1', you: input.d1, label: 'Games vertical', value: ref.adjust.verticalD1.Games, sourceId: 'adjust-2024', verdict: singleVerdict(input.d1, ref.adjust.verticalD1.Games) });
  }

  const subscription = subscriptionRows(input, ref);
  const leaks = STAGES.filter(s => comparable || s === 'trial' || s === 'renewal')
    .map(s => gapFor(s, input, points, subscription, ref)).filter((l): l is Leak => !!l)
    .sort((a, b) => b.gap - a.gap || STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage));
  const tests: PlannedTest[] = leaks.slice(0, 3).map((l, i) => ({ ...STAGE_ADVICE[l.stage], rank: i + 1, status: l.gap >= LEAK_GAP ? 'leak' : 'watch', why: `${l.you} vs ${l.bench}.` }));
  const score = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const headline = headlineFor(leaks[0], comparable, input);

  const curve = DAYS.filter(d => input[d] !== undefined).map(d => `D${DAY_NUMBER[d]} ${pct(input[d]!)}`).join(', ');
  const bench = points.filter(p => p.bench).map(p => `D${DAY_NUMBER[p.day]} ${p.bench!.printed}`).join(', ');
  const subs = subscription.map(s => `${s.label} ${pct(s.you)}`).join(', ');
  const parts = (withTests: boolean) => [
    `Retention Doctor, ${category.label}${input.genre && category.id === 'games' ? ` (${input.genre})` : ''}, ${input.definition} retention: ${curve}.${subs ? ` ${subs}.` : ''}`,
    comparable && bench ? `Benchmarks: ${bench}.` : !comparable ? 'Rolling definition, not compared.' : '',
    leaks[0] && leaks[0].gap >= LEAK_GAP ? `Biggest leak: ${STAGE_ADVICE[leaks[0].stage].label}.` : '',
    withTests && tests.length ? `Tests: ${tests.map(t => `${t.rank}) ${t.title}`).join(' ')}.` : '',
    'Which test would you run first, and what am I missing?',
  ].filter(Boolean).join(' ');
  // The team-roast hand-off takes 600 characters: drop the test titles before cutting the question.
  const brief = parts(true).length <= 600 ? parts(true) : parts(false);
  const sourceIds = [...new Set([...points.flatMap(p => p.bench ? [p.bench.sourceId] : []), ...context.map(c => c.sourceId), ...subscription.map(s => s.sourceId)])];
  return { errors, warnings, comparable, refusal, category, points, context, subscription, leaks, tests, score, headline, chatBrief: brief.length > 600 ? brief.slice(0, 597).trimEnd() + '…' : brief, sourceIds };
}

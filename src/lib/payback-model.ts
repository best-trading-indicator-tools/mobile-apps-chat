// Deterministic, local-only scenario arithmetic. No fitted benchmark or causal claim.
export type ForecastInput = {
  audience: 'app' | 'saas'; start: string; media: number; upfront: number; acquired: number;
  conversion: number; price: number; annual: boolean; churn: number; fee: number;
  refund: number; service: number; trialDays: number; payoutDays: number; months: number;
};
export const PAYBACK_DEFAULTS: ForecastInput = {
  audience: 'app', start: '2026-11-01', media: 1000, upfront: 100, acquired: 500,
  conversion: 4, price: 19, annual: false, churn: 8, fee: 15,
  refund: 3, service: 1.5, trialDays: 7, payoutDays: 30, months: 12,
};
export const PAYBACK_LIMITS = {
  media: [0, 1e7], upfront: [0, 1e7], acquired: [1, 1e7], conversion: [0, 100],
  price: [0, 100000], churn: [0, 100], fee: [0, 100], refund: [0, 100],
  service: [0, 100000], trialDays: [0, 90], payoutDays: [0, 180], months: [1, 24],
} as const;
export type Point = { day: number; receipts: number; service: number; contribution: number; balance: number };
export type PaybackResult = {
  points: Point[]; spend: number; acquired: number; payback: number | null;
  cashNeeded: number; endBalance: number; maxMediaCost: number; mediaCost: number;
};
const DAY = 86400000;
export function validDate(value: unknown): value is string {
  return typeof value === 'string' && /^20\d{2}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}
export function normalizeForecast(value: unknown): ForecastInput {
  const raw = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const result = { ...PAYBACK_DEFAULTS };
  for (const key of Object.keys(PAYBACK_LIMITS) as (keyof typeof PAYBACK_LIMITS)[]) {
    const v = raw[key]; const [min, max] = PAYBACK_LIMITS[key];
    if (typeof v === 'number' && Number.isFinite(v)) result[key] = Math.max(min, Math.min(max, v));
  }
  result.months = Math.round(result.months); result.trialDays = Math.round(result.trialDays); result.payoutDays = Math.round(result.payoutDays);
  result.audience = raw.audience === 'saas' ? 'saas' : 'app'; result.annual = raw.annual === true;
  if (validDate(raw.start)) result.start = raw.start;
  return result;
}
export function addMonths(time: number, months: number) {
  const base = new Date(time);
  const last = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth()+months+1, 0)).getUTCDate();
  return Date.UTC(base.getUTCFullYear(), base.getUTCMonth()+months, Math.min(base.getUTCDate(), last));
}
function summarize(points: Point[], media: number, upfront: number, acquired: number): PaybackResult {
  const last = points.at(-1)!;
  // First recorded nonnegative balance after the last deficit, within the supplied horizon.
  // Later refunds/costs can reverse an earlier crossing. Sparse observed rows never imply an exact day.
  let lastDeficit = -1;
  points.forEach((p, i) => { if (p.balance < -1e-8) lastDeficit = i; });
  const payback = last.balance >= -1e-8 ? points[lastDeficit+1]?.day ?? null : null;
  return { points, spend: media+upfront, acquired, payback,
    cashNeeded: Math.max(media+upfront, ...points.map(p => -p.balance), 0), endBalance: last.balance,
    maxMediaCost: (last.contribution-upfront)/acquired, mediaCost: media/acquired };
}
export function forecastPayback(value: ForecastInput): PaybackResult {
  const s = normalizeForecast(value); const start = Date.parse(s.start); const end = addMonths(start, s.months);
  const days = Math.round((end-start)/DAY); const firstPayment = start+s.trialDays*DAY;
  const credits = new Map<number, number>(); const costs = Array<number>(days).fill(0);
  const termMonths = s.annual ? 12 : 1;
  for (let renewal = 0; renewal <= 24; renewal++) {
    const from = addMonths(firstPayment, renewal*termMonths); if (from >= end) break;
    const to = addMonths(firstPayment, (renewal+1)*termMonths);
    const active = s.acquired*s.conversion/100*Math.pow(1-s.churn/100, renewal);
    const chargeDay = Math.round((from-start)/DAY); const receiptDay = chargeDay+s.payoutDays;
    // Price excludes sales tax. Fees apply to retained revenue; provider-specific exceptions are a scenario limitation.
    const cash = active*s.price*(1-s.refund/100)*(1-s.fee/100);
    credits.set(receiptDay, (credits.get(receiptDay) ?? 0)+cash);
    const dailyService = active*s.service*termMonths/((to-from)/DAY);
    for (let d = Math.max(0, chargeDay); d < Math.min(days, Math.round((to-start)/DAY)); d++) costs[d] += dailyService;
  }
  let receipts = 0; let service = 0; const points: Point[] = [];
  for (let day = 0; day < days; day++) {
    receipts += credits.get(day) ?? 0; service += costs[day];
    const contribution = receipts-service;
    points.push({ day, receipts, service, contribution, balance: contribution-s.media-s.upfront });
  }
  return summarize(points, s.media, s.upfront, s.acquired);
}
export type Observation = { day: number; receipts: number; service: number };
export function observedPayback(rows: Observation[], media: number, upfront: number, acquired: number): PaybackResult {
  if (!rows.length) throw Error('Add at least one measured checkpoint.');
  for (const [name, value, min] of [['Ad spend',media,0],['Other upfront costs',upfront,0],['Acquired users',acquired,1]] as const) {
    if (!Number.isFinite(value) || value < min || value > 1e7) throw Error(`${name} is outside the supported range.`);
  }
  let previousDay = -1; let previousCost = 0;
  for (const row of rows) {
    if (!Number.isInteger(row.day) || row.day < 0 || row.day > 730 || row.day <= previousDay) throw Error('Days must increase without duplicates, from 0 to 730.');
    if (!Number.isFinite(row.receipts) || Math.abs(row.receipts) > 1e9) throw Error('Enter finite cumulative net receipts. Negative receipts are allowed for refunds.');
    if (!Number.isFinite(row.service) || row.service < previousCost || row.service > 1e9) throw Error('Cumulative service costs must be nonnegative and cannot decrease.');
    previousDay = row.day; previousCost = row.service;
  }
  const points = rows.map(r => ({ ...r, contribution: r.receipts-r.service, balance: r.receipts-r.service-media-upfront }));
  return summarize(points, media, upfront, acquired);
}
// Deliberately a small public schema, not a pretend universal RevenueCat/Stripe/ads importer.
// No identifiers, dates or credentials belong in this aggregate checkpoint CSV.
export function parsePaybackCsv(csv: string): Observation[] {
  if (csv.length > 100000) throw Error('Use a CSV smaller than 100 KB.');
  const lines = csv.replace(/^\uFEFF/, '').trim().split(/\r?\n/).filter(line => line.trim());
  const fields = (line: string) => line.split(',').map(s => s.trim().replace(/^"([^"\n]*)"$/, '$1'));
  if (fields(lines.shift() ?? '').join(',') !== 'day,net_receipts,service_cost') throw Error('Use these exact columns: day,net_receipts,service_cost. Values are cumulative, in one currency.');
  if (lines.length > 731) throw Error('Use at most 731 daily checkpoints.');
  const rows = lines.map((line, i) => {
    const values = fields(line);
    if (values.length !== 3 || values.some(v => !/^-?\d+(?:\.\d+)?$/.test(v))) throw Error(`Row ${i+2}: enter three plain numbers without currency symbols or thousands separators.`);
    const [day, receipts, service] = values.map(Number); return { day, receipts, service };
  });
  observedPayback(rows, 0, 0, 1); return rows;
}
export const PAYBACK_CSV_TEMPLATE = 'day,net_receipts,service_cost\n0,0,0\n7,0,0\n30,0,0\n60,0,0\n90,0,0\n';
export function exportPaybackCsv(result: PaybackResult) {
  return 'day,net_receipts,service_cost,contribution,cash_after_acquisition\n'+result.points.map(p => [p.day, p.receipts.toFixed(2), p.service.toFixed(2), p.contribution.toFixed(2), p.balance.toFixed(2)].join(',')).join('\n');
}

import 'server-only';
import raw from '../../../content/research/retention-benchmarks.json';
import { BENCHMARK_TABLES as T, REPORTS, getTable } from '@/lib/seo/benchmarks';
import { REGIONS, type Region, type RetentionReference, type SourceInfo, type Split } from './diagnose';

// The dated sources behind the Retention Doctor. Day-N retention comes from content/research/retention-benchmarks.json;
// trial, cancellation and renewal benchmarks from the same Adapty tables as /benchmarks, so nothing is typed twice.

const split = (cell: string): Split | undefined => {
  const m = cell.match(/^([\d.]+)\s*\(([\d.]+)–([\d.]+);\s*p90\s*([\d.]+)\)/);
  return m ? { median: +m[1], p25: +m[2], p75: +m[3], p90: +m[4] } : undefined;
};

function trialToPaid(): RetentionReference['trialToPaid'] {
  const t = getTable(T.trialPaid());
  const out: RetentionReference['trialToPaid'] = {};
  for (const row of t.rows) {
    const byRegion: Partial<Record<Region, Split>> = {};
    for (const r of REGIONS) { const i = t.header.indexOf(r); const s = i > 0 ? split(row[i]) : undefined; if (s) byRegion[r] = s; }
    out[row[0]] = byRegion;
  }
  return out;
}

function cancel24h(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const row of getTable(T.cancelVsPaid).rows) out[row[0]] = Number(row[1]);
  const all = getTable(T.drop).rows.find(r => r[0] === 'Trials canceled within 24 hours');
  if (all) out['All categories'] = Number(all[1].replace('%', ''));
  return out;
}

function firstRenewal(): number {
  const row = getTable({ report: 'adapty-subscriptions', title: 'Full funnel (global averages)' }).rows.find(r => r[0] === '1st renewal');
  if (!row) throw new Error('Missing Adapty first-renewal benchmark');
  return Number(row[1].replace('%', ''));
}

const s = raw.sources;
const info = (id: string, x: { publisher: string; title: string; url: string; publishedAt: string; dataPeriod: string; sample: string; statistic: string; definition: string; limits: string }): SourceInfo =>
  ({ id, publisher: x.publisher, title: x.title, url: x.url, publishedAt: x.publishedAt, dataPeriod: x.dataPeriod, sample: x.sample, statistic: x.statistic, definition: x.definition, limits: x.limits });

let cached: RetentionReference | undefined;
export function retentionReference(): RetentionReference {
  if (cached) return cached;
  const paywalls = REPORTS.adapty, subs = REPORTS['adapty-subscriptions'];
  cached = {
    checkedAt: raw.checkedAt,
    sources: {
      'adjust-2024': info('adjust-2024', s['adjust-2024']),
      'gameanalytics-2026': info('gameanalytics-2026', s['gameanalytics-2026']),
      'appsflyer-gaming-q3-2026': info('appsflyer-gaming-q3-2026', s['appsflyer-gaming-q3-2026']),
      'adapty-paywalls-2026': { id: 'adapty-paywalls-2026', publisher: 'Adapty', title: 'State of Paywalls 2026', url: paywalls.url, publishedAt: '2026', dataPeriod: paywalls.period, sample: '78,000+ paywalls from 30,000+ apps using Adapty, App Store only.', statistic: 'Median per app; the middle half is p25–p75.', definition: 'Trial → paid: trials that convert to a first payment. Day-one cancellations: trials with auto-renew turned off within 24 hours.', limits: 'App Store only, Adapty customers only.' },
      'adapty-subscriptions-2026': { id: 'adapty-subscriptions-2026', publisher: 'Adapty', title: 'State of In-App Subscriptions 2026', url: subs.url, publishedAt: '2026', dataPeriod: subs.period, sample: 'Apps using Adapty.', statistic: 'Global average across categories and plan lengths.', definition: 'First renewal: paying subscribers who renew after their first paid period.', limits: 'A global average mixes weekly, monthly and annual plans, so compare it with your own plan mix in mind.' },
    },
    adjust: { rows: { all: s['adjust-2024'].rows.all, ios: s['adjust-2024'].rows.ios, android: s['adjust-2024'].rows.android }, verticalD1: s['adjust-2024'].verticalD1 },
    gameanalytics: s['gameanalytics-2026'].percentiles,
    appsflyer: s['appsflyer-gaming-q3-2026'].usRows,
    trialToPaid: trialToPaid(),
    cancel24h: cancel24h(),
    firstRenewal: firstRenewal(),
  };
  return cached;
}

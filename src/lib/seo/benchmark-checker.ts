import { BENCHMARK_TABLES as T, REPORTS, getTable, type TableRef } from './benchmarks';
// Quartiles for "where does my number sit?", read from the same dated report tables as /benchmarks.
// Nothing is typed by hand: a table change updates the checker, the MCP tool and the page together.

import type { CheckerMetric, Quartiles } from './benchmark-position';
export { positionOf, type CheckerMetric, type Position, type Quartiles } from './benchmark-position';


const num = (s: string) => Number(s.replace(/[$,%~≈\s]/g, ''));

/** "2.75 (1.03–6.00; p90 10.36)" → quartiles. */
function parseRange(value: string): Quartiles | undefined {
  const m = value.match(/^([\d.]+)\s*\(([\d.]+)–([\d.]+);\s*p90\s*([\d.]+)\)/);
  return m ? { median: +m[1], p25: +m[2], p75: +m[3], p90: +m[4] } : undefined;
}

function adaptyMetric(id: string, label: string, ref: TableRef, measures: string, benchmark: string): CheckerMetric {
  const t = getTable(ref);
  const segments: CheckerMetric['segments'] = {};
  for (const row of t.rows) {
    const regions: Record<string, Quartiles> = {};
    t.header.slice(1).forEach((region, i) => {
      const q = parseRange(row[i + 1] ?? '');
      if (q) regions[region === 'All' ? 'All regions' : region] = q;
    });
    if (Object.keys(regions).length) segments[row[0]] = regions;
  }
  const r = REPORTS[ref.report];
  return { id, label, unit: '%', better: 'higher', measures, benchmark, mentor: r.mentor, source: { name: r.name, period: r.period, url: t.source }, segments };
}

const META: [id: string, row: string, label: string, unit: '%' | '$', better: 'higher' | 'lower', measures: string][] = [
  ['meta-cpm', 'CPM', 'Meta CPM', '$', 'lower', 'Cost per 1,000 impressions'],
  ['meta-ctr', 'CTR (link)', 'Meta link CTR', '%', 'higher', 'Link clicks ÷ impressions'],
  ['meta-cpc', 'CPC (link)', 'Meta cost per link click', '$', 'lower', 'Spend ÷ link clicks'],
  ['meta-hook-rate', 'Video hook rate', 'Video hook rate', '%', 'higher', '3-second video views ÷ impressions'],
  ['meta-cpi', 'CPI', 'Meta cost per install', '$', 'lower', 'Spend ÷ installs'],
  ['meta-cost-per-trial', 'Cost per trial (D7)', 'Meta cost per trial (day 7)', '$', 'lower', 'Spend ÷ trials started within 7 days'],
  ['meta-cost-per-payer', 'Cost per paying user (D7)', 'Meta cost per paying user (day 7)', '$', 'lower', 'Spend ÷ payers within 7 days'],
  ['meta-roas', 'D7 gross ROAS', 'Meta day-7 gross ROAS', '%', 'higher', 'Gross revenue in 7 days ÷ spend'],
];

function metaMetrics(): CheckerMetric[] {
  const t = getTable(T.metaOverall);
  const r = REPORTS['adapty-meta-ads'];
  return META.flatMap(([id, row, label, unit, better, measures]) => {
    const found = t.rows.find(x => x[0] === row);
    const range = found?.[2]?.match(/([\d.]+)\D+([\d.]+)/);
    if (!found || !range) return [];
    const q: Quartiles = { p25: +range[1], median: num(found[1]), p75: +range[2] };
    return [{ id, label, unit, better, measures, benchmark: id === 'meta-roas' || id === 'meta-cost-per-payer' ? 'meta-ads-roas' : 'meta-ads', mentor: r.mentor,
      source: { name: r.name, period: r.period, url: t.source }, segments: { 'All apps': { 'All regions': q } } }];
  });
}

let cached: CheckerMetric[] | undefined;
export function checkerMetrics(): CheckerMetric[] {
  return cached ??= [
    adaptyMetric('view-to-paid', 'Paywall view → paid (30 days)', T.viewPaid(), 'People who saw the paywall and paid within 30 days, with or without a trial', 'paywall-conversion-rate'),
    adaptyMetric('trial-start', 'Paywall view → trial start', T.trialStart(), 'People who saw the paywall and started a trial (apps that offer trials)', 'trial-start-rate'),
    adaptyMetric('trial-to-paid', 'Trial → paid', T.trialPaid(), 'Trials that converted to a first payment', 'trial-to-paid-conversion'),
    ...metaMetrics(),
  ];
}


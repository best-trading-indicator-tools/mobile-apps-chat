import claims from '../../../content/verified-claims.json';
import { FOUNDERS } from '@/data/founders.generated';
import type { Founder } from '@/lib/founders';
import { isPersonProfile, lastChecked } from './founder-profile';

type Claim = { slug: string; url: string; text: string; note?: string };
const CLAIMS = claims as Claim[];

export type RevenueRow = {
  founder: Founder;
  monthly: number;
  monthlyUpper?: number;
  label: string;
  asOf: string;
  source?: string;
  historical: boolean;
  captured: boolean;
};

export const REVENUE_ROWS: RevenueRow[] = FOUNDERS
  .filter(founder => isPersonProfile(founder) && founder.mrr)
  .map(founder => {
    const mrr = founder.mrr!;
    return {
      founder, monthly: mrr.monthly, monthlyUpper: mrr.monthlyUpper, label: mrr.label, asOf: mrr.asOf, source: mrr.source,
      historical: /historical|pre-exit|at the time/i.test(mrr.label),
      captured: CLAIMS.some(claim => claim.slug === founder.slug && claim.url === mrr.source),
    };
  })
  .sort((a, b) => b.monthly - a.monthly || a.founder.name.localeCompare(b.founder.name));

/** Claims where checking the original post changed who the number belongs to. */
export const CORRECTIONS = CLAIMS.filter(claim => claim.note).map(claim => ({ ...claim, founder: FOUNDERS.find(f => f.slug === claim.slug) }));

export function revenueStats(rows = REVENUE_ROWS) {
  const values = rows.map(row => row.monthly).sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  const median = values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
  return {
    count: rows.length,
    median,
    over100k: rows.filter(row => row.monthly >= 100_000).length,
    captured: rows.filter(row => row.captured).length,
    lastChecked: rows.map(row => lastChecked(row.founder)).filter(Boolean).sort().at(-1),
  };
}

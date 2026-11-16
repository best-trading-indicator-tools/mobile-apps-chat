// Client-safe part of the benchmark checker: types and the position wording. No report tables here.

export type Quartiles = { p25: number; median: number; p75: number; p90?: number };
export type CheckerMetric = {
  id: string; label: string; unit: '%' | '$'; better: 'higher' | 'lower';
  measures: string; benchmark: string; mentor: string; source: { name: string; period: string; url: string };
  /** segment (category, or "All apps") → region → quartiles */
  segments: Record<string, Record<string, Quartiles>>;
};

export type Position = { band: 'bottom' | 'below' | 'above' | 'top' | 'top10'; sentence: string };

/** Where a value sits, worded for the metric's direction (lower is better for costs). */
export function positionOf(metric: Pick<CheckerMetric, 'better' | 'unit'>, q: Quartiles, value: number): Position {
  const fmt = (v: number) => metric.unit === '$' ? `$${v.toFixed(2)}` : `${+v.toFixed(2)}%`;
  // Costs: low is good, so the best quarter sits below the 25th percentile and the weakest above the 75th.
  if (metric.better === 'lower') {
    if (value <= q.p25) return { band: 'top', sentence: `${fmt(value)} is in the cheapest quarter of apps (at or below ${fmt(q.p25)}).` };
    if (value <= q.median) return { band: 'above', sentence: `${fmt(value)} is cheaper than the median of ${fmt(q.median)}.` };
    if (value <= q.p75) return { band: 'below', sentence: `${fmt(value)} costs more than the median of ${fmt(q.median)}, but is not in the most expensive quarter.` };
    return { band: 'bottom', sentence: `${fmt(value)} is in the most expensive quarter of apps (above ${fmt(q.p75)}).` };
  }
  if (q.p90 !== undefined && value >= q.p90) return { band: 'top10', sentence: `${fmt(value)} is in the top 10% (the 90th percentile is ${fmt(q.p90)}).` };
  if (value >= q.p75) return { band: 'top', sentence: `${fmt(value)} is in the best quarter of apps (at or above ${fmt(q.p75)}).` };
  if (value >= q.median) return { band: 'above', sentence: `${fmt(value)} is better than the median of ${fmt(q.median)}.` };
  if (value >= q.p25) return { band: 'below', sentence: `${fmt(value)} is below the median of ${fmt(q.median)}, but not in the weakest quarter.` };
  return { band: 'bottom', sentence: `${fmt(value)} is in the weakest quarter of apps (below ${fmt(q.p25)}).` };
}

import { z } from 'zod';

const nonnegative = z.number().finite().nonnegative();
export const metricsSchema = z.object({
  indexBytes: nonnegative, generatedDataBytes: nonnegative, publicCatalogBytes: nonnegative,
  passages: nonnegative, vectors: nonnegative, mentors: nonnegative,
  indexLoadMs: nonnegative, moduleLoadMs: nonnegative, corpusPrepareMs: nonnegative, rssBytes: nonnegative,
  hybridP95Ms: nonnegative, lexicalP95Ms: nonnegative, webContextP95Ms: nonnegative,
  integrationP95Ms: nonnegative, worstFounderHybridP95Ms: nonnegative,
}).strict();
export type Metrics = z.infer<typeof metricsSchema>;
export const snapshotSchema = z.object({
  at: z.string().datetime(), sha: z.string().regex(/^[a-f0-9]{40}$/),
  cohort: z.string().regex(/^v1-[a-z0-9.-]+$/).max(100), metrics: metricsSchema,
}).strict();
export type Snapshot = z.infer<typeof snapshotSchema>;
const MiB = 1024 * 1024;
// Initial operating guardrails, not capacity claims or user-facing SLOs.
export const LIMITS: Partial<Record<keyof Metrics, { warning: number; critical: number; unit: string }>> = {
  indexBytes: { warning: 50 * MiB, critical: 100 * MiB, unit: 'bytes' },
  generatedDataBytes: { warning: 10 * MiB, critical: 25 * MiB, unit: 'bytes' },
  publicCatalogBytes: { warning: 2 * MiB, critical: 5 * MiB, unit: 'bytes' },
  indexLoadMs: { warning: 250, critical: 1000, unit: 'ms' },
  moduleLoadMs: { warning: 2000, critical: 5000, unit: 'ms' },
  corpusPrepareMs: { warning: 500, critical: 2000, unit: 'ms' },
  hybridP95Ms: { warning: 50, critical: 150, unit: 'ms' },
  worstFounderHybridP95Ms: { warning: 50, critical: 150, unit: 'ms' },
  lexicalP95Ms: { warning: 50, critical: 150, unit: 'ms' },
  webContextP95Ms: { warning: 100, critical: 300, unit: 'ms' },
  integrationP95Ms: { warning: 100, critical: 300, unit: 'ms' },
};
export type Finding = { severity: 'warning' | 'critical'; metric: keyof Metrics; reason: string };
export const percentile = (values: number[], p: number) => {
  if (!values.length) throw new Error('Cannot report a percentile without samples');
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.max(0, Math.ceil(sorted.length * p) - 1)];
};
export function readHistory(value: unknown): Snapshot[] {
  const parsed = z.object({ version: z.literal(1), history: z.array(snapshotSchema).max(90) }).safeParse(value);
  if (!parsed.success) throw new Error('Previous health report has an invalid history');
  return parsed.data.history;
}
export function assess(current: Snapshot, history: Snapshot[]) {
  const comparable = history.filter(s => s.cohort === current.cohort && s.at < current.at).sort((a, b) => a.at.localeCompare(b.at));
  const previous = comparable.at(-1);
  const baseline = comparable.slice(-7);
  const findings: Finding[] = [];
  for (const [key, limit] of Object.entries(LIMITS)) {
    const metric = key as keyof Metrics, value = current.metrics[metric];
    if (value >= limit.critical) findings.push({ severity: 'critical', metric, reason: `At or above critical guardrail (${limit.critical} ${limit.unit})` });
    else if (value >= limit.warning) findings.push({ severity: 'warning', metric, reason: `At or above warning guardrail (${limit.warning} ${limit.unit})` });
    // At least three comparable runs, a substantial absolute change, and 2x
    // the rolling median avoid alerting on tiny timing fluctuations.
    if (baseline.length >= 3) {
      const median = percentile(baseline.map(s => s.metrics[metric]), 0.5);
      if (value >= median * 2 && value - median >= limit.warning / 2 && value < limit.warning)
        findings.push({ severity: 'warning', metric, reason: 'More than doubled versus the median of recent comparable runs' });
    }
  }
  return { findings, previous, baselineRuns: baseline.length };
}
export function appendHistory(history: Snapshot[], current: Snapshot) {
  const cutoff = Date.parse(current.at) - 90 * 86400_000;
  return [...history.filter(s => Date.parse(s.at) >= cutoff && s.at < current.at), current].slice(-90);
}

export function markdownReport(current: Snapshot, history: Snapshot[], findings: Finding[], historyStatus: string) {
  const { previous, baselineRuns } = assess(current, history);
  const status = findings.some(f => f.severity === 'critical') ? 'CRITICAL' : findings.length ? 'WARNING' : 'HEALTHY';
  const format = (key: string, value: number) => key.endsWith('Bytes') ? `${(value / MiB).toFixed(2)} MiB` : key.endsWith('Ms') ? `${value.toFixed(2)} ms` : String(value);
  return `# Knowledge health: ${status}\n\nRevision: \`${current.sha}\` · ${current.at}\n\n`
    + `History: ${historyStatus}. Comparable baseline runs: ${baselineRuns}.\n\n`
    + '| Metric | Current | Previous comparable run | Warning / critical |\n| --- | ---: | ---: | ---: |\n'
    + Object.entries(current.metrics).map(([key, value]) => {
      const metric = key as keyof Metrics, limit = LIMITS[metric];
      return `| ${key} | ${format(key, value)} | ${previous ? format(key, previous.metrics[metric]) : 'No baseline'} | ${limit ? `${format(key, limit.warning)} / ${format(key, limit.critical)}` : 'Informational'} |`;
    }).join('\n') + '\n\n'
    + (findings.length ? findings.map(f => `- **${f.severity}** ${f.metric}: ${f.reason}`).join('\n') : 'All measured metrics are within the initial guardrails.')
    + '\n\nOffline, single-process benchmark over every roster entry. Synthetic vectors exercise ranking cost; this is not a semantic-quality test. '
    + 'Module loading includes Node/tsx module work after process launch; index loading measures first file read and JSON parsing. '
    + 'Neither measures full Vercel cold start. Public catalog size is uncompressed generated source, not browser transfer size. '
    + 'RSS is the whole benchmark process, not incremental index memory. No AI/network calls or answer generation. '
    + 'Live timings are sampled in Vercel Logs under `sauce_knowledge_health`.\n';
}

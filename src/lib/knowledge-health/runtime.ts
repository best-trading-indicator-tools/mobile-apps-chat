import 'server-only';

// Fixed event names and numeric fields only. Never accept queries, identities,
// headers, errors, tokens or arbitrary attributes in this logger.
export const RUNTIME_LIMITS = {
  index_load: [250, 1000], corpus_prepare: [50, 150], hybrid_rank: [50, 150],
  query_vector: [2000, 10000], hybrid_total: [2500, 12000],
  web_context: [50, 150], integration_sources: [50, 150], integration_context: [50, 150],
} as const;
type Event = keyof typeof RUNTIME_LIMITS;
type Counts = { bytes?: number; passages?: number; vectors?: number };
type Outcome = 'ok' | 'fallback' | 'error';

export function createKnowledgeLogger(options: {
  enabled: () => boolean; now: () => number; write: (line: string) => void;
}) {
  const state = new Map<Event, { calls: number; slow: number; failures: number; last: number }>();
  return (event: Event, durationMs: number, counts: Counts = {}, outcome: Outcome = 'ok') => {
    try {
      if (!options.enabled() || !Object.hasOwn(RUNTIME_LIMITS, event) || !Number.isFinite(durationMs) || durationMs < 0) return;
      outcome = ['ok', 'fallback', 'error'].includes(outcome) ? outcome : 'error';
      const [warning, critical] = RUNTIME_LIMITS[event];
      const severity = outcome === 'error' || durationMs >= critical ? 'critical' : durationMs >= warning || outcome === 'fallback' ? 'warning' : 'ok';
      const row = state.get(event) ?? { calls: 0, slow: 0, failures: 0, last: -Infinity };
      const first = !state.has(event);
      row.calls++; row.slow += Number(durationMs >= warning); row.failures += Number(outcome !== 'ok');
      state.set(event, row);
      // First event, then every 100 healthy calls; elevated events get priority.
      // At most one entry per event per 10 seconds, even during an outage.
      const now = options.now();
      if (!first && (now - row.last < 10_000 || (severity === 'ok' && row.calls < 100 && !row.slow && !row.failures))) return;
      const safeCounts: Counts = {};
      for (const key of ['bytes', 'passages', 'vectors'] as const) {
        const value = counts[key];
        if (typeof value === 'number' && Number.isSafeInteger(value) && value >= 0) safeCounts[key] = value;
      }
      options.write(JSON.stringify({ marker: 'sauce_knowledge_health', version: 1, event, severity,
        durationMs: Math.round(durationMs * 100) / 100,
        outcome,
        callsSinceLastLog: row.calls, slowSinceLastLog: row.slow, failuresSinceLastLog: row.failures, ...safeCounts }));
      row.calls = 0; row.slow = 0; row.failures = 0; row.last = now;
    } catch { /* Monitoring must never break retrieval. */ }
  };
}

const enabled = () => process.env.SAUCE_KNOWLEDGE_HEALTH === 'enabled'
  || (process.env.SAUCE_KNOWLEDGE_HEALTH !== 'disabled' && process.env.VERCEL_ENV === 'production');
const log = createKnowledgeLogger({ enabled, now: Date.now, write: line => console.info(line) });

export function startKnowledgeTiming(event: Event): (outcome?: Outcome, counts?: Counts) => void {
  if (!enabled()) return () => {};
  const start = performance.now();
  return (outcome: Outcome = 'ok', counts: Counts = {}) => log(event, performance.now() - start, counts, outcome);
}

export function measureKnowledge<T>(event: Event, work: () => T, counts?: Counts): T {
  const finish = startKnowledgeTiming(event);
  try { const result = work(); finish('ok', counts); return result; }
  catch (error) { finish('error', counts); throw error; }
}

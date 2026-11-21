import 'server-only';
import { retentionReference } from './data';
import { CATEGORIES, DAY_NUMBER, VERDICT_LABEL, diagnoseRetention, type RetentionInput } from './diagnose';

// MCP / HTTP view of the Retention Doctor (diagnose_retention). Same function and benchmarks as the website.
const ORIGIN = 'https://gimmethesauce.com';
const RULES = 'Every verdict is computed from dated, published benchmarks; no model call. Benchmarks count classic day-N retention (users active on day N); rolling retention (day N or later) is never compared. Quote each benchmark with its publisher, year, statistic and segment as returned. A fallback benchmark (all verticals instead of the category) must be said as such. Benchmarks describe other apps; they are not targets or forecasts. Tests are sourced practitioner advice, not measured lifts for this app.';

export function diagnoseRetentionTool(input: RetentionInput) {
  const ref = retentionReference();
  const d = diagnoseRetention(input, ref);
  const src = (id: string) => ref.sources[id];
  return {
    toolUrl: `${ORIGIN}/tools/retention-doctor`, checkedAt: ref.checkedAt, rules: RULES,
    errors: d.errors, warnings: d.warnings, category: d.category.label, definition: input.definition,
    comparable: d.comparable, refusal: d.refusal ?? null, headline: d.headline,
    retentionScore: d.score, retentionScoreMeaning: '0–100; 50 = the benchmark median, 75 = the top-quarter line where a source publishes quartiles.',
    points: d.points.map(p => ({ day: DAY_NUMBER[p.day], you: p.you, verdict: VERDICT_LABEL[p.verdict],
      benchmark: p.bench ? { value: p.bench.printed, segment: p.bench.label, statistic: p.bench.stat, source: `${src(p.bench.sourceId).publisher}, ${src(p.bench.sourceId).title}`, url: src(p.bench.sourceId).url, fallback: p.bench.fallback ?? null,
        middleHalf: p.bench.band ? `${p.bench.band.low}–${p.bench.band.high}%` : null } : null })),
    otherBenchmarks: d.context.map(c => ({ day: DAY_NUMBER[c.day], you: c.you, value: `${c.value}%`, segment: c.label, source: src(c.sourceId).publisher, url: src(c.sourceId).url, verdict: VERDICT_LABEL[c.verdict] })),
    subscription: d.subscription.map(s => ({ metric: s.label, you: s.you, benchmark: s.bench, source: `${src(s.sourceId).publisher}, ${src(s.sourceId).title}`, url: src(s.sourceId).url, verdict: s.higherIsBetter ? VERDICT_LABEL[s.verdict] : s.verdict === 'below' ? 'Worse' : s.verdict === 'above' ? 'Better' : VERDICT_LABEL[s.verdict] })),
    stages: d.leaks.map(l => ({ stage: l.stage, leak: l.gap >= 0.15, gapVsBenchmark: l.gap >= 0 ? `${Math.round(l.gap * 100)}% behind` : `${Math.round(-l.gap * 100)}% ahead`, you: l.you, benchmark: l.bench })),
    tests: d.tests.map(t => ({ rank: t.rank, status: t.status, stage: t.label, title: t.title, why: t.why, change: t.change, metric: t.metric, guardrail: t.guardrail, mentors: t.mentors, sources: t.sources.map(s => ({ who: s.who, title: s.title, url: s.url, date: s.date, point: s.point })) })),
    sources: d.sourceIds.map(id => src(id)),
    categories: CATEGORIES.map(c => c.id),
  };
}

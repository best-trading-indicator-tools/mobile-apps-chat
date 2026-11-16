import 'server-only';
import { benchmarkDataset } from './benchmarks';
import { REVENUE_ROWS } from './revenue-index';
import { QUESTIONS } from './questions';
import { ORIGIN } from './site';

// Downloadable copies of the public tables, with the source on every row.
const LICENSE_NOTE = 'Excerpts compiled by GimmeTheSauce with attribution. Benchmark values belong to their publishers; cite the original report. Founder revenue is self-reported and unaudited.';

export function revenueDataset() {
  return REVENUE_ROWS.map(r => ({ founder: r.founder.name, mentor: `${ORIGIN}/chat/${r.founder.slug}`, monthlyUsd: r.monthly, monthlyUsdUpper: r.monthlyUpper ?? null, reported: r.label, asOf: r.asOf, historical: r.historical, source: r.source ?? null }));
}

export function questionsDataset() {
  return QUESTIONS.map(q => ({ question: q.question, answer: q.guidance, limit: q.answerBoundary ?? null, mentor: q.founder.name, topic: q.playbook.name, source: q.sourceUrl, sourceTitle: q.sourceTitle, url: `${ORIGIN}/questions/${q.slug}` }));
}

export function jsonResponse(name: string, rows: object[]) {
  return Response.json({ name, url: `${ORIGIN}/data/${name}.json`, note: LICENSE_NOTE, rows: rows.length, data: rows },
    { headers: { 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' } });
}

export function csvResponse(name: string, rows: Record<string, unknown>[]) {
  const keys = Object.keys(rows[0] ?? {});
  const esc = (v: unknown) => { const s = v === null || v === undefined ? '' : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const body = [keys.join(','), ...rows.map(r => keys.map(k => esc(r[k])).join(','))].join('\n') + '\n';
  return new Response(body, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}.csv"`, 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' } });
}

export { benchmarkDataset };

import { z } from 'zod';
import type { ChatTurn } from './chat-types';
import { appContextText } from './app-profile';

export type PlanningEvidence = { id: string; role: 'user' | 'assistant'; text: string };
export function planningEvidence(messages: ChatTurn[], question: string): PlanningEvidence[] {
  const latest = messages.findLastIndex(m => m.role === 'user');
  let remaining = 18000;
  const result: PlanningEvidence[] = [];
  for (let i = messages.length - 1; i >= 0 && result.length < 8 && remaining > 0; i--) {
    const m = messages[i];
    const raw = (i === latest ? question : m.content) + (m.appContext ? appContextText(m.appContext) : '');
    const text = raw.slice(0, Math.min(6000, remaining));
    remaining -= text.length;
    result.unshift({ id: `turn-${i}`, role: m.role, text });
  }
  return result;
}

const short = z.string().trim().min(1).max(500);
const id = z.string().trim().min(1).max(80);
const count = z.number().finite().min(0).max(1e15);
const evidence = z.object({ turn: id, quote: short });
const calculation = z.object({ operation: z.enum(['sum', 'subtract', 'multiply', 'divide', 'ceilDivide']), inputs: z.array(id).min(2).max(12) });
const quantity = z.object({ id, label: short, unit: id, value: count.nullable(), basis: z.enum(['user', 'proposal', 'unknown', 'derived']),
  evidence: evidence.optional(), calculation: calculation.optional(), subsetOf: id.optional() });
const schema = z.object({
  quantities: z.array(quantity).max(30),
  allocations: z.array(z.object({ pool: id, parts: z.array(id).min(1).max(20) })).max(10),
  comparisons: z.array(z.object({ actual: id, target: id, operator: z.enum(['>=', '>', '<=', '<', '=']), result: z.boolean() })).max(15),
  decisions: z.array(z.object({ denominator: id, ranges: z.array(z.object({ min: count.int(), max: count.int(), action: short })).min(1).max(10) })).max(8),
  timing: z.array(z.object({ label: short, startDay: count, observationDays: count, decisionDay: count })).max(15),
  assumptions: z.array(z.object({ unknown: short, answerQuote: short })).max(12),
  constraints: z.array(z.object({ evidence, answerQuote: short })).max(15),
  answer: z.string().trim().min(1).max(120000),
});
export type PlanningReview = z.infer<typeof schema>;
export type PlanningFinding = { kind: 'planning'; detail: string };
const normalized = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
const numberWords: Record<string, number> = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20 };
function numbers(text: string) {
  // Only parse literals, never execute expressions or follow URLs from model output.
  const clean = text.replace(/https?:\/\/\S+/g, '').replace(/(?<=\d),(?=\d{3}(?:\D|$))/g, '')
    .replace(/\b\d+\s*(?:words?|mots?)\b/gi, '');
  return [...clean.matchAll(/\b(\d+(?:\.\d+)?)(k|m)?\b|\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/gi)]
    .map(m => m[3] ? numberWords[m[3].toLowerCase()] : Number(m[1]) * (m[2]?.toLowerCase() === 'k' ? 1000 : m[2]?.toLowerCase() === 'm' ? 1e6 : 1));
}
const equal = (a: number, b: number) => Math.abs(a - b) <= 1e-8 * Math.max(1, Math.abs(a), Math.abs(b));

/** Validate a compact decision record, not hidden reasoning or a self-awarded score.
 * Semantic relevance still needs the model; structural contradictions cannot pass. */
export function readPlanningReview(raw: string, sources: PlanningEvidence[], question: string): { answer: string; findings: PlanningFinding[]; record?: PlanningReview; diagnostics: Record<string, number> } {
  let data: unknown;
  try { data = JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); } catch { /* Return a fixed finding, never the unchecked envelope. */ }
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    // Only schema paths/codes, never raw output, are echoed into the private repair request.
    const fields = parsed.error.issues.slice(0, 10).map(i => `${i.path.join('.') || 'root'}: ${i.code}`).join('; ');
    const diagnostics: Record<string, number> = { json_format: data === undefined ? 1 : 0, schema_errors: parsed.error.issues.length };
    for (const field of ['quantities', 'allocations', 'comparisons', 'decisions', 'timing', 'assumptions', 'constraints', 'answer']) diagnostics[`schema_${field}`] = parsed.error.issues.filter(i => i.path[0] === field).length;
    for (const expected of ['string', 'number', 'array', 'object']) diagnostics[`expected_${expected}`] = parsed.error.issues.filter(i => i.code === 'invalid_type' && i.expected === expected).length;
    return { answer: '', diagnostics, findings: [{ kind: 'planning', detail: `Return the complete planning JSON record with every required array and the finished answer string. The previous record was missing or malformed. Invalid fields: ${fields}. Omit inapplicable optional keys instead of setting them to null.` }] };
  }
  const r = parsed.data;
  const findings: PlanningFinding[] = [];
  const fail = (detail: string) => findings.push({ kind: 'planning', detail });
  const qs = new Map(r.quantities.map(q => [q.id, q]));
  if (qs.size !== r.quantities.length) fail('Quantity IDs must be unique.');
  const get = (key: string) => { const q = qs.get(key); if (!q) fail(`Unknown quantity reference: ${key}.`); return q; };
  const quoteExists = (e: z.infer<typeof evidence>, userOnly = false) => sources.some(s => s.id === e.turn && (!userOnly || s.role === 'user') && normalized(s.text).includes(normalized(e.quote)));
  const resolving = new Set<string>();
  const resolved = new Map<string, number | null>();
  const value = (key: string): number | null => {
    if (resolved.has(key)) return resolved.get(key)!;
    const q = get(key); if (!q) return null;
    if (resolving.has(key)) { fail(`Circular quantity dependency: ${key}.`); return null; }
    resolving.add(key);
    let result = q.value;
    if (q.basis === 'unknown' && q.value !== null) fail(`${key}: unknown quantities must remain null, not invented counts.`);
    if (q.basis === 'user' && (!q.evidence || !quoteExists(q.evidence, true) || q.value === null || !numbers(q.evidence.quote).some(n => equal(n, q.value!)))) fail(`${key}: a user fact needs an exact user quote containing its numeric value; an assistant proposal is not a user fact.`);
    if (q.basis === 'user' && q.evidence && !normalized(q.evidence.quote).includes(normalized(q.label))) fail(`${key}: copy the population/resource label verbatim from its user quote. Do not rename a paid subgroup as all prospects.`);
    if (q.basis === 'proposal' && q.evidence && !quoteExists(q.evidence)) fail(`${key}: the quoted earlier proposal was not supplied.`);
    if (q.basis === 'derived') {
      if (!q.calculation) { fail(`${key}: a derived quantity needs a calculation.`); result = null; }
      else {
        const args = q.calculation.inputs.map(value);
        if (args.some(n => n === null)) { result = null; if (q.value !== null) fail(`${key}: unknown inputs cannot establish a numeric result.`); }
        else {
          const [a, ...rest] = args as number[];
          result = q.calculation.operation === 'sum' ? (args as number[]).reduce((a, b) => a + b, 0)
            : q.calculation.operation === 'multiply' ? (args as number[]).reduce((a, b) => a * b, 1)
            : q.calculation.operation === 'subtract' ? rest.reduce((a, b) => a - b, a)
            : rest.reduce((a, b) => a / b, a);
          if (q.calculation.operation === 'ceilDivide') result = Math.ceil(result);
          if (!Number.isFinite(result) || result < 0 || q.value === null || !equal(result, q.value)) fail(`${key}: the declared result disagrees with its calculation.`);
        }
      }
    } else if (q.calculation) fail(`${key}: calculations require derived basis.`);
    resolving.delete(key); resolved.set(key, result); return result;
  };
  for (const q of r.quantities) {
    const n = value(q.id);
    if (q.subsetOf) {
      const parent = get(q.subsetOf), total = value(q.subsetOf);
      if (parent?.unit !== q.unit) fail(`${q.id}: a subset and its parent need the same unit.`);
      if (n !== null && total !== null && n > total) fail(`${q.id}: subset ${n} exceeds its parent ${total}. Resize the stage or make it conditional; do not invent participants.`);
      const seen = new Set([q.id]); let next: string | undefined = q.subsetOf;
      while (next) { if (seen.has(next)) { fail(`${q.id}: circular subset relationship.`); break; } seen.add(next); next = qs.get(next)?.subsetOf; }
    }
  }
  for (const a of r.allocations) {
    const pool = get(a.pool), total = value(a.pool), parts = a.parts.map(key => ({ q: get(key), n: value(key) }));
    if (new Set(a.parts).size !== a.parts.length || a.parts.includes(a.pool)) fail(`${a.pool}: an allocation repeats or allocates its own pool.`);
    if (parts.some(p => p.q?.unit !== pool?.unit)) fail(`${a.pool}: allocation units differ.`);
    if (total !== null && parts.every(p => p.n !== null) && parts.reduce((sum, p) => sum + p.n!, 0) > total) fail(`${a.pool}: disjoint allocations exceed available resources.`);
  }
  for (const c of r.comparisons) {
    const actual = value(c.actual), target = value(c.target);
    if (get(c.actual)?.unit !== get(c.target)?.unit) fail('A comparison uses different units.');
    if (actual === null || target === null) { fail('An unknown value cannot establish that a threshold passed or failed.'); continue; }
    const result = c.operator === '>=' ? actual >= target : c.operator === '>' ? actual > target : c.operator === '<=' ? actual <= target : c.operator === '<' ? actual < target : equal(actual, target);
    if (result !== c.result) fail(`${c.actual} ${c.operator} ${c.target}: the claimed threshold result is reversed.`);
  }
  for (const d of r.decisions) {
    const n = value(d.denominator);
    if (n === null || !Number.isSafeInteger(n)) { fail(`${d.denominator}: count decision ranges need a known integer denominator; otherwise give conditional advice.`); continue; }
    let next = 0;
    for (const range of [...d.ranges].sort((a, b) => a.min - b.min)) {
      if (range.min !== next || range.max < range.min || range.max > n) fail(`${d.denominator}: decision ranges must cover 0 through ${n} exactly once, including boundary outcomes.`);
      next = range.max + 1;
    }
    if (next !== n + 1) fail(`${d.denominator}: decision rules omit an outcome.`);
  }
  for (const t of r.timing) if (t.startDay + t.observationDays > t.decisionDay) fail(`${t.label}: the observation cannot finish by the stated decision day. Extend that decision explicitly or label the early checkpoint separately.`);
  for (const a of r.assumptions) if (!normalized(r.answer).includes(normalized(a.answerQuote))) fail(`The answer must visibly qualify this unknown: ${a.unknown}.`);
  for (const c of r.constraints) if (!quoteExists(c.evidence, true) || !normalized(r.answer).includes(normalized(c.answerQuote))) fail('A user constraint needs its exact supplied quote and a matching answer passage preserving it.');
  const explicit = question.split(/(?<=[.!?])\s+/).filter(s => /\b(?:no new|without|exactly|only|must|cannot|can't|do not|don't|at most|no more than)\b/i.test(s) && !/\b(?:words?|mots?)\b/i.test(s));
  for (const s of explicit) if (!r.constraints.some(c => normalized(s).includes(normalized(c.evidence.quote)))) fail(`Account for this current user constraint: ${s.slice(0, 400)}`);
  for (const n of new Set(numbers(question))) if (!r.quantities.some(q => q.basis === 'user' && q.value !== null && equal(q.value, n))) fail(`Preserve the user-supplied quantity ${n} with its actual population/unit; don't replace it with an inferred cohort.`);
  const checks = { quote: /exact user quote|quoted earlier proposal/, label: /copy the population/, quantity: /Preserve the user-supplied quantity/, constraint: /current user constraint|user constraint needs/i, timing: /observation cannot finish/, boundary: /decision ranges|decision rules|count decision/, calculation: /calculation|unknown inputs|dependency/, comparison: /threshold result|comparison|establish that a threshold/, allocation: /allocat|subset/, assumption: /visibly qualify/ };
  return { answer: r.answer, findings, record: r, diagnostics: { structural_errors: findings.length, ...Object.fromEntries(Object.entries(checks).map(([key, re]) => [key, findings.filter(f => re.test(f.detail)).length])) } };
}

export const PLANNING_REVIEW_PROTOCOL = `PLANNING OUTPUT CONTRACT
For this planning question, return ONLY one JSON object, no fences or prose outside it. The app displays only answer. Before writing answer, fill the compact factual decision record below. This is not a chain of thought: record quantities, dependencies, assumptions and decision rules only. All arrays are required, empty when irrelevant. Do not add decorative quantities. Preserve relevant prior user facts and distinguish prior assistant proposals; a later subgroup count does not redefine earlier populations. If an earlier answer was inconsistent, correct it explicitly without inventing new facts.
Schema:
{"quantities":[{"id":"identifier","label":"population or resource","unit":"people","value":5,"basis":"user|proposal|unknown|derived","evidence":{"turn":"turn-0","quote":"exact source quote"},"subsetOf":"optional parent id","calculation":{"operation":"sum|subtract|multiply|divide|ceilDivide","inputs":["id1","id2"]}}],"allocations":[{"pool":"id","parts":["disjoint allocation id"]}],"comparisons":[{"actual":"id","target":"id","operator":">=|>|<=|<|=","result":true}],"decisions":[{"denominator":"id","ranges":[{"min":0,"max":5,"action":"proposed action"}]}],"timing":[{"label":"outcome","startDay":0,"observationDays":14,"decisionDay":14}],"assumptions":[{"unknown":"missing billing cadence, eligibility, cause, etc.","answerQuote":"exact passage in answer handling it conditionally"}],"constraints":[{"evidence":{"turn":"turn-0","quote":"exact user restriction"},"answerQuote":"exact passage in answer preserving it"}],"answer":"finished user-facing answer, including citations and followup markup"}
Omit optional evidence/subsetOf/calculation keys when inapplicable. Unknown quantities use value:null. For user quantities, copy label as a contiguous phrase verbatim from its evidence quote (it may include the number); do not rename the population. User basis means a supplied input, including a hypothetical or option the user asks to assess; it does not mean that the event occurred. User quantities require exact quoted numbers from planningEvidence (digits or number words); include every current question quantity except its word limit. Derived values require referenced calculations; never infer a whole population from a subgroup. Proposed counts are targets, not observed participants. Include subset relations for sequential cohorts, allocations for simultaneous consumption of a shared pool, comparisons for claims about passing numeric targets, and exhaustive non-overlapping 0..N ranges for count-based continue/change/stop decisions. Unknown cohorts use conditional rules, not fabricated sample sizes. Time starts at actual enrollment/access; distinguish an early diagnostic deadline from later observation. Record and visibly qualify material unknowns and every explicit current restriction. The answer must agree with this record, use the same units, populations, ranges and dates, preserve source limits, and stay within the requested length. Keep the record concise; never display the record itself in answer.`;

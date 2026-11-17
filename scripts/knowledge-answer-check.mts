// Live answer check for new Sauce knowledge (docs/sauce-knowledge-master-prompt.txt, step 4).
// Builds the real website chat prompt for a mentor, asks DeepSeek the question, then has a
// second DeepSeek call grade the answer against the scenario's expected guidance and check
// that research it used is credited to its author. Reads DEEPSEEK_API_KEY from the
// environment or the git-ignored .env.local; the key is never printed or written.
//
//   npm run knowledge:answers -- --source=growth-gems --limit=6
//   npm run knowledge:answers -- --question="Should I add a free trial?" --mentor=marc-louvion
//   npm run knowledge:answers -- --set=scripts/answer-check-priority.json --max-usd=1.5 --concurrency=3
// A --set file lists {mentor, question}; questions matching a quality scenario (shared or the mentor's
// own) are graded against its guidance. Answers use --model (default deepseek-v4-pro, what users get);
// grading uses --judge-model (default deepseek-v4-flash, about four times cheaper).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import baseline from '../content/research/mentor-quality-baseline.json';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { streamChat } from '../src/lib/providers';
import { sharedMarketingDocuments } from '../src/lib/marketing-knowledge';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { priceVoiceUsage, type TokenUsage } from '../src/lib/voice-cost';

type Scenario = { mentor: string; question: string; kind?: 'shared' | 'mentor'; sourceId?: string; guidance?: string; answerBoundary?: string };
type Note = { id: string; author: string; title: string; url: string; summary: string; limits: string; attribution?: string };

const args = new Map<string, string[]>();
for (const arg of process.argv.slice(2)) {
  const [key, ...rest] = arg.replace(/^--/, '').split('=');
  args.set(key, [...(args.get(key) || []), rest.join('=')]);
}
const one = (key: string, fallback: string) => args.get(key)?.at(-1) || fallback;
// DeepSeek keys are "sk-" plus 32 hex characters; accept a key saved without the prefix.
const rawKey = process.env.DEEPSEEK_API_KEY?.trim();
const apiKey = rawKey && /^[0-9a-f]{32}$/i.test(rawKey) ? `sk-${rawKey}` : rawKey;
if (!apiKey) {
  console.error('DEEPSEEK_API_KEY is not set. Add it to .env.local (git-ignored) or export it in this shell.');
  process.exit(2);
}
const defaultMentor = one('mentor', 'marc-louvion');
const model = one('model', 'deepseek-v4-pro');
const judgeModel = one('judge-model', 'deepseek-v4-flash');
const limit = Number(one('limit', '40'));
const maxUsd = Number(one('max-usd', '1.5'));
const concurrency = Math.max(1, Number(one('concurrency', '3')));
const source = args.get('source')?.at(-1);
const byId = new Map((sharedMarketingDocuments() as unknown as Note[]).map(note => [note.id, note]));

// Resolve a question to its quality scenario: the shared ones, or the named mentor's own decisions.
function resolve(mentor: string, question: string): Scenario {
  const shared = baseline.sharedMarketing.decisions.find(d => d.question === question);
  if (shared) return { mentor, question, kind: 'shared', sourceId: shared.sourceId, guidance: shared.guidance, answerBoundary: shared.answerBoundary };
  const own = baseline.entries.find(e => e.slug === mentor)?.decisions.find(d => d.question === question);
  if (own) return { mentor, question, kind: 'mentor', sourceId: own.sourceId, guidance: own.guidance, answerBoundary: own.answerBoundary };
  return { mentor, question };
}
const setFile = args.get('set')?.at(-1);
const onlyFile = args.get('only')?.at(-1);
const retry = onlyFile ? new Set((JSON.parse(readFileSync(onlyFile, 'utf8')).results as { question: string; pass: boolean; correct?: string }[])
  .filter(r => !r.pass || !r.correct).map(r => r.question)) : null;
const scenarios: Scenario[] = [
  ...(setFile ? (JSON.parse(readFileSync(setFile, 'utf8')) as { mentor: string; question: string }[]).map(item => resolve(item.mentor, item.question)) : []),
  ...(args.get('question') || []).map(question => resolve(defaultMentor, question)),
  ...(source ? baseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(source)).map(d => resolve(defaultMentor, d.question)) : []),
].filter(s => !retry || retry.has(s.question)).slice(0, limit);
if (!scenarios.length) {
  console.error('Nothing to check: pass --set=<file>, --source=<note id prefix> and/or --question="...".');
  process.exit(2);
}
for (const scenario of scenarios) if (!getFounder(scenario.mentor)) throw new Error(`Unknown mentor: ${scenario.mentor}`);
let spent = 0;

async function ask(useModel: string, persona: string, mode: string, context: string, question: string, effort: 'low' | 'medium', fastJson = false) {
  let text = '';
  const onUsage = (usage: TokenUsage) => { spent += priceVoiceUsage('deepseek', usage).high ?? 0; };
  for await (const chunk of streamChat('deepseek', { apiKey: apiKey!, model: useModel, persona, mode, context, effort, fastJson, onUsage,
    backgroundTask: fastJson, messages: [{ role: 'user', content: question }], signal: AbortSignal.timeout(300000) })) text += chunk;
  return text.trim();
}

// Name words, handles and organisations from the author line, e.g. "Gessica Bicego, fractional CMO",
// "Gabriel A. (@dimtri_G)" or "Felix Boudreau (Head of Growth, Pok Pok)".
const GENERIC = new Set('team research company course text individual speaker attribution only where identified reviewed head growth fractional founder cofounder ceo cmo cto analyst consultant independent sensor tower'.split(' '));
function creditTokens(author: string) {
  return [...new Set(author.replace(/, curated by .*$/, '').split(';').flatMap(part => {
    const name = part.split(/[(,]/)[0].split(/\s+/).map(w => w.replace(/[^\p{L}\p{N}_-]/gu, ''));
    const inner = /\(([^)]*)\)/.exec(part)?.[1].split(',').map(t => t.trim().replace(/^@/, '').replace(/^a /i, '')) || [];
    return [...name, ...inner].filter(t => t.length >= 3 && !GENERIC.has(t.toLowerCase()));
  }))];
}

const COMMON = new Set('about after again also because before being could doesn every first from have into just make more most need only other over same should some than that their them then there these they this those through very what when where which while will with would your youre value users user people really think start test tests trial trials paywall subscription subscriptions price prices pricing plan plans weekly annual monthly'.split(' '));
const words = (text: string) => new Set((text.toLowerCase().match(/[a-z]{5,}/g) || []).map(w => w.replace(/s$/, '')).filter(w => !COMMON.has(w)));
function distinctiveOverlap(sentence: string, note: Note) {
  const noteText = `${note.title} ${note.summary}`;
  const numbers = sentence.match(/\d[\d.,]*%?/g) || [];
  if (numbers.some(n => n.length > 1 && noteText.includes(n))) return true;
  const noteWords = words(noteText);
  return [...words(sentence)].filter(w => noteWords.has(w)).length >= 3;
}

const JUDGE = `You grade one answer from an AI mentor. Reply with JSON only:
{"usedSource": boolean, "credited": boolean, "uncreditedSentences": [string], "correct": "yes" | "partial" | "no", "issues": [string]}
MENTOR CONTEXT is everything the mentor was given. A figure or claim found there is supported, even if the SOURCE NOTE lacks it; flag a claim as invented only if neither the context nor well-known facts support it. Some background data (for example dated paywall benchmarks) is meant to be used without naming its publisher; do not count that as a credit failure.
usedSource: the answer repeats a specific recommendation, figure or example from the SOURCE NOTE.
uncreditedSentences: quote every answer sentence that repeats something specific and distinctive from the SOURCE NOTE (a number, a named company or case, or a particular rule such as how to set a price) while naming no person, company or publisher as its source. General advice that many sources give is not distinctive, and referrals to other mentors or tools are not borrowing. Include sentences inside lists and plans.
credited: true when uncreditedSentences is empty.
correct: "no" if the answer states something false or contradicts the note or the expected guidance; "partial" if it misses an important part of the expected guidance or boundary; else "yes".
issues: short, specific problems, quoting the answer. Empty when there are none.`;

const results: Record<string, unknown>[] = [];
let next = 0, skipped = 0;
async function check(scenario: Scenario) {
  const mentor = getFounder(scenario.mentor)!;
  const prompt = buildChatPrompt(mentor, [{ role: 'user', content: scenario.question }], 'normal', [mentor.slug], null);
  const started = Date.now();
  const answer = await ask(model, prompt.persona, prompt.mode, prompt.context, scenario.question, prompt.effort);
  const own = scenario.kind === 'mentor' ? (KNOWLEDGE[mentor.slug] || []).find(doc => doc.id === scenario.sourceId) : undefined;
  const note: Note | undefined = scenario.kind === 'shared' && scenario.sourceId ? byId.get(scenario.sourceId)
    : own ? { id: own.id, author: mentor.name, title: own.title, url: own.url, summary: own.summary, limits: '' }
    : scenario.guidance ? { id: scenario.sourceId || 'guidance', author: mentor.name, title: 'Persona guidance', url: '', summary: scenario.guidance, limits: scenario.answerBoundary || '' } : undefined;
  // A mentor's own sources are their experience, and background notes are applied without names by design.
  const needsCredit = scenario.kind === 'shared' && note?.attribution !== 'background';
  const inContext = !!note && (prompt.context.includes(`"id":"${note.id}"`) || (!!note.url && prompt.context.includes(note.url)));
  let grade: { usedSource?: boolean; credited?: boolean; uncreditedSentences?: string[]; correct?: string; issues?: string[] } = {};
  if (note) {
    const brief = `MENTOR CONTEXT (truncated):\n${prompt.context.slice(0, 60000)}\n\n---\nQUESTION: ${scenario.question}\n\nSOURCE NOTE AUTHOR: ${note.author}\n\nEXPECTED GUIDANCE: ${scenario.guidance}\nBOUNDARY: ${scenario.answerBoundary}\n\nSOURCE NOTE (${note.author}): ${note.title}\n${note.summary}\nLimits: ${note.limits}\n\nANSWER:\n${answer}`;
    const raw = await ask(judgeModel, JUDGE, '', '', brief, 'low', true);
    try { grade = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { grade = { issues: ['Judge returned no JSON'] }; }
  }
  const tokens = note && needsCredit ? creditTokens(note.author) : [];
  const namesAuthor = !needsCredit || tokens.some(token => answer.toLowerCase().includes(token.toLowerCase()));
  // The grader over-flags general advice; keep a sentence only if it shares a number or at least three distinctive words with the note.
  if (note && grade.uncreditedSentences) grade.uncreditedSentences = grade.uncreditedSentences.filter(sentence => distinctiveOverlap(sentence, note));
  grade.credited = needsCredit && grade.usedSource ? !grade.uncreditedSentences?.length : true;
  const pass = !note || (grade.correct !== 'no' && (!grade.usedSource || (grade.credited !== false && namesAuthor)));
  results.push({ mentor: mentor.slug, kind: scenario.kind ?? 'ad-hoc', question: scenario.question, sourceId: scenario.sourceId, inContext, namesAuthor, creditTokens: tokens, ...grade, pass,
    seconds: Math.round((Date.now() - started) / 1000), answer });
  console.log(`${pass ? 'PASS' : 'FAIL'}  [${mentor.slug}${scenario.kind === 'mentor' ? ', own source' : ''}] ${scenario.question}\n      source in context: ${note ? inContext : 'n/a'} · used: ${grade.usedSource ?? 'n/a'} · credited: ${grade.credited ?? 'n/a'} (names author: ${namesAuthor}) · correct: ${grade.correct ?? 'n/a'}${grade.uncreditedSentences?.length ? `\n      uncredited: ${grade.uncreditedSentences.join(' | ')}` : ''}${grade.issues?.length ? `\n      issues: ${grade.issues.join(' | ')}` : ''}`);
}
async function worker() {
  while (next < scenarios.length) {
    if (spent >= maxUsd) { skipped = scenarios.length - next; next = scenarios.length; break; }
    const scenario = scenarios[next++];
    try { await check(scenario); }
    catch (error) {
      results.push({ mentor: scenario.mentor, question: scenario.question, pass: false, error: String(error).slice(0, 200) });
      console.log(`ERROR [${scenario.mentor}] ${scenario.question}: ${String(error).slice(0, 200)}`);
    }
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));

mkdirSync('output/knowledge-answer-checks', { recursive: true });
const file = `output/knowledge-answer-checks/${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(file, JSON.stringify({ model, judgeModel, set: setFile ?? null, source: source ?? null, spentUsd: Number(spent.toFixed(3)), skipped, checkedAt: new Date().toISOString(),
  note: 'Answers come from the real website prompt (keyword retrieval, no web lookup). Grades come from a second DeepSeek call and are a screen, not a human review.', results }, null, 2) + '\n');
const failed = results.filter(r => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed${skipped ? `, ${skipped} skipped at the $${maxUsd} cap` : ''}. DeepSeek cost about $${spent.toFixed(2)}. Full answers: ${file}`);
process.exit(failed ? 1 : 0);

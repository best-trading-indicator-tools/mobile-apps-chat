// Live answer check for new Sauce knowledge (docs/sauce-knowledge-master-prompt.txt, step 4).
// Builds the real website chat prompt for a mentor, asks DeepSeek the question, then has a
// second DeepSeek call grade the answer against the scenario's expected guidance and check
// that research it used is credited to its author. Reads DEEPSEEK_API_KEY from the
// environment or the git-ignored .env.local; the key is never printed or written.
//
//   npm run knowledge:answers -- --source=growth-gems --limit=6
//   npm run knowledge:answers -- --question="Should I add a free trial?" --mentor=marc-louvion
import { mkdirSync, writeFileSync } from 'node:fs';
import baseline from '../content/research/mentor-quality-baseline.json';
import notes from '../content/research/marketing-knowledge.json';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { streamChat } from '../src/lib/providers';

type Scenario = { question: string; sourceId?: string; guidance?: string; answerBoundary?: string };
type Note = { id: string; author: string; title: string; url: string; summary: string; limits: string };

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
const mentor = getFounder(one('mentor', 'marc-louvion'));
if (!mentor) throw new Error(`Unknown mentor: ${one('mentor', '')}`);
const model = one('model', 'deepseek-v4-pro');
const limit = Number(one('limit', '6'));
const source = args.get('source')?.at(-1);
const byId = new Map((notes as Note[]).map(note => [note.id, note]));

const scenarios: Scenario[] = [
  ...(args.get('question') || []).map(question => ({ question })),
  ...(source ? baseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(source)) : []),
].slice(0, limit);
if (!scenarios.length) {
  console.error('Nothing to check: pass --source=<note id prefix> and/or --question="...".');
  process.exit(2);
}

async function ask(persona: string, mode: string, context: string, question: string, effort: 'low' | 'medium', fastJson = false) {
  let text = '';
  for await (const chunk of streamChat('deepseek', { apiKey: apiKey!, model, persona, mode, context, effort, fastJson,
    backgroundTask: fastJson, messages: [{ role: 'user', content: question }], signal: AbortSignal.timeout(300000) })) text += chunk;
  return text.trim();
}

// Speaker surnames and organisations from the note's author line, e.g. "Felix Boudreau (Head of Growth, Pok Pok)".
function creditTokens(author: string) {
  return [...new Set(author.replace(/, curated by .*$/, '').split(';').flatMap(part => {
    const name = part.split(' (')[0].trim().split(/\s+/);
    const org = /\(([^)]*)\)/.exec(part)?.[1].split(',').at(-1)?.trim();
    return [name.at(-1), org].filter((t): t is string => !!t && t.length >= 4);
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

const results = [];
for (const scenario of scenarios) {
  const prompt = buildChatPrompt(mentor, [{ role: 'user', content: scenario.question }], 'normal', [mentor.slug], null);
  const started = Date.now();
  const answer = await ask(prompt.persona, prompt.mode, prompt.context, scenario.question, prompt.effort);
  const note = scenario.sourceId ? byId.get(scenario.sourceId) : undefined;
  const inContext = !!note && prompt.context.includes(`"id":"${note.id}"`);
  let grade: { usedSource?: boolean; credited?: boolean; uncreditedSentences?: string[]; correct?: string; issues?: string[] } = {};
  if (note) {
    const brief = `MENTOR CONTEXT (truncated):\n${prompt.context.slice(0, 60000)}\n\n---\nQUESTION: ${scenario.question}\n\nSOURCE NOTE AUTHOR: ${note.author}\n\nEXPECTED GUIDANCE: ${scenario.guidance}\nBOUNDARY: ${scenario.answerBoundary}\n\nSOURCE NOTE (${note.author}): ${note.title}\n${note.summary}\nLimits: ${note.limits}\n\nANSWER:\n${answer}`;
    const raw = await ask(JUDGE, '', '', brief, 'low', true);
    try { grade = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { grade = { issues: ['Judge returned no JSON'] }; }
  }
  const tokens = note ? creditTokens(note.author) : [];
  const namesAuthor = tokens.some(token => answer.toLowerCase().includes(token.toLowerCase()));
  // The grader over-flags general advice; keep a sentence only if it shares a number or at least three distinctive words with the note.
  if (note && grade.uncreditedSentences) grade.uncreditedSentences = grade.uncreditedSentences.filter(sentence => distinctiveOverlap(sentence, note));
  grade.credited = grade.usedSource ? !grade.uncreditedSentences?.length : true;
  const pass = !note || (grade.correct !== 'no' && (!grade.usedSource || (grade.credited !== false && namesAuthor)));
  results.push({ question: scenario.question, sourceId: scenario.sourceId, inContext, namesAuthor, creditTokens: tokens, ...grade, pass,
    seconds: Math.round((Date.now() - started) / 1000), answer });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${scenario.question}\n      source in context: ${note ? inContext : 'n/a'} · used: ${grade.usedSource ?? 'n/a'} · credited: ${grade.credited ?? 'n/a'} (names author: ${namesAuthor}) · correct: ${grade.correct ?? 'n/a'}${grade.uncreditedSentences?.length ? `\n      uncredited: ${grade.uncreditedSentences.join(' | ')}` : ''}${grade.issues?.length ? `\n      issues: ${grade.issues.join(' | ')}` : ''}`);
}

mkdirSync('output/knowledge-answer-checks', { recursive: true });
const file = `output/knowledge-answer-checks/${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(file, JSON.stringify({ mentor: mentor.slug, model, source: source ?? null, checkedAt: new Date().toISOString(),
  note: 'Answers come from the real website prompt (keyword retrieval, no web lookup). Grades come from a second DeepSeek call and are a screen, not a human review.', results }, null, 2) + '\n');
const failed = results.filter(r => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed. Full answers: ${file}`);
process.exit(failed ? 1 : 0);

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
const apiKey = process.env.DEEPSEEK_API_KEY;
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

// Speaker surnames and organisations from the note's author line, e.g. "Vitaly (Adapty)".
function creditTokens(author: string) {
  return [...new Set(author.replace(/, curated by .*$/, '').split(/;|, /).flatMap(part => {
    const org = /\(([^)]+)\)/.exec(part)?.[1]?.split(/[,;/]/)[0]?.replace(/^(?:CEO|Head of [\w &]+|formerly|co-founder|founder),?\s*/i, '').trim();
    const name = part.replace(/\(.*?\)/g, '').trim().split(/\s+/).filter(Boolean);
    return [name.at(-1), org].filter((t): t is string => !!t && t.length >= 4);
  }))];
}

const JUDGE = `You grade one answer from an AI mentor. Reply with JSON only:
{"usedSource": boolean, "credited": boolean, "correct": "yes" | "partial" | "no", "issues": [string]}
usedSource: the answer uses the SOURCE NOTE's advice, figures or examples.
credited: every use of that note names its author (person or company) in the same sentence. If usedSource is false, credited is true.
correct: "no" if the answer states something false or contradicts the source or expected guidance; "partial" if it misses an important part of the expected guidance or boundary; else "yes".
issues: short, specific problems, quoting the answer. Empty when there are none.`;

const results = [];
for (const scenario of scenarios) {
  const prompt = buildChatPrompt(mentor, [{ role: 'user', content: scenario.question }], 'normal', [mentor.slug], null);
  const started = Date.now();
  const answer = await ask(prompt.persona, prompt.mode, prompt.context, scenario.question, prompt.effort);
  const note = scenario.sourceId ? byId.get(scenario.sourceId) : undefined;
  const inContext = !!note && prompt.context.includes(`"id":"${note.id}"`);
  let grade: { usedSource?: boolean; credited?: boolean; correct?: string; issues?: string[] } = {};
  if (note) {
    const brief = `QUESTION: ${scenario.question}\n\nEXPECTED GUIDANCE: ${scenario.guidance}\nBOUNDARY: ${scenario.answerBoundary}\n\nSOURCE NOTE (${note.author}): ${note.title}\n${note.summary}\nLimits: ${note.limits}\n\nANSWER:\n${answer}`;
    const raw = await ask(JUDGE, '', '', brief, 'low', true);
    try { grade = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); } catch { grade = { issues: ['Judge returned no JSON'] }; }
  }
  const tokens = note ? creditTokens(note.author) : [];
  const namesAuthor = tokens.some(token => answer.toLowerCase().includes(token.toLowerCase()));
  const pass = !note || (grade.correct !== 'no' && (!grade.usedSource || (grade.credited !== false && namesAuthor)));
  results.push({ question: scenario.question, sourceId: scenario.sourceId, inContext, namesAuthor, creditTokens: tokens, ...grade, pass,
    seconds: Math.round((Date.now() - started) / 1000), answer });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${scenario.question}\n      source in context: ${note ? inContext : 'n/a'} · used: ${grade.usedSource ?? 'n/a'} · credited: ${grade.credited ?? 'n/a'} (names author: ${namesAuthor}) · correct: ${grade.correct ?? 'n/a'}${grade.issues?.length ? `\n      issues: ${grade.issues.join(' | ')}` : ''}`);
}

mkdirSync('output/knowledge-answer-checks', { recursive: true });
const file = `output/knowledge-answer-checks/${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
writeFileSync(file, JSON.stringify({ mentor: mentor.slug, model, source: source ?? null, checkedAt: new Date().toISOString(),
  note: 'Answers come from the real website prompt (keyword retrieval, no web lookup). Grades come from a second DeepSeek call and are a screen, not a human review.', results }, null, 2) + '\n');
const failed = results.filter(r => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed. Full answers: ${file}`);
process.exit(failed ? 1 : 0);

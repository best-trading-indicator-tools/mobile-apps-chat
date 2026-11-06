import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash, randomInt } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import cases from '../tests/fixtures/answer-quality-cases.json';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { streamCheckedChat, answerFindings } from '../src/lib/answer-quality';
import { getFounder } from '../src/lib/founders';
import { mentorContext, teamDeliveryContext, roundWordLimit } from '../src/lib/mentor-context';
import { emptyAppProfile, cleanAppContext } from '../src/lib/app-profile';
import { visibleWordCount } from '../src/lib/answer-guidance';
import { streamChat, describeError } from '../src/lib/providers';
import { knowledgeQuery } from '../src/lib/knowledge';
import { resolvedKnowledgeQuery } from '../src/lib/knowledge-intent';
import { priceVoiceUsage, type TokenUsage } from '../src/lib/voice-cost';
import type { ChatTurn } from '../src/lib/chat-types';

const arg = (name: string) => process.argv.find(value => value.startsWith(`--${name}=`))?.slice(name.length + 3);
const run = process.argv.includes('--run');
const out = resolve(arg('output') || '/tmp/sauce-answer-evaluation');
const budget = Number(arg('budget') || 10);
if (!Number.isFinite(budget) || budget <= 0 || budget > 10) throw Error('Use an explicit estimate budget up to $10; no owner refresh budget is used.');
const model = 'gpt-6-astra';
const key = process.env.SAUCE_EVAL_API_KEY;
if (run && !key) throw Error('Set SAUCE_EVAL_API_KEY in memory. Never place it in a file or command argument.');
mkdirSync(out, { recursive: true });
if (run && existsSync(join(out, 'results.json'))) throw Error('Output already contains results. Preserve it and use a new output directory.');
const sha = (text: string) => createHash('sha256').update(text).digest('hex');
const protocol = { cases, model, effort: 'low', mode: 'normal', outputCapPerCall: 6000,
  commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  workingDiffSha256: sha(execFileSync('git', ['diff', 'HEAD'], { encoding: 'utf8' })),
  design: 'Eight frozen scenarios, one generation each, production prompt/quality functions and current sequential team delivery. Draft plus review, no answer regeneration. Keyword retrieval; no live web or semantic embeddings. Fictional product memories in one case. This is a regression pilot, not consumer ChatGPT or an independent superiority assessment.',
  cost: { estimatedCapUsd: budget, billing: 'Usage-based estimate, not invoice. Unreported provider retries may be missing.' },
  rubric: ['Correct calculations and conclusions', 'Respects all constraints and total length', 'Attribution supported by exact source with limits', 'Relevant real visual with correct identity when requested', 'Usable deliverable when requested', 'Relevant memory applied without inventing outcomes', 'Distinct team contributions and one synthesis'],
};
writeFileSync(join(out, 'protocol.json'), JSON.stringify(protocol, null, 2));
const results: unknown[] = [], usageRecords: { case: string; slug: string; usage: TokenUsage; estimatedUsd: number | null }[] = [];
let spent = 0;
for (const scenario of cases) {
  const participants = 'participants' in scenario && scenario.participants ? scenario.participants : [scenario.mentor];
  const appContext = 'profile' in scenario && scenario.profile ? cleanAppContext({ ...emptyAppProfile(), ...scenario.profile,
    id: 'evaluation-product', updatedAt: '2026-11-05T00:00:00Z', attachedScreenshots: [], screenshotNote: 'No images supplied.' }) : undefined;
  const history: ChatTurn[] = [{ role: 'user', content: scenario.prompt, ...(appContext ? { appContext } : {}) }];
  const replies: { slug: string; answer: string; wordCount: number; elapsedMs: number; error: string | null }[] = [];
  for (const [index, slug] of participants.entries()) {
    const round = { respondents: participants, index };
    const prompt = buildChatPrompt(getFounder(slug)!, history, 'normal', participants, null);
    prompt.mode += teamDeliveryContext(history, round);
    const request = { model, ...prompt, messages: mentorContext(history, slug, participants[0]), maxOutputTokens: 6000 };
    const expectedMaximum = (Buffer.byteLength(JSON.stringify(request)) * 25 + 6000 * 110 + 1200 * 10) / 1e6;
    if (run && spent + expectedMaximum > budget) throw Error('Estimated cost stop reached; prior results are saved.');
    if (!run) { console.log(JSON.stringify({ case: scenario.id, slug, wordLimit: roundWordLimit(history, round), expectedMaximum })); continue; }
    const drafts: string[] = []; let answer = '', failure: string | null = null, failureStatus: number | undefined;
    const started = Date.now();
    console.log(JSON.stringify({ event: 'starting', case: scenario.id, slug }));
    const capture: typeof streamChat = async function* (provider, req) {
      let output = '';
      try { for await (const delta of streamChat(provider, req)) { output += delta; yield delta; } }
      finally { drafts.push(output); }
    };
    try {
      for await (const delta of streamCheckedChat('openai', { ...request, apiKey: key!, signal: AbortSignal.timeout(240000), onUsage: usage => {
        const cost = priceVoiceUsage('openai', usage).high;
        spent += cost ?? expectedMaximum / 2;
        usageRecords.push({ case: scenario.id, slug, usage, estimatedUsd: cost });
        writeFileSync(join(out, 'usage.json'), JSON.stringify({ estimatedUsd: spent, records: usageRecords }, null, 2));
      } }, { wordLimit: roundWordLimit(history, round), originalQuestion: resolvedKnowledgeQuery(knowledgeQuery(history)).focus, stream: capture })) answer += delta;
    } catch (error) { const detail = describeError(error); failure = detail.message; failureStatus = detail.status; }
    const record = { slug, answer, wordCount: visibleWordCount(answer), elapsedMs: Date.now() - started, error: failure };
    replies.push(record);
    writeFileSync(join(out, `${scenario.id}-${slug}.json`), JSON.stringify({ ...record, requestSha256: sha(JSON.stringify(request)), drafts,
      checks: answer ? answerFindings(answer, [request.persona, request.mode, request.context, ...request.messages.map(m => m.content)].join('\n'), roundWordLimit(history, round)) : ['No final answer'] }, null, 2));
    console.log(JSON.stringify({ event: 'finished', case: scenario.id, slug, wordCount: record.wordCount, error: failure, estimatedTotalUsd: spent }));
    if (failureStatus === 401 || failureStatus === 429) throw Error('Provider rejected the credential or usage allowance; stop without further requests. Saved failed attempt has no completed answer.');
    if (!failure) history.push({ role: 'assistant', personaSlug: slug, content: answer });
  }
  if (run) {
    results.push({ id: scenario.id, prompt: scenario.prompt, replies, totalWords: replies.reduce((n, reply) => n + reply.wordCount, 0) });
    writeFileSync(join(out, 'results.json'), JSON.stringify({ protocol: 'protocol.json', estimatedUsd: spent, results }, null, 2));
  }
}
// Optional blinded comparison pack against preserved earlier outputs. The key stays separate.
const baseline = arg('baseline');
if (run && baseline) {
  const pack: unknown[] = [], key: unknown[] = [];
  for (const entry of results as { id: string; prompt: string; replies: { answer: string }[] }[]) {
    const path = join(resolve(baseline), `${entry.id}-with_research.json`);
    if (!existsSync(path)) continue;
    const old = JSON.parse(readFileSync(path, 'utf8')) as { answer: string }[];
    const outputs = [old.map(r => r.answer).join('\n\n'), entry.replies.map(r => r.answer).join('\n\n')];
    const flipped = randomInt(2) === 1;
    pack.push({ id: entry.id, prompt: entry.prompt, A: outputs[flipped ? 1 : 0], B: outputs[flipped ? 0 : 1], review: { preference: null, reasons: null, rubric: protocol.rubric } });
    key.push({ id: entry.id, A: flipped ? 'current' : 'earlier', B: flipped ? 'earlier' : 'current' });
  }
  writeFileSync(join(out, 'blind-review.json'), JSON.stringify(pack, null, 2));
  writeFileSync(join(out, 'blind-key.json'), JSON.stringify(key, null, 2));
}
console.log(JSON.stringify({ complete: true, run, estimatedUsd: spent, completedModelCalls: usageRecords.length, output: out }));

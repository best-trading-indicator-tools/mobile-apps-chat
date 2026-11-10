// Builds the exact production Sauce prompt for each question in a blind evaluation.
// No model call and no key: mentor routing uses the local /start matcher, research uses the
// keyword path (the same one free chats use; hybrid semantic retrieval needs a provider key).
// Usage: node --conditions=react-server --import tsx scripts/qa/blind-eval-prompts.mts <questions.json> <out-dir>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { buildChatPrompt } from '../../src/lib/chat-prompt';
import { getFounder } from '../../src/lib/founders';
import { FOUNDERS } from '../../src/data/founders.generated';
import { mentorContext, teamDeliveryContext } from '../../src/lib/mentor-context';
import { detectProblemTopics, inferProblemProduct, recommendMentors } from '../../src/lib/problem-brief';
import { appleRulesApply, currentAppleGuidelines } from '../../src/lib/apple-guidelines';
import { readMentorRevenue } from '../../src/lib/mentor-revenue';
import type { ChatTurn } from '../../src/lib/chat-types';

type Question = { id: string; question: string; mentor?: string };
const [input, outDir] = process.argv.slice(2).map(p => resolve(p));
if (!input || !outDir) throw Error('Usage: blind-eval-prompts.mts <questions.json> <out-dir>');
const questions: Question[] = JSON.parse(readFileSync(input, 'utf8'));
mkdirSync(outDir, { recursive: true });
const roster = FOUNDERS;
const routes: Record<string, unknown>[] = [];
for (const q of questions) {
  const topics = detectProblemTopics(q.question);
  const product = inferProblemProduct(q.question);
  const routed = topics[0] ? recommendMentors({ problem: q.question, outcome: '', constraints: '', topicId: topics[0].id, stage: '', product, team: false }, roster)[0]?.slug : undefined;
  const slug = q.mentor || routed;
  if (!slug) { routes.push({ id: q.id, slug: null, topic: null, product }); continue; }
  const founder = getFounder(slug);
  if (!founder) throw Error(`Unknown mentor ${slug}`);
  const messages: ChatTurn[] = [{ role: 'user', content: q.question }];
  const apple = appleRulesApply(founder, messages) ? await currentAppleGuidelines(AbortSignal.timeout(30000)).catch(() => null) : null;
  const revenueLast30Days = await readMentorRevenue(slug).catch(() => null);
  const prompt = buildChatPrompt({ ...founder, revenueLast30Days }, messages, 'normal', [slug], apple);
  prompt.mode += teamDeliveryContext(messages, undefined);
  const conversation = mentorContext(messages, slug, slug);
  const system = `${prompt.persona}\n\n${prompt.mode}\n\n${prompt.context || ''}`;
  writeFileSync(join(outDir, `${q.id}.system.txt`), system);
  writeFileSync(join(outDir, `${q.id}.user.txt`), conversation.map(m => m.content).join('\n\n'));
  routes.push({ id: q.id, slug, topic: topics[0]?.id || null, routedBy: q.mentor ? 'manual' : 'local-matcher', product, apple: !!apple, systemChars: system.length });
}
writeFileSync(join(outDir, 'routes.json'), JSON.stringify(routes, null, 2));
console.log(JSON.stringify(routes, null, 1));

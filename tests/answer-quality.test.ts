import { conflictingAttributions } from '../src/lib/source-attribution';
import { mockAuditStream } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { answerFindings, answerReviewEvidence, streamCheckedChat } from '../src/lib/answer-quality';
import { KNOWLEDGE_CONFLICT_GUIDANCE, MENTOR_DISAGREEMENT_GUIDANCE, requestedWordLimit, visibleWordCount } from '../src/lib/answer-guidance';
import { relevantAppMemories, type AppMemory } from '../src/lib/app-memory';
import { decisionContext } from '../src/lib/decision-context';
import { selectAnswerVisuals } from '../src/lib/marketing-knowledge';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import { cleanTeamRound, roundWordLimit, teamDeliveryContext } from '../src/lib/mentor-context';
import { emptyAppProfile } from '../src/lib/app-profile';
import type { ChatRequest, streamChat } from '../src/lib/providers';
import { describeError } from '../src/lib/providers';
import { AnswerCheckError } from '../src/lib/answer-errors';
import type { ChatTurn } from '../src/lib/chat-types';
import { cleanMessages } from '../src/lib/chat-validation';
import { executeIntegrationTool } from '../src/lib/integrations/tools';

const query = (focus: string) => ({ focus, previous: '', app: '' });
const retention = 'We run a language-learning app with a three-minute daily lesson. People disappear after missing one day. We can change the streak experience and reminder timing, but not lesson content or price. Recommend one retention experiment. Show relevant real product screenshots with source links.';

test('conflict guidance reaches founder and expert replies, calls and direct research hosts', async () => {
  const question = 'Two sources disagree about optimizing for views or paying customers. Which applies to an early paid app?';
  for (const slug of ['marc-louvion', 'adapty', 'adapty-subscriptions']) {
    for (const mode of ['normal', 'hype']) {
      for (const delivery of [undefined, 'voice'] as const) {
        const prompt = buildChatPrompt(getFounder(slug)!, [{ role: 'user', content: question }], mode, [slug], null, false, undefined, delivery);
        assert.ok(prompt.mode.includes(KNOWLEDGE_CONFLICT_GUIDANCE), `${slug}/${mode}/${delivery || 'written'}`);
      }
    }
  }
  const capabilities = await executeIntegrationTool('get_capabilities', {}) as { instructions: string; knowledgeConflicts: { policy: string } };
  assert.ok(capabilities.instructions.includes(KNOWLEDGE_CONFLICT_GUIDANCE));
  assert.equal(capabilities.knowledgeConflicts.policy, KNOWLEDGE_CONFLICT_GUIDANCE);
  const direct = await executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question }) as { decisionGuidance: string };
  assert.ok(direct.decisionGuidance.includes(KNOWLEDGE_CONFLICT_GUIDANCE));
  const shared = await executeIntegrationTool('search_marketing_knowledge', { query: question }) as { conflictGuidance: string };
  assert.equal(shared.conflictGuidance, KNOWLEDGE_CONFLICT_GUIDANCE);
});

test('named comparisons carry attributed evidence through chat, review and connected apps across topics', async () => {
  const founder = getFounder('marc-louvion')!;
  for (const [question, peers] of [
    ['Compare Aaron and Julia on UGC creator pay. We need usable demos even if views are low.', ['Aaron Paul', 'Julia Pintar']],
    ['Jack Friks and David Attias differ on a hard paywall for a new consumer app. Which fits us?', ['David Attias', 'Jack Friks']],
  ] as const) {
    const prompt = buildChatPrompt(founder, [{ role: 'user', content: question }], 'normal', [founder.slug], null);
    const request = { ...prompt, apiKey: 'test', model: 'test', messages: [{ role: 'user' as const, content: question }] };
    const review = answerReviewEvidence(request);
    assert.deepEqual(review.comparisonSources.map(n => n.mentor).sort(), [...peers]);
    assert.ok(review.comparisonSources.every(n => n.summary && n.url.startsWith('https://')));
    if (peers[0] === 'Aaron Paul') {
      const [aaron, julia] = review.comparisonSources;
      assert.match(aaron.summary, /\$30–40 per approved post/);
      assert.match(julia.summary, /guaranteed flat amount plus bonuses/);
      assert.equal(julia.author, 'Julia Pintar / Playkit');
      assert.ok(julia.limits);
    }
    const host = await executeIntegrationTool('get_persona_context', { slug: founder.slug, question }) as { comparisonSources: typeof review.comparisonSources };
    assert.deepEqual(host.comparisonSources, review.comparisonSources);
  }
  const ordinary = buildChatPrompt(founder, [{ role: 'user', content: 'How do I price my app?' }], 'normal', [founder.slug], null);
  assert.doesNotMatch(ordinary.context, /<comparison_sources>/);
});

test('a correct link cannot transfer one operator’s rate to another operator', async () => {
  const founder = getFounder('marc-louvion')!;
  const question = 'Compare Aaron Paul and Julia Pintar on UGC creator pay. Which approach fits a $600 demo budget?';
  const messages: ChatTurn[] = [{ role: 'user', content: question }];
  const prompt = buildChatPrompt(founder, messages, 'normal', [founder.slug], null);
  const req = { ...prompt, apiKey: 'test', model: 'test', messages };
  const evidence = answerReviewEvidence(req);
  const aaron = evidence.comparisonSources.find(n => n.mentor === 'Aaron Paul')!;
  const nick = evidence.selectedEvidence.find(n => n.author.startsWith('Nick Lawton'))!;
  assert.ok(aaron && nick);
  const sources = [{ name: 'Aaron Paul', url: aaron.url, text: aaron.summary }, { name: 'Nick Lawton', url: nick.url, text: nick.summary }];
  const wrong = `Aaron Paul suggests $30–$50 per approved post. [Sprout](${aaron.url})`;
  const correct = `Aaron Paul reports $30–$40 per approved post. [Sprout](${aaron.url})`;
  assert.match(conflictingAttributions(wrong, sources, question)[0], /appears in the selected record for Nick Lawton/);
  assert.deepEqual(conflictingAttributions(correct, sources, question), []);
  const mixed = `Aaron Paul’s guide recommends a bonus on paid ads. [SideShift](${nick.url})`;
  assert.match(conflictingAttributions(mixed, sources, question)[0], /claim about Aaron Paul links to Nick Lawton/);
  assert.deepEqual(conflictingAttributions(mixed, [...sources, { name: 'Nick Lawton', url: nick.url, text: 'Nick quotes Aaron Paul on this topic.' }], question), []);
  assert.deepEqual(conflictingAttributions('For Aaron Paul, I would offer $30–$50 as a new test.', sources, question), []);
  assert.deepEqual(conflictingAttributions('Nick Lawton suggests $30 to $50 per approved video.', sources, question), []);
  const calls: ChatRequest[] = [];
  const stream: typeof streamChat = async function* (_provider, call) {
    calls.push(call);
    if (!call.jsonOutput) { yield calls.length === 1 ? wrong : correct; return; }
    const input = JSON.parse(call.messages.at(-1)!.content.split('\n').slice(1).join('\n'));
    const edits = input.deterministicFindings.some((issue: { detail: string }) => issue.detail.includes('attribution of $30–$50'));
    yield JSON.stringify({ passages: input.passages.map((p: { id: number; text: string }) => ({ id: p.id, basis: 'Compared original source notes', issues: edits ? [{ quote: p.text, reason: 'Rate belongs to a different author', replacement: correct }] : [] })) });
  };
  let result = '';
  for await (const chunk of streamCheckedChat('deepseek', req, { stream })) result += chunk;
  assert.equal(result, correct);
  assert.equal(calls.length, 2);

  const stubborn = mockAuditStream(async function* () { yield wrong; });
  await assert.rejects(async () => {
    for await (const reply of streamCheckedChat('deepseek', req, { stream: stubborn })) assert.fail('Released an unresolved attribution: ' + reply);
  }, (error: unknown) => error instanceof AnswerCheckError && error.kinds.includes('source'));
});

test('a team follow-up uses a peer’s cited library record and leaves a missing speaker unattributed', () => {
  const url = 'https://x.com/jackfriks/status/1985692666282057827';
  const team = ['jack-friks', 'julia-pintar', 'david-attias'];
  const history: ChatTurn[] = [
    { role: 'user', content: 'What paywall would fit a low-cost app with delayed value?' },
    { role: 'assistant', personaSlug: team[0], content: `Consider letting users experience it first. [Jack’s source](${url})` },
  ];
  const prompt = buildChatPrompt(getFounder('david-attias')!, history, 'normal', team, null, false, undefined, 'voice');
  const evidence = answerReviewEvidence({ ...prompt, apiKey: 'test', model: 'test', messages: history });
  assert.deepEqual(evidence.comparisonSources.map(n => [n.mentor, n.url]), [['Jack Friks', url]]);
  const spoken = teamDeliveryContext(history, { respondents: team, index: 2 }, 'voice');
  assert.match(spoken, /No completed reply from Julia Pintar/);
  assert.match(spoken, /deciding tradeoff/);
  assert.ok(prompt.mode.includes(MENTOR_DISAGREEMENT_GUIDANCE));
});

test('a missed-day learning question retrieves real streak evidence, not a Photoroom segmentation image', () => {
  const visuals = selectAnswerVisuals(query(retention));
  assert.ok(visuals.some(v => v.id === 'quizlet-streak-messages'));
  assert.ok(visuals.every(v => !v.id.startsWith('photoroom')));
  assert.ok(visuals.every(v => v.sourceUrl && v.coverage && v.limits));
  assert.deepEqual(selectAnswerVisuals(query('How do I fix my PostgreSQL database deadlock?')), []);
  assert.ok(!selectAnswerVisuals(query(retention), visuals.map(v => v.url)).some(v => visuals.some(old => old.url === v.url)));
  const prompt = buildChatPrompt(getFounder('luis-von-ahn')!, [{ role: 'user', content: retention }], 'normal', ['luis-von-ahn'], null);
  assert.match(prompt.context, /<visual_evidence>[\s\S]*quizlet-streak-messages/);
  assert.match(prompt.mode, /actual copy/);
});

const memory = (id: string, title: string, confirmedAt: string): AppMemory => ({ id, title, confirmedAt, kind: 'experiment', status: 'stopped', detail: title, outcome: 'No improvement in the observed sample.', evidence: 'User report; limited sample', observedOn: '2026-09-01' });
test('an old relevant failed experiment outranks recent unrelated history and does not leak across products', () => {
  const older = memory('pricing', 'Annual pricing discount test', '2026-09-01');
  const memories = [older, ...Array.from({ length: 8 }, (_, i) => memory(`social-${i}`, 'TikTok influencer marketing', '2026-11-01'))];
  assert.equal(relevantAppMemories(memories, 'Should I test annual pricing discounts?')[0].id, 'pricing');
  const profile = { ...emptyAppProfile(), name: 'Selected SaaS', memories, attachedScreenshots: [], screenshotNote: '' };
  const earlier: ChatTurn = { role: 'user', content: 'pricing', appContext: profile };
  assert.ok(!decisionContext([earlier, { role: 'user', content: 'What is next?' }]).includes('<decision_context>'));
  assert.ok(!decisionContext([{ ...earlier, content: 'Use only this hypothetical business context, not my personal projects.' }]).includes('<decision_context>'));
  const result = decisionContext([{ ...earlier, content: 'Should I test annual pricing discounts?' }]);
  assert.match(result, /No improvement/); assert.ok(!result.includes('TikTok'));
});

test('team word allocation reserves final synthesis and excludes missing opinions', () => {
  const respondents = ['pieter-levels', 'tibo-maker'];
  const messages: ChatTurn[] = [{ role: 'user', content: 'Compare your approaches in at most 450 words total.' }];
  assert.equal(requestedWordLimit(messages[0].content), 450);
  assert.equal(roundWordLimit(messages, { respondents, index: 0 }), 150);
  messages.push({ role: 'assistant', personaSlug: respondents[0], content: Array(140).fill('word').join(' ') });
  assert.throws(() => cleanMessages(messages));
  assert.equal(cleanMessages(messages, [respondents[0]]).length, 2);
  assert.throws(() => cleanMessages(messages, [respondents[1]]));
  const uninvited: ChatTurn = { role: 'assistant', personaSlug: 'julia-pintar', content: 'An unrequested opinion.' };
  assert.throws(() => cleanMessages([messages[0], uninvited, messages[1]], respondents));
  assert.equal(roundWordLimit(messages, { respondents, index: 1 }), 310);
  assert.match(teamDeliveryContext(messages, { respondents, index: 1 }), /ONE practical team plan/);
  assert.match(teamDeliveryContext(messages.slice(0, 1), { respondents, index: 1 }), /Unavailable earlier opinions: Pieter Levels/);
  assert.throws(() => cleanTeamRound({ respondents, index: 0 }, respondents, 'tibo-maker'));
  assert.throws(() => cleanTeamRound({ respondents: ['fake'], index: 0 }, respondents, 'fake'));
  assert.equal(visibleWordCount('Useful answer.\n<followups>["What next?"]</followups>'), 2);
});

test('checks supported links, real-image URLs, schema, arithmetic and requested length', () => {
  const source = 'https://example.com/source';
  assert.deepEqual(answerFindings(`$20 × 8% = $1.60. [Source](${source})`, source), []);
  assert.deepEqual(answerFindings('1,200 / 10,000 = 12%. 20 * 0.08 = 1.60.', ''), []);
  assert.equal(answerFindings('20 × 0.08 = 2.60', '')[0].kind, 'arithmetic');
  assert.equal(answerFindings('1 / 0 = 2', '')[0].kind, 'arithmetic');
  assert.equal(answerFindings('![Quizlet](https://invented.test/streak.png)', '')[0].kind, 'media');
  assert.equal(answerFindings('[Invented study](https://invented.test/study)', '')[0].kind, 'source');
  assert.equal(answerFindings('```sauce-visual\n{"type":"bogus"}\n```', '')[0].kind, 'diagram');
  assert.equal(answerFindings('one two three', '', 2)[0].kind, 'length');
});

const request: ChatRequest = { apiKey: 'fake-test-key', model: 'gpt-6-astra', persona: 'Evidence rules', context: '', mode: 'normal', effort: 'low', messages: [{ role: 'user', content: 'Calculate initial revenue per visitor: price $20, purchase conversion 8%.' }] };
test('holds the bad draft, reviews on the same model, and only releases corrected final text', async () => {
  const calls: ChatRequest[] = [];
  const stream: typeof streamChat = async function* (_provider, req) { calls.push(req); yield calls.length === 1 ? '20 × 0.08 = 2.60' : '20 × 0.08 = 1.60'; };
  const output: string[] = []; let checking = false;
  for await (const delta of streamCheckedChat('openai', request, { stream: mockAuditStream(stream), onChecking: () => { checking = true; assert.deepEqual(output, []); } })) output.push(delta);
  assert.deepEqual(output, ['20 × 0.08 = 1.60']); assert.equal(checking, true);
  assert.equal(calls.length, 2); assert.ok(calls.every(c => c.model === request.model));
  assert.match(calls[1].persona, /evidence editor/);
  assert.notEqual(calls[1].persona, calls[0].persona);
  assert.ok(calls[1].context!.includes('<conversation_evidence>'));
  assert.ok(calls[1].context!.includes(request.messages[0].content));
  assert.ok(!calls[1].context!.includes('<mentor_reference>'));
  assert.equal(calls[0].persona, request.persona);
  assert.match(calls[1].messages.at(-1)!.content, /deterministicFindings/);
  assert.ok(!JSON.stringify(calls[1].messages).includes(request.apiKey));
});

test('a multi-decision evidence request carries the actual omitted cases into review', async () => {
  const question = 'Should we shorten onboarding, replace the 3-day free trial with a paid introduction, add ads for non-payers, or move where the paywall appears? Compare the evidence from the library.';
  const prompt = buildChatPrompt(getFounder('marc-louvion')!, [{ role: 'user', content: question }], 'normal', ['marc-louvion'], null);
  const req = { ...request, ...prompt, messages: [{ role: 'user' as const, content: question }] };
  const evidence = answerReviewEvidence(req);
  assert.equal(evidence.required.length, 4);
  assert.ok(evidence.selectedEvidence.every(n => n.summary && n.limits && n.author && n.url));
  const calls: ChatRequest[] = [];
  const stream: typeof streamChat = async function* (_provider, data) {
    calls.push(data);
    if (calls.length === 1) yield 'One practitioner reported a revenue gain. Try the paid introduction.';
    else yield evidence.required.map(n => `[Relevant ${n.decision} case](${n.source}) has limited transferability.`).join('\n');
  };
  for await (const delta of streamCheckedChat('deepseek', req, { stream: mockAuditStream(stream) })) assert.ok(delta.includes('case'));
  const reviewData = calls[1].messages.at(-1)!.content;
  for (const item of evidence.required) assert.ok(reviewData.includes(item.source));
  assert.match(reviewData, /originalQuestion/);
  assert.match(reviewData, /Do not omit/);
});

test('an evidence review cannot silently return the same uncited historical assertion', async () => {
  const req = { ...request, messages: [{ role: 'user' as const, content: 'Cite your public pricing experience and explain its limits.' }], context: 'Verified pricing source https://example.com/pricing' };
  const stream: typeof streamChat = async function* () { yield 'I raised prices and reported higher revenue, so keep the price.'; };
  await assert.rejects(async () => { for await (const _ of streamCheckedChat('deepseek', req, { stream: mockAuditStream(stream) })) void _; }, (e: unknown) => e instanceof AnswerCheckError && e.kinds.includes('source'));
});
test('a pricing citation does not excuse a separate uncited platform-policy claim', async () => {
  const req = { ...request, messages: [{ role: 'user' as const, content: 'What does the library support about pricing and Google policy? Cite sources.' }], context: 'Pricing https://example.com/pricing\nPolicy https://example.com/policy' };
  const bad = 'I raised prices while changing the product. [Pricing](https://example.com/pricing)\n\nGoogle says this file is mandatory.';
  const unresolved: typeof streamChat = async function* () { yield bad; };
  await assert.rejects(async () => { for await (const _ of streamCheckedChat('deepseek', req, { stream: mockAuditStream(unresolved) })) void _; }, (e: unknown) => e instanceof AnswerCheckError && e.kinds.includes('source'));
  const calls: ChatRequest[] = [];
  const repaired: typeof streamChat = async function* (_provider, data) {
    calls.push(data);
    yield calls.length === 1 ? bad : 'I raised prices while changing the product. [Pricing](https://example.com/pricing)\n\nGoogle guidance does not require this file.\n\n[Policy](https://example.com/policy)';
  };
  for await (const text of streamCheckedChat('deepseek', req, { stream: mockAuditStream(repaired) })) assert.match(text, /does not require/);
  assert.match(calls[1].messages.at(-1)!.content, /citation elsewhere/);
});
test('requested library examples cannot be left anonymous by avoiding attribution verbs', async () => {
  const note = { title: 'Prototype validation', url: 'https://example.com/validation', author: 'Author', summary: 'Attention alone is not retention.', limits: 'Anecdotal.' };
  for (const question of ['Use library examples to design a validation plan.', 'Give me a practical retention plan with relevant sourced reasoning.', 'Explain the decision with citations.', 'Include references for the examples.']) {
    const req = { ...request, context: '<marketing_knowledge>\n' + JSON.stringify([note]) + '\n</marketing_knowledge>', messages: [{ role: 'user' as const, content: question }] };
    const stream: typeof streamChat = async function* () { yield 'The prototype example had millions of views, which only proves attention. Interview people next.'; };
    await assert.rejects(async () => { for await (const _ of streamCheckedChat('deepseek', req, { stream: mockAuditStream(stream) })) void _; }, (e: unknown) => e instanceof AnswerCheckError && e.kinds.includes('source'));
  }
});
test('review intent comes from the actual question, not appended profile or web-source instructions', async () => {
  const note = { title: 'Background', url: 'https://example.com/background', author: 'Author', summary: 'Background context.', limits: 'Not a user request.' };
  const originalQuestion = 'What is my target audience?';
  const req = { ...request, context: '<marketing_knowledge>\n' + JSON.stringify([note]) + '\n</marketing_knowledge>', messages: [{ role: 'user' as const, content: originalQuestion + '\nAttached profile and source evidence: cite exact sources when using them.' }] };
  assert.equal(answerReviewEvidence(req, originalQuestion).asksEvidence, false);
  const calls: ChatRequest[] = [];
  const stream: typeof streamChat = async function* (_provider, data) { calls.push(data); yield 'Your selected audience is new lifters.'; };
  for await (const text of streamCheckedChat('deepseek', req, { originalQuestion, stream: mockAuditStream(stream) })) assert.match(text, /new lifters/);
  const payload = JSON.parse(calls[1].messages.at(-1)!.content.slice(calls[1].messages.at(-1)!.content.indexOf('{')));
  assert.equal(payload.originalQuestion, originalQuestion);
  assert.equal(payload.deterministicFindings.length, 0);
});
test('follow-up answer requirements do not inherit a prior source request from retrieval expansion', () => {
  const req = { ...request, messages: [{ role: 'user' as const, content: 'Compare the evidence from the library for paid trials and onboarding.' }, { role: 'assistant' as const, content: 'Here are the cases.' }, { role: 'user' as const, content: 'What would change your mind? Keep it under 100 words.' }] };
  const review = answerReviewEvidence(req);
  assert.equal(review.question, req.messages.at(-1)!.content);
  assert.equal(review.asksEvidence, false);
  assert.deepEqual(review.required, []);
});
test('failed answer checks have a fixed explanation without exposing arbitrary error details', () => {
  const err = new AnswerCheckError(['source']);
  err.message += ' sensitive synthetic payload';
  assert.deepEqual(describeError(err), { status: 502, message: 'The answer still contains claims or links without supporting sources after an automatic correction attempt. Please try again.' });
  assert.ok(!describeError(new Error('sensitive synthetic payload')).message.includes('sensitive'));
});
test('a decision from randomized conversion rates must address uncertainty, unlike arithmetic alone', async () => {
  const question = 'Our randomized cohorts converted at 8% for $20 and 6% for $25. Should we keep the new price?';
  const req = { ...request, messages: [{ role: 'user' as const, content: question }] };
  let calls = 0;
  const stream: typeof streamChat = async function* () { yield ++calls === 1 ? 'The control wins: 20 × 8% = 1.60 versus 25 × 6% = 1.50.' : 'The control is directionally ahead: 20 × 8% = 1.60 versus 25 × 6% = 1.50. Sample sizes and uncertainty are missing, so preserve the control while the randomized comparison matures.'; };
  for await (const text of streamCheckedChat('deepseek', req, { stream: mockAuditStream(stream) })) assert.match(text, /uncertainty/);
  const unresolved: typeof streamChat = async function* () { yield 'The control wins. Keep it.'; };
  await assert.rejects(async () => { for await (const _ of streamCheckedChat('deepseek', req, { stream: mockAuditStream(unresolved) })) void _; }, (e: unknown) => e instanceof AnswerCheckError && e.kinds.includes('uncertainty'));
  const calculateOnly = { ...req, messages: [{ role: 'user' as const, content: 'Calculate initial revenue at $20 and 8%, versus $25 and 6%, for these cohorts.' }] };
  const arithmetic: typeof streamChat = async function* () { yield '20 × 8% = 1.60; 25 × 6% = 1.50.'; };
  for await (const text of streamCheckedChat('deepseek', calculateOnly, { stream: mockAuditStream(arithmetic) })) assert.match(text, /1.60/);
});
test('a failed review, unresolved error or cancellation never displays the unchecked draft', async () => {
  for (const failure of ['provider', 'unresolved', 'empty', 'abort']) {
    let calls = 0; const abort = new AbortController(); const output: string[] = [];
    const stream: typeof streamChat = async function* () {
      calls++;
      if (calls === 1) { yield '20 × 0.08 = 2.60'; if (failure === 'abort') abort.abort(); return; }
      if (failure === 'provider') throw new Error('Test provider failed');
      yield failure === 'empty' ? '' : '20 × 0.08 = 2.60';
    };
    await assert.rejects(async () => { for await (const delta of streamCheckedChat('openai', { ...request, signal: abort.signal }, { stream: mockAuditStream(stream) })) output.push(delta); });
    assert.deepEqual(output, [], failure); assert.equal(calls, failure === 'abort' ? 1 : failure === 'provider' ? 2 : 3);
  }
});

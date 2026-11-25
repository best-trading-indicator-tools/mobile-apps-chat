import { conflictingAttributions } from '../src/lib/source-attribution';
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
import type { ChatTurn } from '../src/lib/chat-types';
import { cleanMessages } from '../src/lib/chat-validation';
import { executeIntegrationTool } from '../src/lib/integrations/tools';

const query = (focus: string) => ({ focus, previous: '', app: '' });

test('Jack speaks for himself and credits Max across text, voice and host replies', async () => {
  const mentor = getFounder('jack-hopkins')!;
  const question = 'How would you start a personal brand without appearing on camera?';
  for (const delivery of [undefined, 'voice'] as const) {
    const prompt = buildChatPrompt(mentor, [{ role: 'user', content: question }], 'normal', [mentor.slug], null, false, undefined, delivery);
    assert.match(prompt.mode, /If notes describe your advice in third person/);
    assert.match(prompt.persona, /When Max offers the advice, name him/);
    assert.doesNotMatch(prompt.persona, /Attribute historical results to Jack/);
  }
  const host = await executeIntegrationTool('get_persona_context', { slug: mentor.slug, question }) as { decisionGuidance: string };
  assert.match(host.decisionGuidance, /Name other speakers for their own ideas/);
});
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
      // November 16, 2026: her own checked pay-structure note now leads; same claim (flat pay plus a bonus).
      assert.match(julia.summary, /guaranteed flat amount plus bonuses|flat weekly rate[^.]*CPM bonus/);
      // Either her own library note (her post, limits in the summary) or the attributed Playkit research record.
      if (julia.collection === 'shared research') { assert.equal(julia.author, 'Julia Pintar / Playkit'); assert.ok(julia.limits); }
      else { assert.equal(julia.collection, 'mentor library'); assert.match(julia.summary, /Limits:/); assert.match(julia.url, /x\.com\/juliapintar\//); }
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
  const nick = evidence.sources.find(n => n.name === 'Nick Lawton')!;
  assert.ok(aaron && nick);
  const sources = [{ name: 'Aaron Paul', url: aaron.url, text: aaron.summary }, { name: 'Nick Lawton', url: nick.url, text: nick.text }];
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
    if (calls.length === 1) { yield wrong; return; }
    const input = JSON.parse(call.messages.at(-1)!.content.split('\n').slice(1).join('\n'));
    assert.ok(input.deterministicFindings.some((issue: { detail: string }) => issue.detail.includes('attribution of $30–$50')));
    yield correct;
  };
  let result = '';
  for await (const chunk of streamCheckedChat('deepseek', req, { stream })) result += chunk;
  assert.equal(result, correct);
  assert.equal(calls.length, 2);

  const stubborn: typeof streamChat = async function* () { yield wrong; };
  await assert.rejects(async () => {
    for await (const reply of streamCheckedChat('deepseek', req, { stream: stubborn })) assert.fail('Released an unresolved attribution: ' + reply);
  }, /source checks/);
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
  assert.equal(decisionContext([earlier, { role: 'user', content: 'What is next?' }]), '');
  assert.equal(decisionContext([{ ...earlier, content: 'Use only this hypothetical business context, not my personal projects.' }]), '');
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
  for await (const delta of streamCheckedChat('openai', request, { stream, onChecking: () => { checking = true; assert.deepEqual(output, []); } })) output.push(delta);
  assert.deepEqual(output, ['20 × 0.08 = 1.60']); assert.equal(checking, true);
  assert.equal(calls.length, 2); assert.ok(calls.every(c => c.model === request.model));
  assert.match(calls[1].messages.at(-1)!.content, /deterministicFindings/);
  assert.ok(!JSON.stringify(calls[1].messages).includes(request.apiKey));
});
test('a simple reply shows a clean draft after one call, but a flagged draft still gets the model review', async () => {
  let calls = 0, checking = false;
  const clean: typeof streamChat = async function* () { calls++; yield '20 × 0.08 = 1.60'; };
  const output: string[] = [];
  for await (const delta of streamCheckedChat('openai', request, { stream: clean, review: 'when-flagged', onChecking: () => { checking = true; } })) output.push(delta);
  assert.deepEqual(output, ['20 × 0.08 = 1.60']); assert.equal(calls, 1); assert.equal(checking, false);
  calls = 0;
  const flagged: typeof streamChat = async function* () { calls++; yield calls === 1 ? '20 × 0.08 = 2.60' : '20 × 0.08 = 1.60'; };
  const fixed: string[] = [];
  for await (const delta of streamCheckedChat('openai', request, { stream: flagged, review: 'when-flagged' })) fixed.push(delta);
  assert.deepEqual(fixed, ['20 × 0.08 = 1.60']); assert.equal(calls, 2);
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
    await assert.rejects(async () => { for await (const delta of streamCheckedChat('openai', { ...request, signal: abort.signal }, { stream })) output.push(delta); });
    assert.deepEqual(output, [], failure); assert.equal(calls, failure === 'abort' ? 1 : 2);
  }
});

test('a length miss on a complete reviewed reply does not block it or start another generation', async () => {
  let calls = 0;
  const stream: typeof streamChat = async function* () { calls++; yield 'Keep the same five payers.'; };
  const output: string[] = [];
  for await (const text of streamCheckedChat('deepseek', request, { stream, wordLimit: 2 })) output.push(text);
  assert.deepEqual(output, ['Keep the same five payers.']);
  assert.equal(calls, 2);
});

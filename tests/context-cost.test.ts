import test from 'node:test';
import assert from 'node:assert/strict';
import snapshot from '../content/policies/apple-review.json';
import { PERSONAS } from '../src/data/personas.generated';
import { getFounder } from '../src/lib/founders';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { personaCore, researchSections, relevantResearch, selectAppleSections } from '../src/lib/context-selection';
import { estimateTextReply, totalCost, PRICE_CHECKED_AT } from '../src/lib/request-cost';
import { estimateMentorCost } from '../src/lib/estimate-mentor-cost';
import { streamChat } from '../src/lib/providers';
import { POST as estimate } from '../src/app/api/chat/estimate/route';
import { POST as title } from '../src/app/api/chat/title/route';
import { POST as lookup } from '../src/app/api/web-lookup/route';

const query = (focus: string) => ({ focus, previous: '', app: '' });
const apple = { policy: snapshot, check: { status: 'live' as const, checkedAt: '2026-10-29T12:00:00Z', fetchedAt: snapshot.fetchedAt, sourceDate: snapshot.sourceDate } };
const request = (body: unknown, key?: string) => new Request('http://localhost/api/test', { method: 'POST', headers: { 'content-type': 'application/json', ...(key ? { 'x-sauce-key': key } : {}) }, body: JSON.stringify(body) });
const events = () => new Response('data: {"type":"response.output_text.delta","delta":"Useful title"}\n\ndata: {"type":"response.completed","response":{"status":"completed"}}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });

test('growing persona research stays budgeted, attributed and separate from stable voice', () => {
  const full = PERSONAS['lucas-carry'];
  assert.ok(personaCore(full).length < 4000);
  assert.ok(researchSections(full).length > 5);
  const original = relevantResearch(full, query('UGC creator audience demographics'), 8000, true);
  assert.ok(original.includes('https://x.com/lukecarry_/status/'));
  assert.ok(original.includes('audience'));
  const larger = full + Array.from({ length: 100 }, (_, i) => `\n\n## Unrelated astronomy ${i}\nStars and planets.\n`).join('');
  assert.equal(relevantResearch(larger, query('UGC creator audience demographics'), 8000, true), original);
  assert.ok(original.length <= 8000);
  const table = '## Trial conversion\nDenominator: trials ended in 30 days.\n\n| Plan | Rate |\n|---|---|\n| Annual | 30% |';
  assert.ok(relevantResearch(table, query('annual trial conversion'), 1000).includes(table));
  assert.equal(relevantResearch(table, query('annual trial conversion'), 30), '');
  const duration = relevantResearch(PERSONAS.adapty, query('trial duration distribution for health fitness'), 12000, true);
  assert.match(duration, /K\. Trial length/);
  assert.match(personaCore(PERSONAS.adapty), /Cell format/);
});

test('stable prefix stays identical across questions and timestamps; topic research changes', () => {
  const founder = getFounder('marc-louvion')!;
  const a = buildChatPrompt(founder, [{ role: 'user', content: 'How do I find my first SaaS customers?' }], 'normal', [founder.slug], apple);
  const b = buildChatPrompt(founder, [{ role: 'user', content: 'Review my annual trial paywall.' }], 'roast', [founder.slug, 'pieter-levels'], { ...apple, check: { ...apple.check, checkedAt: '2026-10-29T13:00:00Z' } });
  assert.equal(a.persona, b.persona);
  assert.ok(!a.persona.includes(apple.check.checkedAt));
  assert.ok(!a.context.includes('<paywall_reference_data>'));
  assert.ok(b.context.includes('<paywall_reference_data>'));
  assert.ok(b.context.includes('2026-10-29T13:00:00Z'));
  // Includes the expanded canonical mentor directory; source-section budgets
  // are asserted separately above so roster growth cannot hide unbounded research.
  // 41,000 leaves room for the November 10 AppsFlyer analyst directory line.
  // 41,200 (November 18, 2026): Dave's standing rule that a mentor's most recent statement
  // always wins adds about 110 characters to the shared rules (main was at 40,977).
  // 41,400 (November 19, 2026): James Smith's directory line adds 171 characters
  // (main was at 41,084). No section budget was raised.
  // 41,500 (November 19, 2026): the Reddit App Marketer directory line adds 151 characters
  // (main was at 41,255). No section budget was raised.
  // 41,700 (November 19, 2026): the Adapty Onboarding Roaster directory line adds about 150 characters
  // (main was at 41,406). No section budget was raised.
  // 41,900 (November 22, 2026): Sam Gaudet's directory line adds about 170 characters
  // (main was at 41,556). No section budget was raised.
  // 42,000 (November 24, 2026): yanme's directory line adds about 170 characters
  // (main was at 41,767). No section budget was raised.
  // 42,200 (November 24, 2026): the Mini-Drama Director directory line adds about 170 characters
  // on top of yanme's. No section budget was raised.
  // 42,400 (November 25, 2026): Alex Becker's directory line adds about 165 characters
  // (main was at 42,119). No section budget was raised.
  // 42,600 (November 25, 2026): the Adapty Paywall Compliance directory line adds 167 characters
  // (main was at 42,283). No section budget was raised.
  // 42,800 (November 27, 2026): Arnaud Labossière's directory line adds 187 characters
  // (main was at 42,451). No section budget was raised.
  // 43,000 (November 27, 2026): Hamza Alsamraee's directory line adds about 180 characters
  // (the persona is at 42,811 with it). No section budget was raised.
  // 43,200 (November 28, 2026): Alex Hormozi's directory line adds about 180 characters.
  // No section budget was raised.
  // 43,400 (November 28, 2026): Ben Heath's directory line adds about 180 characters on top of
  // Alex Hormozi's (the persona is at 43,352 with both). No section budget was raised.
  // 43,600 (November 28, 2026): Alex Fedotoff's directory line adds about 200 characters on top of
  // Ben Heath's (the persona is at 43,569 with both). No section budget was raised.
  // 44,000 (December 4, 2026): Sabri Suby's directory line adds about 270 characters
  // (the persona is at 43,837). No section budget was raised.
  // 44,300 (December 4, 2026): Wyatt Feaster's directory line adds about 210 characters on top of
  // Sabri Suby's (the persona is at 44,043 with both). No section budget was raised.
  // 44,700 (December 7, 2026): Greg Isenberg's directory line adds about 400 characters (the persona is at 44,447 with it).
  // No section budget was raised.
  assert.ok(a.persona.length < 44700);
  // Includes the separately attributed visuals and decision/delivery guidance.
  // Persona/source budgets remain bounded; the added review call is estimated separately.
  // 78,000 leaves room for one capped (2,400-character) Mobile Takeaway summary inside the
  // unchanged 8,000-character shared-knowledge budget (November 14, 2026).
  // 79,500 (November 16, 2026): the weekly refresh fills the same note and research budgets
  // more fully (+1,264 characters of context); no section budget was raised.
  // 80,000 (November 17, 2026): Rob Hoffman's directory line adds 233 characters to the
  // persona (still under its 41,000 cap); main was at 79,490. No section budget was raised.
  // 80,200 (November 18, 2026): the same standing recency rule (about 110 characters of
  // shared rules); no section budget was raised.
  // 80,400 (November 19, 2026): the Reddit App Marketer directory line (151 characters);
  // main was at 80,112. No section budget was raised.
  // 80,600 (November 19, 2026): the Adapty Onboarding Roaster directory line (about 150 characters);
  // main was at 80,263. No section budget was raised.
  // 80,800 (November 23, 2026): the Adapty Meta Ads persona became Adapty Ads and its directory
  // line now mentions Apple Ads and Google Search (42 characters); main was at 80,582. No section budget was raised.
  // 85,300 (November 24, 2026): the November 23 Jacob Pegs note on the first 10 SaaS customers
  // (1c5d173) now fills this question's shared-knowledge budget (7,719 of 8,000 characters), which
  // put main at 84,916; yanme's and the Mini-Drama Director's directory lines add about 170 each. No section budget was raised.
  // 85,500 (November 24, 2026): the follow-up rule against suggesting evasion questions adds
  // 125 characters to the mode (main was at 85,267 after the Mini-Drama Director). No section budget was raised.
  // 85,700 (November 25, 2026): Alex Becker's directory line adds 165 characters to the persona;
  // context and mode are unchanged. No section budget was raised.
  // 85,900 (November 25, 2026): the Adapty Paywall Compliance directory line adds 167 characters to the
  // persona; context and mode are unchanged. No section budget was raised.
  // 86,100 (November 27, 2026): Hamza Alsamraee's directory line adds about 180 characters to the
  // persona (total 85,914); context and mode are unchanged. No section budget was raised.
  // 86,300 (November 28, 2026): Alex Hormozi's directory line adds about 180 characters to the
  // persona; context and mode are unchanged. No section budget was raised.
  // 86,500 (November 28, 2026): Ben Heath's directory line adds about 180 characters to the
  // persona (total 86,455); context and mode are unchanged. No section budget was raised.
  // 86,700 (November 28, 2026): Alex Fedotoff's directory line adds about 200 characters to the
  // persona on top of Ben Heath's (total 86,672); context and mode are unchanged. No section budget was raised.
  // 87,300 (December 3, 2026): the December 2 rule that anchors first-person advice and sourced
  // observations to the active mentor (c6e6eb49) adds about 500 characters to the context
  // (total 87,175; persona unchanged at 43,569). No section budget was raised.
  // 87,600 (December 4, 2026): Sabri Suby's directory line adds about 270 characters to the
  // persona (total 87,443); context and mode are unchanged. No section budget was raised.
  // 87,900 (December 4, 2026): Wyatt Feaster's directory line adds about 210 characters to the
  // persona (total 87,649); context and mode are unchanged. No section budget was raised.
  // 88,300 (December 7, 2026): Greg Isenberg's directory line adds about 400 characters to the
  // persona (total 88,053); context and mode are unchanged. No section budget was raised.
  assert.ok(a.persona.length + a.context.length + a.mode.length < 88300);
  assert.match(a.persona, /Marc|ShipFast/);
  assert.ok(!a.context.includes('lukecarry_'));
});

test('selected Apple rules retain parents, storefront exceptions, deletion and developer conduct', () => {
  const sections = selectAppleSections(snapshot, query('Review onboarding, payment, privacy and account deletion'), true);
  for (const id of ['3.1', '3.1.1', '3.1.1(a)', '5.1', '5.1.1(v)', '5.6']) assert.ok(sections.some(s => s.number === id), id);
  for (const selected of sections) assert.equal(selected.text, snapshot.sections.find(s => s.number === selected.number)!.text);
  const general = selectAppleSections(snapshot, query('Finding my first SaaS customers'));
  assert.ok(general.length < snapshot.sections.length / 2);
});

test('OpenAI explicit cache ends before changing context, while answer model stays selected', async () => {
  const original = globalThis.fetch; const sent: { model: string; store: boolean; instructions: string; prompt_cache_options?: object; input: { content: { prompt_cache_breakpoint: { mode: string } }[] }[] }[] = [];
  globalThis.fetch = async (_url, init) => { sent.push(JSON.parse(String(init?.body))); return events(); };
  try {
    for (const context of ['Evidence A / checked yesterday', 'Evidence B / checked today']) {
      for await (const event of streamChat('openai', { apiKey: 'synthetic', model: 'gpt-6-astra', persona: 'Stable persona', context, mode: 'Normal', effort: 'low', messages: [{ role: 'user', content: context }] })) { void event; }
    }
    assert.deepEqual(sent[0].input[0], sent[1].input[0]);
    assert.deepEqual(sent[0].prompt_cache_options, { mode: 'explicit', ttl: '30m' });
    assert.equal(sent[0].input[0].content[0].prompt_cache_breakpoint.mode, 'explicit');
    assert.notDeepEqual(sent[0].input[1], sent[1].input[1]);
    assert.equal(sent[0].model, 'gpt-6-astra');
    assert.equal(sent[0].store, false);
    assert.equal(JSON.stringify(sent[0]).match(/prompt_cache_breakpoint/g)?.length, 1);
    for await (const event of streamChat('openai', { apiKey: 'synthetic', model: 'gpt-5.2', persona: 'Stable persona', context: 'Relevant context', mode: 'Normal', effort: 'low', messages: [{ role: 'user', content: 'Hi' }] })) { void event; }
    assert.equal(sent[2].prompt_cache_options, undefined);
    assert.ok(sent[2].instructions.includes('Relevant context'));
  } finally { globalThis.fetch = original; }
});

test('OpenAI title and search endpoints force Luna without expensive fallback', async () => {
  const original = globalThis.fetch; const sent: { model: string }[] = [];
  globalThis.fetch = async (_url, init) => { sent.push(JSON.parse(String(init?.body))); return events(); };
  try {
    const response = await title(request({ provider: 'openai', model: 'gpt-6-astra', messages: [{ role: 'user', content: 'How should I price annual subscriptions?' }, { role: 'assistant', content: 'Test pricing with revenue guardrails.' }] }, 'synthetic'));
    assert.equal(response.status, 200); assert.equal(sent[0].model, 'gpt-6-luna');
    sent.length = 0;
    globalThis.fetch = async (_url, init) => { sent.push(JSON.parse(String(init?.body))); return Response.json({ error: 'Unavailable' }, { status: 404 }); };
    const result = await lookup(request({ provider: 'openai', model: 'gpt-6-astra', mode: 'auto', question: 'What is Stoppr?', previousQuestions: [] }, 'synthetic'));
    assert.equal((await result.json()).status, 'error');
    assert.equal(sent.length, 1); assert.equal(sent[0].model, 'gpt-6-luna');
  } finally { globalThis.fetch = original; }
});

test('estimates count all mentors, include fresh cache writes and never price unknown models at zero', () => {
  const now = Date.parse(PRICE_CHECKED_AT);
  const one = estimateTextReply('openai', 'gpt-6-astra', 'a'.repeat(4000), 'b'.repeat(3600), now);
  assert.equal(one.low, (1000 * 12.5 + 1000 * 10 + 512 * 50) / 1e6);
  assert.ok(one.high! > one.low!);
  const rows = Array.from({ length: 3 }, (_, i) => ({ slug: String(i), name: 'Mentor', ...one }));
  assert.equal(totalCost(rows).high, one.high! * 3);
  assert.equal(estimateTextReply('deepseek', 'deepseek-v4-pro', 'a', 'b', now).low, null);
  assert.ok(estimateTextReply('openai', 'gpt-6-astra', 'a', 'b', now + 30 * 86400000 - 1).high! > 0);
  assert.equal(estimateTextReply('openai', 'gpt-6-astra', 'a', 'b', now + 30 * 86400000).high, null);
});

test('preview has no provider calls, credentials or media bytes; validates persona list', async t => {
  // The route reads the clock itself: pin it to the price check date so the test cannot fail by date alone.
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(PRICE_CHECKED_AT) });
  const original = globalThis.fetch; let called = 0;
  globalThis.fetch = async () => { called++; throw new Error('No network in estimate'); };
  try {
    const body = { provider: 'openai', model: 'gpt-6-astra', mode: 'normal', hostSlug: 'marc-louvion', participants: ['marc-louvion','pieter-levels'], mediaCount: 0, messages: [{ role: 'user', content: 'How do I find customers?' }] };
    const response = await estimate(request(body)); const result = await response.json();
    assert.equal(response.status, 200); assert.equal(result.rows.length, 2); assert.ok(result.high > result.low); assert.equal(called, 0);
    assert.equal((await estimate(request({ ...body, participants: ['unknown'] }))).status, 400);
    assert.equal((await estimate(request({ ...body, messages: [{ role: 'user', content: 'Hi', images: [] }] }))).status, 400);
    await estimateMentorCost({ history: [{ role: 'user', content: 'Review this', images: [{ id: 'x', name: 'private.png', mediaType: 'image/png', dataUrl: 'data:image/png;base64,PRIVATE' }] }], participants: body.participants, hostSlug: body.hostSlug, provider: body.provider, model: body.model, mode: 'normal', savedImageCount: 2, signal: new AbortController().signal }, async (_url, init) => {
      assert.equal(new Headers(init?.headers).has('x-sauce-key'), false);
      const payload = String(init?.body); assert.ok(!payload.includes('PRIVATE')); assert.equal(JSON.parse(payload).mediaCount, 3);
      return Response.json(result);
    });
  } finally { globalThis.fetch = original; }
});

test('a malformed successful estimate cannot crash call setup or display a fabricated price', async () => {
  const turn = {history: [{role:'user' as const,content:'QA'}],participants:['jesse-venticinque'],hostSlug:'jesse-venticinque',provider:'deepseek',model:'deepseek-flash',mode:'normal',savedImageCount:0,signal:new AbortController().signal};
  for (const result of [{},null,{low:0},{low:'0.1',high:1},{low:-1,high:0},{low:2,high:1}]) {
    await assert.rejects(estimateMentorCost(turn, async()=>Response.json(result)), /estimate/);
  }
  const unavailable = await estimateMentorCost(turn, async()=>Response.json({low:null,high:null}));
  assert.equal(unavailable.high,null);
});

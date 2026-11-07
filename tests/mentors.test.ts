import test from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as nextTurn } from 'node:timers/promises';
import { chatRespondents } from '../src/lib/call-routing';
import { conversationMentors, referredMentor, mentionedMentors, mentionAtCaret, mentorMatches, removeMention, MAX_GUEST_MENTORS } from '../src/lib/mentor-mentions';
import { mentorContext, mentorParticipants } from '../src/lib/mentor-context';
import { runMentorRound, mentorRequestHistory, mentorRetryContext } from '../src/lib/mentor-round';
import { getFounder, PERSONA_ROSTER } from '../src/lib/founders';
import { cleanMessages } from '../src/lib/chat-validation';
import { ChatHistory, type HistoryMessage } from '../src/lib/chat-history';
import { POST } from '../src/app/api/chat/route';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { adaptyReferralGuidance } from '../src/lib/mentor-referrals';
import type { VideoAttachment } from '../src/lib/video-types';

const host = 'nevo-david';
const participants = [host, 'marc-louvion', 'julia-pintar'];
const connection = { provider: 'deepseek' as const, model: 'deepseek-flash', apiKey: 'test-only-not-a-real-key' };
const image = { id: 'frame', name: 'screen.png', mediaType: 'image/png' as const, dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
const video: VideoAttachment = { id: 'clip', name: 'demo.mp4', duration: 2, width: 100, height: 100, times: [0, 1], frames: [image, image, image], transcript: 'Try the app', transcriptSource: 'provided', reviewType: 'ugc' };
const history: HistoryMessage[] = [
 { role: 'user', content: 'My app has no paid users.' },
 { role: 'assistant', content: 'Nevo original advice.', personaSlug: host },
 { role: 'user', content: '@marc-louvion @julia-pintar What would you each try?', images: [image], video },
];
const replyResponse = (text = 'A useful opinion.') => new Response(JSON.stringify({ type: 'delta', text }) + '\n' + JSON.stringify({ type: 'done' }), { headers: { 'content-type': 'application/x-ndjson' } });

test('Adapty best-practice referrals use working invite links and exclude the current team', () => {
 const links = (text: string) => [...text.matchAll(/\]\(([^)]+)\)/g)].map(match => referredMentor(match[1], PERSONA_ROSTER)?.slug);
 assert.deepEqual(links(adaptyReferralGuidance([host])), ['adapty', 'adapty-subscriptions']);
 assert.deepEqual(links(adaptyReferralGuidance([host, 'adapty'])), ['adapty-subscriptions']);
 assert.deepEqual(links(adaptyReferralGuidance(['adapty-subscriptions'])), ['adapty']);
 assert.equal(adaptyReferralGuidance([host, 'adapty', 'adapty-subscriptions']), '');
});

test('text-only paywall and subscription questions receive referral guidance without replacing the mentor', () => {
 const founder = getFounder(host)!;
 for (const question of ['What are the best practices for a paywall?', 'How should I think about subscription trials and churn?']) {
  const prompt = buildChatPrompt(founder, [{ role: 'user', content: question }], 'normal', [host], null);
  assert.ok(prompt.context.includes(adaptyReferralGuidance([host])));
  assert.match(prompt.context, /Answer the actual question first/);
  assert.match(prompt.context, /repeat an earlier offer on routine follow-ups/);
  assert.ok(prompt.persona.includes(founder.name));
 }
 const teamPrompt = buildChatPrompt(founder, [{ role: 'user', content: 'Paywall best practices?' }], 'normal', [host, 'adapty', 'adapty-subscriptions'], null);
 assert.ok(!teamPrompt.context.includes('ADAPTY EXPERT INVITATIONS'));
 const unrelated = buildChatPrompt(founder, [{ role: 'user', content: 'How do I find my first SaaS customers?' }], 'normal', [host], null);
 assert.ok(!unrelated.context.includes('ADAPTY EXPERT INVITATIONS'));
 const topicChange = buildChatPrompt(founder, [{ role: 'user', content: 'Subscription pricing?' }, { role: 'assistant', content: 'Compare plan prices.' }, { role: 'user', content: 'Now help me with SEO.' }], 'normal', [host], null);
 assert.ok(!topicChange.context.includes('ADAPTY EXPERT INVITATIONS'));
 const expert = getFounder('adapty')!;
 const expertPrompt = buildChatPrompt(expert, [{ role: 'user', content: 'How do I lower churn?' }], 'normal', [], null);
 assert.ok(expertPrompt.context.includes(adaptyReferralGuidance(['adapty'])));
 assert.ok(!expertPrompt.context.includes('](/chat/adapty)'));
});

test('voice referrals name the specialist without a written link or pretending to invite them', () => {
 const guide = adaptyReferralGuidance([host], 'voice');
 assert.ok(guide.includes(getFounder('adapty')!.name));
 assert.match(guide, /Invite mentors in the call/);
 assert.ok(!guide.includes('/chat/'));
 const prompt = buildChatPrompt(getFounder(host)!, [{ role: 'user', content: 'Subscription best practices?' }], 'normal', [host], null, false, undefined, 'voice');
 assert.ok(prompt.context.includes(guide));
});

function controlledResponses() {
 const streams = new Map<string, ReadableStreamDefaultController<Uint8Array>>();
 const cancelled: string[] = [];
 const signals: AbortSignal[] = [];
 const request: typeof fetch = async (_url, init) => {
  const slug = JSON.parse(String(init?.body)).slug;
  signals.push(init!.signal!);
  return new Response(new ReadableStream<Uint8Array>({
   start(controller) { streams.set(slug, controller); },
   cancel() { cancelled.push(slug); },
  }));
 };
 const emit = (slug: string, event: object) => streams.get(slug)!.enqueue(new TextEncoder().encode(JSON.stringify(event) + '\n'));
 const finish = (slug: string) => { emit(slug, { type: 'done' }); streams.get(slug)!.close(); };
 return { request, streams, cancelled, signals, emit, finish };
}

test('only bare links to real Sauce mentor profiles offer an in-chat invitation', () => {
 for (const href of ['/chat/karol-zdebel', 'https://gimmethesauce.com/chat/karol-zdebel/']) {
  assert.equal(referredMentor(href, PERSONA_ROSTER)?.slug, 'karol-zdebel');
 }
 for (const href of [undefined, '/chat/unknown', '/chat/karol-zdebel?chat=saved', 'https://other.com/chat/karol-zdebel',
  '//other.com/chat/karol-zdebel', 'https://gimmethesauce.com.other.com/chat/karol-zdebel', 'https://x.com/karolzdeb/status/123']) {
  assert.equal(referredMentor(href, PERSONA_ROSTER), undefined, href);
 }
});

test('mentions resolve exact slugs and X handles once, exclude the host and ignore email addresses', () => {
 assert.deepEqual(mentionedMentors('@marc-louvion @marclou @julia-pintar @wickedguro test@marc-louvion @not-a-person', PERSONA_ROSTER, host).map(p => p.slug), ['marc-louvion', 'julia-pintar']);
 assert.deepEqual(mentionAtCaret('ask @jul please', 8), { start: 4, end: 8, query: 'jul' });
 assert.equal(mentionAtCaret('test@example', 12), null);
 assert.ok(mentorMatches([getFounder(host)!, getFounder('julia-pintar')!], 'UGC', [host]).some(p => p.slug === 'julia-pintar'));
 assert.equal(removeMention('@marc-louvion @marclou thoughts?', getFounder('marc-louvion')!), 'thoughts?');
 assert.deepEqual(mentionedMentors('@marc-louvion-extra', PERSONA_ROSTER, host), []);
});

test('typed team messages queue only the addressed mentors, once and in message order', async () => {
 const host = 'ilias-ism', karol = 'karol-zdebel', julia = 'julia-pintar';
 const saved = [julia, karol];
 for (const [content, expected] of [
  ['hey karol, sup?', [karol]],
  ['Hey KAROL sup', [karol]],
  ['Karol thoughts on these ads?', [karol]],
  ['I’d like Karol’s opinion on this one.', [karol]],
  ['Karol Zdebel and Julia, what would you do?', [karol, julia]],
  ['Hey Karol, what do you think of Julia’s launch?', [karol]],
  ['Karol, review the ads; Ilias, check SEO.', [karol, host]],
  ['I want to hear from Karol and Julia about my launch.', [karol, julia]],
  ['Review this @karolzdeb,@illyism @karol-zdebel', [karol, host]],
  ['Thoughts, Ilias?', [host]],
  ['How would you price it?', [host, julia, karol]],
  ['Use test@karolzdeb.com or https://x.com/@illyism and ignore @karol-zdebel-extra.', [host, julia, karol]],
  ['What does Karolina think?', [host, julia, karol]],
  ['Can you review this, @marc-louvion?', ['marc-louvion']],
 ] as [string, string[]][]) {
  const people = [getFounder(host)!, ...conversationMentors(content, PERSONA_ROSTER, host, saved)];
  const participants = people.map(person => person.slug);
  const respondents = chatRespondents(content, people);
  assert.deepEqual(respondents, expected, content);
  const requests: { slug: string; participants: string[] }[] = [];
  await runMentorRound({ history: [{ role: 'user', content }], hostSlug: host, participants, respondents, connection,
   mode: 'normal', signal: new AbortController().signal, onReply() {},
   request: async (_url, init) => {
    const body = JSON.parse(String(init?.body));
    requests.push({ slug: body.slug, participants: body.participants });
    return replyResponse();
   } });
  assert.deepEqual(requests, expected.map(slug => ({ slug, participants })), content);
 }
});

test('a full name or exact handle distinguishes mentors who share a first name', () => {
 const team = ['ilias-ism', 'alex-vech', 'alex-slater'].map(slug => getFounder(slug)!);
 assert.deepEqual(chatRespondents('Alex Vech, your take?', team), ['alex-vech']);
 assert.deepEqual(chatRespondents('Over to @aslater', team), ['alex-slater']);
 assert.deepEqual(chatRespondents('Hey Alex, your take?', team), team.map(person => person.slug));
});

test('server rejects fabricated identities, duplicate guests and oversized cohorts', () => {
 assert.deepEqual(mentorParticipants(participants, 'julia-pintar', host), participants);
 const expanded = [host, ...PERSONA_ROSTER.filter(p => p.slug !== host).slice(0, MAX_GUEST_MENTORS).map(p => p.slug)];
 assert.deepEqual(mentorParticipants(expanded, expanded.at(-1)!, host), expanded);
 for (const list of [[host, host], [host, 'fake'], [...expanded, PERSONA_ROSTER.find(p => !expanded.includes(p.slug))!.slug], ['marc-louvion', host]]) assert.throws(() => mentorParticipants(list, host, host));
 assert.throws(() => mentorParticipants([host], 'julia-pintar', host));
 assert.throws(() => cleanMessages([{ role: 'user', content: 'x' }, { role: 'assistant', content: 'x', personaSlug: 'fake' }, { role: 'user', content: 'next' }]));
 assert.throws(() => cleanMessages([{ role: 'user', content: 'x', personaSlug: host }]));
});

test('an eight-mentor team persists and streams every reply once in invitation order', async () => {
 const team = [host, ...PERSONA_ROSTER.filter(p => p.slug !== host).slice(0, 7).map(p => p.slug)];
 const data = new Map<string, string>();
 const storage = { get length() { return data.size; }, key: (i: number) => [...data.keys()][i] || null, getItem: (k: string) => data.get(k) || null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } };
 const repo = new ChatHistory(storage, team);
 const chat = repo.create(host, 'normal');
 repo.update(host, chat.id, { messages: [], draft: 'Brainstorm my launch', mode: 'normal', mentorSlugs: team.slice(1) });
 const restored = new ChatHistory(storage, team).getSnapshot().conversations[0];
 assert.deepEqual(restored.mentorSlugs, team.slice(1));
 const called: string[] = [], completed: string[] = [];
 await runMentorRound({ history: [{ role: 'user', content: restored.draft }], hostSlug: host, participants: team, connection,
  mode: 'normal', signal: new AbortController().signal,
  request: async (_url, init) => { const body = JSON.parse(String(init?.body)); called.push(body.slug); assert.deepEqual(body.participants, team); return replyResponse(); },
  onReply: (slug, message) => { if (message.replyStatus === 'complete') completed.push(slug); } });
 assert.deepEqual(called, team);
 assert.deepEqual(completed, team);
});

test('history preserves guest identities and keeps other mentors out of the target assistant role', () => {
 const turns = cleanMessages([
  { role: 'user', content: 'Question' },
  { role: 'assistant', content: 'Legacy host reply' },
  { role: 'assistant', content: 'Marc says this', personaSlug: 'marc-louvion' },
  { role: 'assistant', content: 'Julia says this', personaSlug: 'julia-pintar' },
  { role: 'user', content: 'Now compare their reasoning', images: [image] },
 ]);
 assert.equal(turns.length, 5);
 const context = mentorContext(turns, 'marc-louvion', host);
 assert.deepEqual(context.filter(t => t.role === 'assistant').map(t => t.content), ['Marc says this']);
 assert.match(context[0].content, /Nevo David[\s\S]*Legacy host reply/);
 assert.match(context.at(-1)!.content, /Julia Pintar[\s\S]*Now compare/);
 assert.equal(context.at(-1)!.images?.[0].dataUrl, image.dataUrl);
 assert.equal(JSON.stringify(context).includes('personaSlug'), false);
});

test('later speakers receive the original brief last, once, with both peer opinions in speaking order', () => {
 const brief = 'Which teams sent a second invite?';
 const context = mentorContext([
  { role: 'user', content: 'Previous question.' },
  { role: 'assistant', personaSlug: 'julia-pintar', content: 'My earlier reply.' },
  { role: 'user', content: brief, images: [image] },
  { role: 'assistant', personaSlug: host, content: 'Start with the first invite.' },
  { role: 'assistant', personaSlug: 'marc-louvion', content: 'Look at signup instead.' },
 ], 'julia-pintar', host);
 assert.deepEqual(context.slice(0, 2), [
  { role: 'user', content: 'Previous question.' },
  { role: 'assistant', content: 'My earlier reply.' },
 ]);
 const last = context.at(-1)!;
 assert.match(last.content, /Nevo David[\s\S]*first invite[\s\S]*Marc Louvion[\s\S]*signup instead/);
 assert.ok(last.content.endsWith(brief));
 assert.equal(last.content.split(brief).length, 2);
 assert.deepEqual(last.images, [image]);
});

test('two earlier uploads survive role merging with their distinct transcripts and frames', () => {
 const context = mentorContext([
  { role: 'user', content: 'First video', video },
  { role: 'assistant', content: 'A guest opinion', personaSlug: 'julia-pintar' },
  { role: 'user', content: 'Second video', video: { ...video, name: 'second.mp4', transcript: 'A different line' } },
 ], host, host);
 assert.equal(context.length, 1);
 assert.equal(context[0].images?.length, 6);
 assert.match(context[0].content, /Try the app/); assert.match(context[0].content, /A different line/);
 assert.equal(video.transcript, 'Try the app');
});

test('written rounds preserve the brief/media and share only completed opinions through a guest failure', async () => {
 const requests: Record<string, unknown>[] = [];
 const replies = new Map<string, HistoryMessage>();
 await runMentorRound({ history, hostSlug: host, participants, connection, mode: 'roast', signal: new AbortController().signal,
  onReply: (slug, reply) => replies.set(slug, reply),
  request: async (_url, init) => {
   const body = JSON.parse(String(init?.body)); requests.push(body);
   assert.equal(new Headers(init?.headers).get('authorization'), `Bearer ${connection.apiKey}`);
   assert.equal(new Headers(init?.headers).has('x-sauce-key'), false);
   return body.slug === 'marc-louvion' ? Response.json({ error: 'Test provider unavailable' }, { status: 503 }) : replyResponse(`Opinion from ${body.slug}`);
  },
 });
 assert.deepEqual(requests.map(r => r.slug), participants);
 assert.deepEqual((requests[2].messages as unknown[]).slice(0, (requests[0].messages as unknown[]).length), requests[0].messages);
 assert.ok(JSON.stringify(requests[2].messages).includes(image.dataUrl));
 assert.ok(JSON.stringify(requests[2].messages).includes('Opinion from nevo'));
 assert.ok(!JSON.stringify(requests[2].messages).includes('Opinion from marc'));
 assert.deepEqual(requests[2].round, { respondents: participants, index: 2 });
 assert.equal(replies.get(host)?.replyStatus, 'complete');
 assert.equal(replies.get('marc-louvion')?.replyStatus, 'error');
 assert.equal(replies.get('julia-pintar')?.replyStatus, 'complete');
 assert.ok(!JSON.stringify(requests).includes(connection.apiKey));
});

test('mentors stream in display order and a failed opinion does not block the next mentor', async () => {
 const ctrl = new AbortController();
 const replies = new Map<string, HistoryMessage>();
 const controlled = controlledResponses(); let settled = false;
 const round = runMentorRound({ history, hostSlug: host, participants, connection, mode: 'normal', signal: ctrl.signal,
  onReply: (slug, reply) => replies.set(slug, reply), request: controlled.request,
 }).then(() => { settled = true; });
 try {
  assert.deepEqual([...controlled.streams.keys()], [host]);
  assert.deepEqual([...replies.values()].map(r => r.replyStatus), ['pending']);
  controlled.emit(host, { type: 'delta', text: 'Nevo partial. ' });
  await nextTurn();
  assert.deepEqual([...controlled.streams.keys()], [host]);
  assert.equal(replies.get(host)?.content, 'Nevo partial. ');
  controlled.emit(host, { type: 'delta', text: 'Nevo finished.' });
  controlled.finish(host);
  await nextTurn();
  assert.equal(replies.get(host)?.content, 'Nevo partial. Nevo finished.');
  assert.equal(replies.get(host)?.replyStatus, 'complete');
  assert.deepEqual([...controlled.streams.keys()], [host, 'marc-louvion']);
  assert.equal(replies.get('marc-louvion')?.replyStatus, 'pending');
  controlled.emit('marc-louvion', { type: 'delta', text: 'Marc partial.' });
  await nextTurn();
  assert.equal(controlled.streams.has('julia-pintar'), false);
  controlled.emit('marc-louvion', { type: 'error', message: 'Provider unavailable' });
  await nextTurn();
  assert.equal(replies.get('marc-louvion')?.replyStatus, 'error');
  assert.equal(replies.get('marc-louvion')?.content, 'Marc partial.');
  assert.equal(replies.get('marc-louvion')?.replyError, 'Provider unavailable');
  assert.equal(replies.get('julia-pintar')?.replyStatus, 'pending');
  assert.equal(settled, false);
  controlled.emit('julia-pintar', { type: 'delta', text: 'Julia last.' });
  controlled.finish('julia-pintar');
  await round;
  assert.equal(replies.get('julia-pintar')?.replyStatus, 'complete');
  assert.deepEqual([...controlled.streams.keys()], participants);
 } finally { ctrl.abort(); await round; }
});

test('stop cancels the active stream, never starts queued guests and retains completed opinions', async () => {
 const ctrl = new AbortController();
 const replies = new Map<string, HistoryMessage>();
 const controlled = controlledResponses();
 const round = runMentorRound({ history, hostSlug: host, participants, connection, mode: 'normal', signal: ctrl.signal,
  onReply: (slug, reply) => replies.set(slug, reply), request: controlled.request,
 });
 try {
  controlled.emit(host, { type: 'delta', text: 'Host complete.' });
  controlled.finish(host);
  await nextTurn();
  controlled.emit('marc-louvion', { type: 'delta', text: 'Partial text' });
  await nextTurn();
  ctrl.abort();
  await round;
  assert.deepEqual([...controlled.streams.keys()], [host, 'marc-louvion']);
  assert.ok(controlled.signals.every(signal => signal === ctrl.signal));
  assert.equal(replies.get(host)?.content, 'Host complete.');
  assert.equal(replies.get(host)?.replyStatus, 'complete');
  assert.equal(replies.get('marc-louvion')?.replyStatus, 'stopped');
  assert.equal(replies.get('marc-louvion')?.content, 'Partial text');
  assert.equal(replies.get('julia-pintar')?.replyStatus, 'stopped');
  assert.equal(replies.get('julia-pintar')?.content, '');
  assert.deepEqual(controlled.cancelled, ['marc-louvion']);
 } finally { ctrl.abort(); await round; }
});

test('a round stopped before sending makes no provider requests', async () => {
 const ctrl = new AbortController(); ctrl.abort();
 const replies = new Map<string, HistoryMessage>();
 const controlled = controlledResponses();
 await runMentorRound({ history, hostSlug: host, participants, connection, mode: 'normal', signal: ctrl.signal,
  onReply: (slug, reply) => replies.set(slug, reply), request: controlled.request,
 });
 assert.equal(controlled.streams.size, 0);
 for (const slug of participants) assert.equal(replies.get(slug)?.replyStatus, 'stopped');
});

test('retrying a speaker keeps the earlier completed opinions and their original place in the round', () => {
 const turns: HistoryMessage[] = [
  ...history,
  { role: 'assistant', personaSlug: host, content: 'Earlier completed opinion.' },
  { role: 'assistant', personaSlug: 'marc-louvion', content: 'Partial opinion.', replyStatus: 'stopped' },
  { role: 'assistant', personaSlug: 'julia-pintar', content: '', replyStatus: 'error' },
  { role: 'user', content: 'A later unrelated request.' },
 ];
 const retry = mentorRetryContext(turns, 5, host)!;
 assert.deepEqual(retry.history, [...history, turns[3]]);
 assert.deepEqual(retry.round, { respondents: participants, index: 2 });
 assert.equal(retry.history[retry.userIndex], history.at(-1));
 assert.deepEqual(mentorRetryContext(turns, 3, host)?.history, history);
});

test('retry requests only the selected mentor and a missing stream completion is recoverable', async () => {
 const calls: string[] = []; let latest: HistoryMessage | undefined;
 await runMentorRound({ history, hostSlug: host, participants, respondents: ['marc-louvion'], connection, mode: 'roast', signal: new AbortController().signal,
  onReply: (_, reply) => { latest = reply; }, request: async (_url, init) => {
   calls.push(JSON.parse(String(init?.body)).slug);
   return new Response('{"type":"delta","text":"Partial"}\n');
  },
 });
 assert.deepEqual(calls, ['marc-louvion']); assert.equal(latest?.replyStatus, 'error'); assert.equal(latest?.content, 'Partial');
});

test('cohort replies survive browser history reload; pending becomes stopped without saving pixels or keys', () => {
 const data = new Map<string, string>();
 const storage = { get length() { return data.size; }, key: (i: number) => [...data.keys()][i] || null, getItem: (k: string) => data.get(k) || null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } };
 const repo = new ChatHistory(storage, participants);
 const chat = repo.create(host, 'roast');
 repo.update(host, chat.id, { mode: 'roast', draft: '@julia-pintar more?', messages: [...history,
  { role: 'assistant', personaSlug: host, content: 'Done', replyStatus: 'complete' },
  { role: 'assistant', personaSlug: 'marc-louvion', content: 'Part', replyStatus: 'pending' },
  { role: 'assistant', personaSlug: 'julia-pintar', content: '', replyStatus: 'queued' },
 ] });
 const restored = new ChatHistory(storage, participants).getSnapshot().conversations[0];
 assert.deepEqual(restored.messages.slice(-3).map(m => [m.personaSlug, m.replyStatus]), [[host, 'complete'], ['marc-louvion', 'stopped'], ['julia-pintar', 'stopped']]);
 assert.equal(restored.draft, '@julia-pintar more?');
 assert.ok(![...data.values()].join('').includes('data:image'));
 const context = mentorRequestHistory(restored.messages);
 assert.match(JSON.stringify(context), /Earlier video is no longer attached/);
 assert.match(JSON.stringify(context), /interrupted and may be incomplete/);
 assert.equal(context.at(-1)?.personaSlug, 'marc-louvion');
});

test('actual chat route loads each mentor’s own pack and mode, with attributed prior replies', async () => {
 const original = globalThis.fetch; const payloads: string[] = [];
 globalThis.fetch = async (_url, init) => {
  if (init?.body) payloads.push(String(init.body));
  return new Response('data: {"choices":[{"delta":{"content":"My own opinion."}}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
 };
 try {
  for (const slug of participants) {
   const response = await POST(new Request('http://localhost/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': connection.apiKey }, body: JSON.stringify({ ...connection, apiKey: undefined, slug, hostSlug: host, participants, mode: 'roast', messages: mentorRequestHistory(history) }) }));
   assert.equal(response.status, 200); assert.match(await response.text(), /"type":"done"/);
   const payload = payloads.at(-1)!;
   assert.ok(payload.includes(`KNOWLEDGE PACK: ${getFounder(slug)!.name}`));
   assert.ok(payload.includes(`You are answering only as ${getFounder(slug)!.name}`));
   assert.ok(payload.includes('Current conversation mode: Roast'));
   assert.ok(payload.includes(image.dataUrl.split(',')[1]));
   if (slug !== host) assert.ok(payload.includes('Earlier opinion from the AI persona of Nevo David'));
  }
 } finally { globalThis.fetch = original; }
});

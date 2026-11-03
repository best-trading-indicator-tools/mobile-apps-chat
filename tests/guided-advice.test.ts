import test from 'node:test';
import assert from 'node:assert/strict';
import { PROBLEM_TOPICS, detectProblemTopics, inferProblemProduct, recommendMentors, problemBriefDraft, cleanProblemRoute, type ProblemBrief } from '../src/lib/problem-brief';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { cleanAppMemories, type AppMemory } from '../src/lib/app-memory';
import { cleanAppContext, cleanAppProfile, cleanListing, withStoreListing, appContextText, type AppProfile } from '../src/lib/app-profile';
import { AppProfileLibrary } from '../src/lib/app-profile-library';
import { ChatHistory } from '../src/lib/chat-history';
import { mentorRequestHistory } from '../src/lib/mentor-round';
import { cleanMessages } from '../src/lib/chat-validation';
import { mentorContext } from '../src/lib/mentor-context';
import { knowledgeQuery, retrieveKnowledge, type KnowledgeDocument } from '../src/lib/knowledge';

const date = '2026-10-29T10:00:00.000Z';
const profile: AppProfile = { id: 'fitness', name: 'Fitness', audience: 'New lifters', goals: 'Reduce churn', notes: 'Two weeks available; no paid acquisition budget.', listings: [], selectedScreenshots: [], includeScreenshots: false, stage: 'launched', businessModel: 'subscription', updatedAt: date };
const record: AppMemory = { id: 'trial-test', kind: 'experiment', title: 'Longer free trial', detail: 'Compare the existing trial with a longer trial.', status: 'completed', outcome: 'No clear improvement.', evidence: 'Small sample; 120 people, Oct 1–14.', observedOn: '2026-10-14', confirmedAt: date };
const brief: ProblemBrief = { topicId: 'paywall', secondaryTopicId: 'onboarding', problem: 'People leave before paying.', outcome: 'Decide what to change.', constraints: 'No redesign budget.', stage: 'launched', product: 'mobile', team: true };
const audienceListings = [
  cleanListing({ platform: 'apple', appId: '123456789', url: 'https://apps.apple.com/us/app/id123456789', fetchedAt: date, name: 'Fitness', category: 'Health & Fitness', description: 'Workout tracking for beginners learning strength training.' }),
  cleanListing({ platform: 'google', appId: 'com.example.fitness', url: 'https://play.google.com/store/apps/details?id=com.example.fitness', fetchedAt: date, name: 'Fitness', category: 'Health & Fitness', description: 'Plan strength training and log your gym workouts.' }),
];
function storage() { const map = new Map<string, string>(); return { get length() { return map.size; }, key: (i: number) => [...map.keys()][i] || null, getItem: (key: string) => map.get(key) || null, setItem: (key: string, value: string) => { map.set(key, value); }, removeItem: (key: string) => { map.delete(key); } }; }

test('routing covers the live roster, distinguishes unknown problems and picks relevant complements', () => {
  for (const topic of PROBLEM_TOPICS) for (const mentor of topic.mentors) assert.ok(PERSONA_ROSTER.some(p => p.slug === mentor.slug), mentor.slug);
  assert.deepEqual(detectProblemTopics('I need help with something'), []);
  assert.equal(detectProblemTopics('Apple rejected my submission with a guideline notice')[0].id, 'app-review');
  assert.equal(detectProblemTopics('people stop using the app and never come back')[0].id, 'retention');
  assert.equal(detectProblemTopics('How should I improve pricing for my abonnement?')[0].id, 'subscriptions');
  assert.deepEqual(detectProblemTopics('my photography app'), []);
  assert.equal(detectProblemTopics('How do I manage creators making 100 original short videos per week for my mobile app?')[0]?.id, 'clipping');
  assert.equal(detectProblemTopics('Which moments should I cut into podcast clips?').some(topic => topic.id === 'clipping'), false);
  assert.equal(detectProblemTopics('People install my fitness app but leave during onboarding. The paywall also gets very few purchases.')[0].id, 'onboarding');
});
test('AI routing accepts known mentors, asks clarification without a fabricated team, and rejects invented identities', () => {
  const route = { topicId: 'onboarding', secondaryTopicId: 'paywall', reasoning: 'The earliest stated drop is during onboarding.', clarification: null, mentors: [{ slug: 'jake-mor', reason: 'Review the first-session sequence.' }, { slug: 'adapty', reason: 'Assess the offer after activation.' }] };
  assert.equal(cleanProblemRoute(route, PERSONA_ROSTER).topicId, 'onboarding');
  assert.throws(() => cleanProblemRoute({ ...route, mentors: [{ slug: 'invented-person', reason: 'Unknown' }] }, PERSONA_ROSTER));
  assert.throws(() => cleanProblemRoute({ ...route, mentors: [route.mentors[0], route.mentors[0]] }, PERSONA_ROSTER));
  assert.throws(() => cleanProblemRoute({ ...route, topicId: 'invented' }, PERSONA_ROSTER));
  assert.deepEqual(cleanProblemRoute({ ...route, topicId: null, clarification: 'What are users doing that you want to change?' }, PERSONA_ROSTER).mentors, []);
});
test('actual AI routing endpoint bounds input, forwards selected app context, and returns validated matches without saving them', async () => {
  const { POST } = await import('../src/app/api/advice-route/route');
  const original = globalThis.fetch; let payload = '';
  const route = { topicId: 'onboarding', secondaryTopicId: 'paywall', reasoning: 'Start at the earlier drop in the funnel.', clarification: null, mentors: [{ slug: 'jake-mor', reason: 'Review activation.' }, { slug: 'adapty', reason: 'Review the purchase offer.' }] };
  const request = (extra: object = {}, key = 'test-only') => new Request('http://localhost/api/advice-route', { method: 'POST', headers: { 'content-type': 'application/json', ...(key ? { 'x-sauce-key': key } : {}) }, body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-v4-pro', problem: 'Users leave during onboarding.', product: 'mobile', app: { ...profile, memories: [record] }, ...extra }) });
  globalThis.fetch = async (_url, init) => { payload = String(init?.body); return new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: JSON.stringify(route) } }] })}\n\ndata: [DONE]\n\n`, { headers: { 'content-type': 'text/event-stream' } }); };
  try {
    assert.equal((await POST(request({}, ''))).status, 401);
    assert.equal((await POST(request({ problem: 'x'.repeat(2501) }))).status, 400);
    assert.equal((await POST(request({ product: 'unknown' }))).status, 400);
    const response = await POST(request());
    assert.equal(response.status, 200); assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual((await response.json()).route, route);
    assert.match(payload, /New lifters/); assert.match(payload, /No clear improvement/); assert.match(payload, /funnel sequence/);
    assert.doesNotMatch(payload, /test-only/); assert.equal(JSON.parse(payload).max_tokens, 2048);
    assert.deepEqual(JSON.parse(payload).thinking, { type: 'disabled' });
    assert.deepEqual(JSON.parse(payload).response_format, { type: 'json_object' });
    assert.match(payload, /Suggest THREE relevant personas/);
    const importedApp = { ...profile, audience: '', listings: audienceListings };
    assert.equal((await POST(request({ app: importedApp }))).status, 200);
    const supplied = JSON.parse(JSON.parse(payload).messages.at(-1).content).app;
    assert.equal(supplied.audience, '');
    assert.deepEqual(supplied.storeListings.map((l: { description: string }) => l.description), audienceListings.map(l => l.description));
    assert.equal(supplied.storeListings[0].storefrontCountry, 'us');
    assert.match(payload, /Infer the intended audience/);
    assert.match(payload, /storefront, not proof of a target market/);
    const saas = { ...profile, productType: 'saas', website: 'https://example.com/', description: 'Scheduling for freelance designers', listings: [] };
    assert.equal((await POST(request({ product: 'saas', app: saas }))).status, 200);
    const product = JSON.parse(JSON.parse(payload).messages.at(-1).content).app;
    assert.equal(product.productType, 'saas');
    assert.equal(product.website, saas.website);
    assert.equal(product.description, saas.description);
    assert.deepEqual(product.storeListings, []);

  } finally { globalThis.fetch = original; }
});
test('listing audience context reaches chat and source lookup without overwriting owner refinements', () => {
  const imported = { ...profile, audience: '', listings: audienceListings };
  const context = cleanAppContext({ ...imported, attachedScreenshots: [], screenshotNote: '' });
  const chatContext = appContextText(context);
  for (const listing of audienceListings) assert.ok(chatContext.includes(listing.description));
  assert.match(chatContext, /explicit refinement and takes priority/);
  assert.match(knowledgeQuery([{ role: 'user', content: 'What would help my app?', appContext: context }]).app, /beginners learning strength training/);
  const refined = withStoreListing({ ...imported, audience: 'Experienced coaches managing their clients' }, audienceListings[0]);
  assert.equal(cleanAppProfile(refined).audience, refined.audience);
  const refinedQuery = knowledgeQuery([{ role: 'user', content: 'What would help my app?', appContext: { ...context, audience: refined.audience } }]);
  assert.match(refinedQuery.app, /Experienced coaches/); assert.doesNotMatch(refinedQuery.app, /beginners/);
  assert.equal(cleanAppProfile(imported).audience, '');
});
test('solo, mixed problem and SaaS teams stay bounded and do not use revenue ranks', () => {
  assert.deepEqual(recommendMentors({ ...brief, team: false }, PERSONA_ROSTER).map(m => m.slug), ['adapty']);
  const team = recommendMentors(brief, PERSONA_ROSTER).map(m => m.slug);
  assert.equal(team[0], 'adapty'); assert.ok(team.includes('jake-mor')); assert.equal(new Set(team).size, team.length); assert.ok(team.length <= 3);
  assert.equal(recommendMentors({ ...brief, product: 'saas', team: false }, PERSONA_ROSTER)[0].slug, 'tibo-maker');
  assert.deepEqual(recommendMentors({ ...brief, topicId: 'unknown' }, PERSONA_ROSTER), []);
  assert.deepEqual(recommendMentors(brief, []), []);
});
test('a description alone routes mobile and SaaS questions without extra questionnaire fields', () => {
  for (const [problem, expected] of [['My SaaS trial is not converting', 'tibo-maker'], ['My fitness app paywall is not converting', 'adapty']] as const) {
    const topic = detectProblemTopics(problem)[0];
    const minimal = { problem, topicId: topic.id, outcome: '', constraints: '', stage: '', product: inferProblemProduct(problem), team: false };
    assert.equal(recommendMentors(minimal, PERSONA_ROSTER)[0].slug, expected);
    const draft = problemBriefDraft(minimal, []);
    assert.match(draft, new RegExp(problem));
    assert.doesNotMatch(draft, /Desired outcome:|Constraints:|Stage:/);
  }
});
test('guided brief survives history reload as an unsent draft with the selected app and invited mentors', () => {
  const store = storage(); const slugs = PERSONA_ROSTER.map(p => p.slug); const history = new ChatHistory(store, slugs);
  const draft = problemBriefDraft(brief, ['jake-mor'], profile);
  const chat = history.create('adapty', 'normal', profile.id);
  history.update(chat.slug, chat.id, { draft, mode: 'normal', messages: [], appProfileId: profile.id });
  const restored = new ChatHistory(store, slugs).getSnapshot().conversations[0];
  assert.equal(restored.messages.length, 0); assert.equal(restored.appProfileId, profile.id);
  assert.match(restored.draft, /@jake-mor/); assert.match(restored.draft, /No redesign budget/); assert.match(restored.draft, /no change is warranted/);
  assert.throws(() => problemBriefDraft({ ...brief, problem: ' ' }, [], profile));
});
test('memory validates confirmation, dates and limits, and plans cannot acquire reported results', () => {
  assert.equal(cleanAppMemories([{ ...record, status: 'planned', outcome: 'Imagined success' }])[0].outcome, '');
  assert.equal(cleanAppMemories([{ ...record, kind: 'decision' }])[0].outcome, '');
  assert.throws(() => cleanAppMemories([{ ...record, confirmedAt: '' }]), /confirm/);
  assert.throws(() => cleanAppMemories([{ ...record, observedOn: '2026-02-30' }]), /date/);
  assert.throws(() => cleanAppMemories([{ ...record, kind: 'result', outcome: '' }]), /observed result/);
  assert.throws(() => cleanAppMemories([record, record]));
  assert.throws(() => cleanAppMemories(Array.from({ length: 21 }, (_, i) => ({ ...record, id: String(i) }))));
  const cleaned = cleanAppMemories([{ ...record, apiKey: 'not-saved', detail: 'x'.repeat(2000) }])[0];
  assert.equal('apiKey' in cleaned, false); assert.equal(cleaned.detail.length, 1200);
  assert.equal(cleanAppProfile(profile).stage, 'launched'); assert.equal(cleanAppProfile({ ...profile, stage: 'unknown' }).stage, undefined);
});
test('confirmed records persist, reach all mentor contexts, and old chat snapshots retain old outcomes', () => {
  const store = storage(); const apps = new AppProfileLibrary(store);
  apps.save({ ...profile, memories: [record] });
  const restored = new AppProfileLibrary(store).getSnapshot().profiles[0];
  assert.deepEqual(restored.memories, [record]);
  const context = cleanAppContext({ ...restored, attachedScreenshots: [], screenshotNote: '' });
  const chats = new ChatHistory(store, ['adapty', 'jake-mor']); const chat = chats.create('adapty', 'normal', profile.id);
  chats.update(chat.slug, chat.id, { mode: 'normal', draft: '', messages: [{ role: 'user', content: 'What about mine?', appContext: context }] });
  apps.save({ ...restored, memories: [{ ...record, outcome: 'Revised result' }] });
  const messages = new ChatHistory(store, ['adapty', 'jake-mor']).getSnapshot().conversations[0].messages;
  assert.equal(messages[0].appContext?.memories?.[0].outcome, record.outcome);
  for (const slug of ['adapty', 'jake-mor']) {
    const turns = mentorContext(cleanMessages(mentorRequestHistory(messages)), slug, 'adapty');
    assert.match(turns[0].content, /No clear improvement/); assert.match(turns[0].content, /not independently verified/);
    assert.match(turns[0].content, /Planned and running experiments have no established outcome/);
  }
  assert.match(appContextText(context), /Do not claim to save or update memory/);
});

const doc = (id: string, summary: string): KnowledgeDocument => ({ id, title: id, summary, evidence: 'verified', url: `https://example.com/${id}`, type: 'article', checkedAt: '2026-10-29' });
test('vague requests retrieve from current app goals, with no cross-app or unverified-source leakage', () => {
  const context = cleanAppContext({ ...profile, attachedScreenshots: [], screenshotNote: '' });
  const other = cleanAppContext({ ...context, id: 'other', goals: 'launch video', notes: 'launch launch launch' });
  const query = knowledgeQuery([{ role: 'user', content: 'launch video', appContext: other }, { role: 'assistant', content: 'launch launch' }, { role: 'user', content: 'What about mine?', appContext: context }]);
  assert.equal(query.previous, ''); assert.match(query.app, /churn/); assert.doesNotMatch(query.app, /\blaunch\b/);
  const docs = [doc('retention', 'Churn retention lifecycle subscription'), doc('launch', 'Launch video story demonstration'), { ...doc('lead', 'Churn retention'), evidence: 'secondary' as const }];
  assert.equal(retrieveKnowledge(docs, query)[0].id, 'retention');
  assert.ok(!retrieveKnowledge(docs, query).some(d => d.id === 'lead'));
  const noApp = knowledgeQuery([{ role: 'user', content: 'launch video', appContext: other }, { role: 'user', content: 'What about mine?' }]);
  assert.equal(noApp.app, ''); assert.equal(noApp.previous, '');
});
test('explicit new topic outranks stale goals and conceptual wording finds relevant sources', () => {
  const docs = [doc('retention', 'retention churn subscription lifecycle habit'), doc('launch', 'launch story positioning demonstration distribution')];
  const found = retrieveKnowledge(docs, { focus: 'Help with my launch video', previous: 'churn '.repeat(100), app: 'retention '.repeat(100) });
  assert.equal(found[0].id, 'launch'); assert.equal(found.length, 1);
  assert.equal(retrieveKnowledge([doc('retention', 'retention churn lifecycle')], 'People stop using it and never come back')[0].id, 'retention');
});
test('source lookup retains same-app follow-ups when repeated profile snapshots are deduplicated', () => {
  const appContext = cleanAppContext({ ...profile, attachedScreenshots: [], screenshotNote: '' });
  const projected = mentorRequestHistory([{ role: 'user', content: 'What can improve onboarding activation?', appContext }, { role: 'assistant', content: 'Consider the first useful moment.' }, { role: 'user', content: 'And how would you measure that?', appContext }]);
  assert.equal(projected[0].appContext, undefined);
  const query = knowledgeQuery(cleanMessages(projected));
  assert.match(query.previous, /onboarding activation/);
  assert.throws(() => cleanMessages([{ role: 'user', content: 'Question', appContext, contextAppId: 'another-app' }]));
});

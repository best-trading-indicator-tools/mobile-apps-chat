import test from 'node:test';
import assert from 'node:assert/strict';
import { withDeadline } from '../src/lib/with-deadline';
import { requestMentorMatch } from '../src/lib/mentor-match-request';
import { detectProblemTopics, recommendMentors, type ProblemBrief } from '../src/lib/problem-brief';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { streamChat } from '../src/lib/providers';
import { POST } from '../src/app/api/advice-route/route';
import { ChatHistory } from '../src/lib/chat-history';
import { conversationMentors } from '../src/lib/mentor-mentions';

test('business acquisition questions reach Andrew and David without replacing user-acquisition advice', () => {
  for (const problem of ['I want to buy a SaaS', 'How do I value my mobile app?', 'What due diligence comes before selling my app?', 'How do I compare an earnout with cash?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic.id, 'acquisitions', problem);
    const matches = recommendMentors({ problem, topicId: topic.id, product: 'mobile', team: true, stage: '', outcome: '', constraints: '' }, PERSONA_ROSTER);
    assert.deepEqual(matches.map(m => m.slug), ['andrew-gazdecki', 'david-attias']);
  }
  assert.equal(detectProblemTopics('How can I find my first users?')[0].id, 'acquisition');
  assert.equal(detectProblemTopics('Improve paid acquisition ROAS')[0].id, 'ads');
  assert.equal(detectProblemTopics('Find a viral feature')[0].id, 'viral-feature');
});

test('the chosen team survives draft edits, follow-ups and reloads, without re-adding deselected mentors', () => {
  const data = new Map<string, string>();
  const storage = { get length() { return data.size; }, key: (i: number) => [...data.keys()][i] || null, getItem: (k: string) => data.get(k) || null, setItem: (k: string, v: string) => { data.set(k, v); }, removeItem: (k: string) => { data.delete(k); } };
  const slugs = PERSONA_ROSTER.map(p => p.slug);
  const history = new ChatHistory(storage, slugs);
  const chat = history.create('joseph-choi', 'normal');
  history.update(chat.slug, chat.id, { messages: [], mode: 'normal', draft: 'no sales', mentorSlugs: ['adapty', 'adapty', 'joseph-choi', 'unknown'] });
  history.update(chat.slug, chat.id, { messages: [], mode: 'normal', draft: 'What should I try next?' });
  const restored = new ChatHistory(storage, slugs).getSnapshot().conversations[0];
  assert.deepEqual(restored.mentorSlugs, ['adapty']);
  assert.deepEqual(conversationMentors(restored.draft, PERSONA_ROSTER, chat.slug, restored.mentorSlugs).map(p => p.slug), ['adapty']);
  assert.deepEqual(conversationMentors('@adapty @david-attias', PERSONA_ROSTER, chat.slug, restored.mentorSlugs).map(p => p.slug), ['adapty', 'david-attias']);
  history.update(chat.slug, chat.id, { messages: [], mode: 'normal', draft: '', mentorSlugs: [] });
  assert.deepEqual(new ChatHistory(storage, slugs).getSnapshot().conversations[0].mentorSlugs, []);
});

test('short sales and single-topic briefs get three relevant choices, but specialist-only topics are not padded', () => {
  for (const problem of ['no sales', 'pas de ventes', 'Improve my onboarding', 'Find a viral feature']) {
    const topic = detectProblemTopics(problem)[0];
    const brief: ProblemBrief = { problem, topicId: topic.id, product: 'mobile', team: true, stage: '', outcome: '', constraints: '' };
    const matches = recommendMentors(brief, PERSONA_ROSTER);
    assert.equal(matches.length, 3, problem);
    assert.equal(new Set(matches.map(m => m.slug)).size, 3);
    if (problem === 'no sales') {
      assert.equal(topic.id, 'sales');
      assert.deepEqual(matches.map(m => m.slug), ['jesse-venticinque', 'joseph-choi', 'adapty']);
      assert.equal(recommendMentors({ ...brief, product: 'saas' }, PERSONA_ROSTER).length, 3);
    }
  }
  assert.equal(recommendMentors({ problem: 'Apple rejected my app', topicId: 'app-review', product: 'mobile', team: true, stage: '', outcome: '', constraints: '' }, PERSONA_ROSTER).length, 2);
});

test('deadline releases the caller and aborts work even if a provider ignores cancellation', async () => {
  let signal: AbortSignal | undefined;
  await assert.rejects(withDeadline(s => { signal = s; return new Promise(() => {}); }, 10), { name: 'TimeoutError' });
  assert.equal(signal?.aborted, true);
  const cancel = new AbortController();
  const result = withDeadline(() => new Promise(() => {}), 1000, cancel.signal);
  cancel.abort();
  await assert.rejects(result, { name: 'AbortError' });
});

test('matching handles a stuck body, an HTML gateway error, cancellation, and a successful retry', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(new ReadableStream({ start() {} }), { headers: { 'content-type': 'application/json' } });
    await assert.rejects(requestMentorMatch({}, 'test-key', new AbortController().signal, 10), /Matching took too long/);
    globalThis.fetch = async () => new Response('<html>Gateway timeout</html>', { status: 504 });
    await assert.rejects(requestMentorMatch({}, 'test-key', new AbortController().signal), /incomplete response/);
    globalThis.fetch = async () => new Promise(() => {});
    const cancel = new AbortController();
    const pending = requestMentorMatch({}, 'test-key', cancel.signal);
    cancel.abort();
    await assert.rejects(pending, { name: 'AbortError' });
    globalThis.fetch = async () => Response.json({ route: { topicId: 'sales' } });
    assert.deepEqual(await requestMentorMatch({}, 'test-key', new AbortController().signal), { topicId: 'sales' });
  } finally { globalThis.fetch = original; }
});

test('fast JSON is limited to matching; DeepSeek thinks only for medium-effort chat and reports it', async () => {
  const original = globalThis.fetch;
  let sent: Record<string, unknown> = {};
  globalThis.fetch = async (_url, init) => {
    sent = JSON.parse(String(init?.body));
    return new Response('data: {"choices":[{"delta":{"reasoning_content":"hmm"}}]}\n\ndata: {"choices":[{"delta":{"content":"hello"}}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  };
  try {
    for await (const text of streamChat('deepseek', { apiKey: 'test-key', model: 'deepseek-v4-pro', persona: 'Test', mode: 'Normal', effort: 'low', messages: [{ role: 'user', content: 'Hello' }] })) assert.equal(text, 'hello');
    assert.deepEqual(sent.thinking, { type: 'disabled' });
    assert.equal(sent.response_format, undefined);
    let thinking = 0;
    for await (const text of streamChat('deepseek', { apiKey: 'test-key', model: 'deepseek-v4-pro', persona: 'Test', mode: 'Deep dive', effort: 'medium', onThinking: () => thinking++, messages: [{ role: 'user', content: 'Hello' }] })) assert.equal(text, 'hello');
    assert.equal(sent.thinking, undefined);
    assert.equal(thinking, 1);
  } finally { globalThis.fetch = original; }
});

test('empty reasoning-only and malformed provider matches produce a useful retriable error', async () => {
  const original = globalThis.fetch;
  try {
    for (const delta of [{ reasoning_content: 'not a usable match' }, { content: '{"topicId":' }]) {
      globalThis.fetch = async () => new Response(`data: ${JSON.stringify({ choices: [{ delta }] })}\n\ndata: [DONE]\n\n`, { headers: { 'content-type': 'text/event-stream' } });
      const response = await POST(new Request('http://localhost/api/advice-route', { method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-key' }, body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-v4-pro', problem: 'no sales', product: 'mobile' }) }));
      assert.equal(response.status, 502);
      assert.match((await response.json()).error, /complete mentor match/);
    }
  } finally { globalThis.fetch = original; }
});

test('a mentor without the requested specialty can refer to the current roster in text and calls', async () => {
  const { buildChatPrompt } = await import('../src/lib/chat-prompt');
  const { discoveryPersona } = await import('../src/lib/persona-discovery');
  const host = PERSONA_ROSTER.find(p => p.slug === 'ilias-ism')!;
  const messages = [{ role: 'user' as const, content: 'Is there a mentor here who knows about warming TikTok accounts for a SaaS launch?' }];
  for (const delivery of [undefined, 'voice'] as const) {
    const prompt = buildChatPrompt(host, messages, 'normal', [host.slug], null, false, undefined, delivery);
    for (const mentor of PERSONA_ROSTER) {
      assert.ok(prompt.persona.includes(`${mentor.name} | /chat/${mentor.slug}: ${discoveryPersona(mentor).bestFor}`), mentor.slug);
    }
    assert.match(prompt.persona, /If nobody covers it, say so/);
    assert.ok(prompt.persona.includes(delivery === 'voice' ? 'Say the mentor’s name' : 'Markdown link on the mentor’s name'));
  }
  for (const problem of [messages[0].content, 'Who can advise on account warm-up?', 'How do I handle mass posting on social media?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'account-warming');
    const matches = recommendMentors({ problem, topicId: topic.id, product: 'saas', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0].slug, 'karol-zdebel');
  }
  assert.equal(detectProblemTopics('How do I hire clippers for TikTok slideshows?')[0].id, 'clipping');
});

test('iPhone-farm sizing questions route to yanme, general warm-up stays with Karol Zdebel', () => {
  for (const problem of ['How many accounts per phone should my iPhone farm run?', 'Is a phone farm with used iPhones cheaper than UGC creators? What CPM should I expect?', 'Should I automate posting with a scheduler or keep posting by hand on my phone farm?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'account-warming', problem);
    const matches = recommendMentors({ problem, topicId: topic.id, product: 'mobile', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0].slug, 'yanme', problem);
  }
  const general = recommendMentors({ problem: 'Who can advise on account warm-up?', topicId: 'account-warming', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.deepEqual(general.map(m => m.slug).slice(0, 2), ['karol-zdebel', 'yanme']);
});

test('personal brand questions route to Jack Hopkins', () => {
  for (const problem of ['How do I build a personal brand as a solo founder?', 'Should I start a YouTube channel to document building my app?', 'I want to grow my Instagram audience before launch, where do I start?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'personal-brand', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'jack-hopkins');
    }
  }
});

test('creator equity questions reach Connor Burd, while his X handle invites only him', () => {
  const problem = 'A creator wants 50% equity for three videos. Who should I ask?';
  const topic = detectProblemTopics(problem)[0];
  assert.equal(topic.id, 'creator-equity');
  const matches = recommendMentors({ problem, topicId: topic.id, product: 'mobile', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.equal(matches[0].slug, 'connor-burd');
  assert.deepEqual(conversationMentors('@BusDownBonnor weigh in?', PERSONA_ROSTER, 'connor-mclaren').map(person => person.slug), ['connor-burd']);
});

test('X and LinkedIn personal brand questions route to Mubbu', () => {
  for (const problem of ['How do I build a personal brand on X that brings B2B leads?', 'I want a founder personal brand on LinkedIn that books calls with buyers.', 'Should I hire a ghostwriter for my personal brand on X?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'personal-brand', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'mubbu', problem);
    }
  }
  const youtube = recommendMentors({ problem: 'How do I build a personal brand as a solo founder?', topicId: 'personal-brand', product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.deepEqual(youtube.map(m => m.slug), ['jack-hopkins', 'mubbu', 'james-smith']);
});

test('creator monetisation questions route to Antoine Bouganne', () => {
  for (const problem of ['How do I get paid for my TikTok views? My RPM is tiny.', 'Comment toucher la rémunération TikTok et passer à 10 000 abonnés ?', 'I have 20k followers. How do I land brand deals and monetize my audience?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'creator-monetization', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'antoine-bouganne', problem);
    }
  }
  assert.notEqual(detectProblemTopics('How much should I pay TikTok creators for UGC videos?')[0]?.id, 'creator-monetization');
});

test('AI search, GEO and comparison-page questions route to Rob Hoffman', () => {
  for (const problem of ['How do I get my SaaS recommended by ChatGPT and showing up in AI Overviews?', 'Our competitor outranks us. Should we build alternatives pages for GEO and AEO?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'search', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'rob-hoffman', problem);
    }
  }
  const general = recommendMentors({ problem: 'How do I fix SEO for my landing page on Google?', topicId: 'search', product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.deepEqual(general.map(m => m.slug), ['ilias-ism', 'rob-hoffman', 'tibo-maker']);
});

test('Instagram reach, ranking and Trial Reels questions route to Adam Mosseri', () => {
  for (const problem of ['Our Instagram reach dropped and our Reels get fewer views. How does the Instagram algorithm rank them?', 'Should we use trial reels to test a new format?', 'Are we shadowbanned on Instagram?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'instagram', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'adam-mosseri', problem);
    }
  }
  const team = recommendMentors({ problem: 'Why did our Instagram views drop?', topicId: 'instagram', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.deepEqual(team.map(m => m.slug), ['adam-mosseri', 'karol-zdebel', 'julia-pintar']);
  assert.equal(detectProblemTopics('How do I grow my Instagram account as a founder personal brand?')[0]?.id, 'personal-brand');
});

test('lead magnet, email list and sales-call personal brand questions route to James Smith', () => {
  for (const problem of ['I have 30,000 followers but almost nobody buys. How do I turn followers into clients?', 'For my personal brand, should I give a PDF lead magnet or an email course?', 'I run an online coaching business from my personal brand. Should I keep doing sales calls?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'personal-brand', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'james-smith', problem);
    }
  }
  assert.equal(detectProblemTopics('I have 20k followers. How do I land brand deals and monetize my audience?')[0]?.id, 'creator-monetization');
});

test('Reddit questions route to the Reddit App Marketer', () => {
  for (const problem of ['How do I get my first app users from Reddit without getting banned?', 'Which subreddits should I post my app in?', 'My post got removed from a subreddit for self-promotion. What now?', 'Can I DM redditors who commented on a competitor thread?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'reddit', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'reddit-app-marketer', problem);
    }
  }
  assert.notEqual(detectProblemTopics('How do I get my first 100 users?')[0]?.id, 'reddit');
});

test('AI mini-drama, anime and story-video questions route to the Mini-Drama Director', () => {
  for (const problem of ['How do I make AI mini-dramas to promote my app?', 'I want to start a stickman video channel for my app. Where do I begin?', 'My AI anime character changes face between clips. How do I keep it consistent?', 'Can a micro-drama series made with Seedance bring installs to my app?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'mini-drama', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'mini-drama-director', problem);
    }
  }
  assert.notEqual(detectProblemTopics('How do I write better hooks for my UGC creators?')[0]?.id, 'mini-drama');
});

test('content system, scripting, AI script and creative director questions route to Sam Gaudet', () => {
  for (const problem of ['For my personal brand, how do I pick the topic, angle and format of each video?', 'I want to build a personal brand but my AI-written scripts sound like a robot.', 'When should I hire a creative director or content manager for my personal brand?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'personal-brand', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'sam-gaudet', problem);
    }
  }
  const youtube = recommendMentors({ problem: 'My YouTube channel gets views but my titles and thumbnails do not get clicks.', topicId: 'youtube', product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.deepEqual(youtube.map(m => m.slug), ['sam-gaudet', 'sean-cannell']);
  const general = recommendMentors({ problem: 'How do I build a personal brand as a solo founder?', topicId: 'personal-brand', product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.deepEqual(general.map(m => m.slug), ['jack-hopkins', 'mubbu', 'james-smith']);
});

test('Ad creative volume, variation and testing questions route to Hamza Alsamraee first; other paid-ads routes are unchanged', () => {
  for (const [problem, product] of [['How many ad variations should I make per concept before I kill it?', 'mobile'], ['How many new creatives a month do I need for $50K of Meta ads?', 'mobile'], ['My hook rate is high but the ad does not convert on paid ads.', 'mobile'], ['How should I set up creative testing for my Meta ads?', 'saas'], ['When should I be turning off a winning ad in my paid ads account?', 'mobile']] as const) {
    const matches = recommendMentors({ problem, topicId: 'ads', product, team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0].slug, 'hamza-alsamraee', problem);
    assert.equal(new Set(matches.map(m => m.slug)).size, matches.length, problem);
  }
  for (const problem of ['Should I run paid ads for my app?', 'My Meta ads stopped being profitable when I scaled the budget.', 'What CPI should I expect from paid ads?'])
    assert.ok(!recommendMentors({ problem, topicId: 'ads', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER).some(m => m.slug === 'hamza-alsamraee'), problem);
  assert.notEqual(recommendMentors({ problem: 'How many ad variations should I test in Apple Search Ads?', topicId: 'apple-ads', product: 'mobile', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0]?.slug, 'hamza-alsamraee');
});

test('Meta ads, creative, offer and scaling questions route to Alex Becker; app subscription economics keep Vahe first', () => {
  for (const [problem, product] of [['How do I make static image ads for my paid ads on Facebook?', 'mobile'], ['My paid ads get clicks but the landing page and the offer do not convert.', 'saas'], ['Mes pubs Facebook ne sont pas rentables.', 'mobile']] as const) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'ads', problem);
    const matches = recommendMentors({ problem, topicId: topic.id, product, team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.deepEqual(matches.map(m => m.slug), ['alex-becker', 'vahe-baghdasaryan', 'ben-heath'], problem);
  }
  for (const problem of ['Should I run paid ads for my app?', 'My trial starts from Meta ads are cheap but nobody subscribes.', 'What CPI should I expect from paid ads?']) {
    const matches = recommendMentors({ problem, topicId: 'ads', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.deepEqual(matches.map(m => m.slug), ['vahe-baghdasaryan', 'alex-becker', 'ben-heath'], problem);
  }
  assert.equal(recommendMentors({ problem: 'Any paid ads question', topicId: 'ads', product: 'saas', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'alex-becker');
  assert.equal(recommendMentors({ problem: 'Google Ads conversion tracking is broken', topicId: 'google-ads', product: 'saas', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'max-crakanthorp');
});

test('course, coaching and paid community questions route to Arnaud Labossière; app ideas keep the app mentors', () => {
  for (const problem of ['I am launching a paid community around my content. Should I bill monthly or yearly?', 'How do I sell an online course without a complicated funnel?', 'Members of my paid club cancel after two months.', 'Je veux vendre une formation en ligne, par où commencer ?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'info-business', problem);
    for (const product of ['mobile', 'saas'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.deepEqual(matches.map(m => m.slug), ['arnaud-labossiere', 'james-smith', 'antoine-bouganne'], problem);
    }
  }
  for (const product of ['mobile', 'saas'] as const) {
    assert.equal(recommendMentors({ problem: 'I have three business ideas (a newsletter, an agency, a small SaaS). How do I pick one?', topicId: 'ideas', product, team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'arnaud-labossiere');
  }
  assert.equal(recommendMentors({ problem: 'Is my mobile app idea for a habit tracker worth building?', topicId: 'ideas', product: 'mobile', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'jacob-rodri');
  assert.notEqual(detectProblemTopics('How much should I pay TikTok creators for UGC videos?')[0]?.id, 'info-business');
  assert.notEqual(detectProblemTopics('My app paywall converts badly. Should I change the price of the annual plan?')[0]?.id, 'info-business');
});

test('Affiliate and pay-per-result questions route to Benny (Glitchy) first; other paid-ads routes are unchanged', () => {
  for (const [problem, topicId, product] of [['Should I start an affiliate program for my app, and what do I pay affiliates?', 'ads', 'mobile'], ['Is paying per install through a CPA network worth it for a subscription app?', 'ads', 'mobile'], ['How much commission should affiliates get for my SaaS?', 'acquisition', 'mobile'], ['Can I pay creators as affiliates instead of a flat fee?', 'influencer-partnerships', 'mobile']] as const) {
    const matches = recommendMentors({ problem, topicId, product, team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0].slug, 'benny-glitchy', problem);
    assert.equal(new Set(matches.map(m => m.slug)).size, matches.length, problem);
  }
  for (const problem of ['Should I run paid ads for my app?', 'How many ad variations should I make per concept before I kill it?', 'What CPI should I expect from paid ads?'])
    assert.ok(!recommendMentors({ problem, topicId: 'ads', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER).some(m => m.slug === 'benny-glitchy'), problem);
  assert.notEqual(recommendMentors({ problem: 'How do I add affiliates to my paid community?', topicId: 'info-business', product: 'saas', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0]?.slug, 'benny-glitchy');
});

test('sales call, objection, offer and pricing questions route to Alex Hormozi; app paywall and install questions do not', () => {
  for (const problem of ['On my sales calls prospects say they need to think about it.', 'What do I say to price objections on a demo call?', 'My close rate dropped and my sales team blames lead quality.']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'sales', problem);
    for (const product of ['saas', 'mobile'] as const) {
      const matches = recommendMentors({ problem, topicId: topic.id, product, team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
      assert.equal(matches[0].slug, 'alex-hormozi', problem);
      assert.equal(matches.length, 3, problem);
    }
  }
  assert.equal(recommendMentors({ problem: 'I think I am undercharging. Should I raise my prices?', topicId: 'subscriptions', product: 'saas', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'alex-hormozi');
  for (const problem of ['No sales yet from my app.', 'My paywall gets views but no purchases, should I raise my prices?', 'Installs are fine but nobody upgrades after onboarding.'])
    assert.ok(!recommendMentors({ problem, topicId: 'sales', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER).some(m => m.slug === 'alex-hormozi'), problem);
  assert.ok(!recommendMentors({ problem: 'How do I handle objections on sales calls for my ads agency?', topicId: 'ads', product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER).some(m => m.slug === 'alex-hormozi'));
});

test('Meta account mechanics route to Ben Heath; offers and pages keep Alex Becker; app subscription economics keep Vahe first', () => {
  for (const problem of ['My Meta ad set is stuck in learning limited.', 'How should I structure my Facebook ads campaigns and ad sets?', 'My Meta ads stopped being profitable when I scaled the budget.', 'Should I use value rules or interests for targeting on Meta?']) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'ads', problem);
    const matches = recommendMentors({ problem, topicId: topic.id, product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0].slug, 'ben-heath', problem);
  }
  const offer = recommendMentors({ problem: 'My paid ads get clicks but the landing page and the offer do not convert.', topicId: 'ads', product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.equal(offer[0].slug, 'alex-becker');
  const trial = recommendMentors({ problem: 'My trial starts from Meta ads are cheap but nobody subscribes, should I change the budget?', topicId: 'ads', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
  assert.equal(trial[0].slug, 'vahe-baghdasaryan');
});

test('Entity ID, creative diversity, advertorial, CPM and e-commerce funnel questions route to Alex Fedotoff first; Meta account mechanics keep Ben Heath', () => {
  for (const [problem, product] of [['How do I get creative diversity on Meta after the Andromeda update?', 'mobile'], ['Meta keeps grouping my ads under one entity ID. How do I get creative diversity?', 'mobile'], ['Should my Facebook ads go to an advertorial or straight to the product page?', 'saas'], ['My CPMs on Meta doubled this month, what can I do?', 'mobile'], ['My Shopify store ads have a 2x ROAS but my contribution margin is negative.', 'saas']] as const) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'ads', problem);
    const matches = recommendMentors({ problem, topicId: 'ads', product, team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0].slug, 'alex-fedotoff', problem);
    assert.equal(new Set(matches.map(m => m.slug)).size, matches.length, problem);
  }
  for (const problem of ['Should I run paid ads for my app?', 'My Meta ads stopped being profitable when I scaled the budget.', 'How many ad variations should I make per concept before I kill it?', 'What CPI should I expect from paid ads?', 'How should I structure my Meta campaigns after the Andromeda update?'])
    assert.notEqual(recommendMentors({ problem, topicId: 'ads', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'alex-fedotoff', problem);
  assert.notEqual(recommendMentors({ problem: 'What CPM should I expect for my iPhone farm accounts?', topicId: 'account-warming', product: 'mobile', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0]?.slug, 'alex-fedotoff');
});

test('Lead magnet, headline, speed-to-lead, cost-per-lead and direct-response offer questions route to Sabri Suby first; account mechanics, creative testing, e-commerce and app questions keep their mentors', () => {
  for (const [problem, product] of [['Should my Facebook ads send people to a free guide or a book-a-call page?', 'saas'], ['How do I write an ad headline that gets the right people to click?', 'mobile'], ['My Meta ads bring leads but I take a day to call them back. Does speed to lead matter?', 'saas'], ['What cost per lead can I afford on Facebook ads for my agency?', 'saas'], ['What free report should I offer in my Facebook ads for my B2B service?', 'saas'], ['How do I build a hero mechanism into my ad copy?', 'mobile']] as const) {
    const topic = detectProblemTopics(problem)[0];
    assert.equal(topic?.id, 'ads', problem);
    const matches = recommendMentors({ problem, topicId: 'ads', product, team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0].slug, 'sabri-suby', problem);
    assert.equal(new Set(matches.map(m => m.slug)).size, matches.length, problem);
  }
  for (const problem of ['Should I run paid ads for my app?', 'My Meta ad set is stuck in learning limited.', 'How many ad variations should I make per concept before I kill it?', 'Should my Facebook ads go to an advertorial or straight to the product page?', 'My paid ads get clicks but the landing page and the offer do not convert.', 'My trial starts from Meta ads are cheap but nobody subscribes.', 'Which headline should my App Store screenshots use to get more installs?'])
    assert.notEqual(recommendMentors({ problem, topicId: 'ads', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'sabri-suby', problem);
  assert.equal(recommendMentors({ problem: 'Google Ads conversion tracking is broken', topicId: 'google-ads', product: 'saas', team: false, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0].slug, 'max-crakanthorp');
});

test('AI-made screens, design QA, trust and cancel-flow design questions route to Wyatt Feaster first; other screen critiques keep Tim Gabe first', () => {
  for (const problem of ['My Claude and Cursor screens look like AI slop. How do I design better with AI?', 'The built app doesn\'t match Figma. How should I run design QA?', 'Our checkout screen feels sketchy. How do I make the app feel trustworthy?', 'How should I design the cancellation flow in my subscription app?']) {
    const matches = recommendMentors({ problem, topicId: 'product-design', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER);
    assert.equal(matches[0]?.slug, 'wyatt-feaster', problem);
    assert.ok(matches.some(m => m.slug === 'tim-gabe'), problem);
  }
  for (const problem of ['My onboarding screen looks generic and the button is unclear.', 'Review my landing page design.'])
    assert.equal(recommendMentors({ problem, topicId: 'product-design', product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0]?.slug, 'tim-gabe', problem);
});

test('Persuasion, buying psychology, too many gurus and haters route to Tai Lopez first; sales calls keep Alex Hormozi first', () => {
  for (const [problem, topicId] of [['People like my app but do not buy. What persuasion triggers am I missing?', 'sales'], ['I follow too many gurus with opposite advice and cannot pick a marketing plan.', 'personal-brand'], ['How do I deal with haters on my founder videos?', 'personal-brand'], ['What is the psychology behind why people buy a premium product?', 'copywriting']] as const)
    assert.equal(recommendMentors({ problem, topicId, product: 'mobile', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0]?.slug, 'tai-lopez', problem);
  assert.equal(recommendMentors({ problem: 'My sales calls do not close and prospects say they will think about it.', topicId: 'sales', product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0]?.slug, 'alex-hormozi');
});

test('AI agent setup, prompting and eval questions route to Greg Isenberg first', () => {
  for (const [problem, topicId] of [['How should I prompt Claude Code so it builds features the way I want?', 'build'], ['My AI agents keep forgetting my business between sessions. How do I set up an AGENTS.md and memory?', 'ai-growth'], ['How do I write evals to check whether my prompt changes help?', 'build']] as const)
    assert.equal(recommendMentors({ problem, topicId, product: 'saas', team: true, stage: '', constraints: '', outcome: '' }, PERSONA_ROSTER)[0]?.slug, 'greg-isenberg', problem);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claimNumbers, numberFacts, scrubClaims } from '../src/lib/roast/verify';
import { patternRow, rankRow, sauceScore, towardMedianRow, hasDescriptor } from '../src/lib/roast/score';
import { chatBrief, stripSourceTags, str } from '../src/lib/roast/clean';
import { parseJsonObject } from '../src/lib/roast/llm';
import { closestPaywalls, cleanObserved, paywallComparisons, peerCountLines } from '../src/lib/roast/paywall';
import { appleSubtitle, appStoreComparisons, smallShot, type StoreFacts } from '../src/lib/roast/app-store';
import { paywallBenchmarkFacts } from '../src/lib/paywall-reference';
import { paywallsForNiche } from '../src/lib/seo/paywall-library';

test('fact guard keeps tagged, supported counts and drops invented or untagged ones', () => {
  const facts = numberFacts(['13 of the 22 top Education paywalls preselect a yearly plan.', '2026 iOS benchmark, Education: 44.2% of paywalls show 1 plan length, 33.9% show 2.']);
  const ok = scrubClaims('Most leaders default to yearly: 13 of the 22 do [F1]. 44% of Education paywalls show one plan length [F2].', facts);
  assert.equal(ok.removed.length, 0);
  assert.doesNotMatch(ok.text, /\[F/);
  const bad = scrubClaims('2% of Education paywalls show a single plan length [F2]. 17% of apps sell lifetime. Ship it.', facts);
  assert.deepEqual(bad.removed.length, 2);
  assert.equal(bad.text, 'Ship it.');
  // Prices keep their decimal point: the guard never leaves a fragment like "99?".
  const priced = scrubClaims('Who pays $9.99 for this? 17% of apps do. Keep the $39.99 yearly plan.', facts);
  assert.equal(priced.text, 'Who pays $9.99 for this? Keep the $39.99 yearly plan.');
  // Quoted proposed copy and prices read from the user's screen are not claims.
  assert.deepEqual(claimNumbers('Change the badge to “Save 67%” and keep $9.99/week.'), []);
  // A price gap computed from a tagged price fact is allowed.
  const price = numberFacts(['2026 iOS benchmark, Education: median US weekly price $6.99.']);
  assert.equal(scrubClaims('At $9.99 you are 43% above the median [F1].', price).removed.length, 0);
});

test('paywall comparisons are counted from the library, never from the model', () => {
  const peers = paywallsForNiche('education').slice(0, 24);
  const you = cleanObserved({ plans: [{ label: 'Pro', price: '$9.99/week', period: 'week', preselected: true }], trialMentioned: true, trialDays: 3, ctaText: 'Try Free', closeButtonVisible: true, featureList: true });
  const rows = paywallComparisons(you, peers);
  const yearly = peers.filter(a => a.observed.plans.some(p => p.preselected && p.period === 'year')).length;
  assert.equal(rows.find(r => r.id === 'yearly-default')!.peers, `${yearly} of ${peers.length}`);
  assert.equal(rows.find(r => r.id === 'yearly-default')!.you, 'Single plan: $9.99/week');
  assert.equal(rows.find(r => r.id === 'trial')!.you, '3-day trial');
  assert.ok(peerCountLines(peers, 'Education paywalls').every(line => line.includes(`of the ${peers.length} top Education paywalls`)));
  assert.equal(closestPaywalls(you, peers).length, 3);
  // Garbage from the model is normalized, not trusted.
  const junk = cleanObserved({ plans: [{ period: 'fortnight', preselected: 'yes' }], trialDays: 9000, socialProof: 'true' });
  assert.deepEqual([junk.plans[0].period, junk.plans[0].preselected, junk.trialDays, junk.socialProof], ['unknown', false, null, false]);
});

test('benchmark facts copy the report table for the right category', () => {
  const edu = paywallBenchmarkFacts('education');
  assert.ok(edu.some(f => f.includes('Education: 44.2% of paywalls show 1 plan length')));
  assert.ok(edu.some(f => f.includes('63.1% are 4–7-day trials')));
  assert.ok(edu.some(f => f.includes('median US weekly price $6.99')));
  assert.ok(paywallBenchmarkFacts('finance').every(f => /All categories|Overall/.test(f)));
});

test('App Store parsing and comparisons', () => {
  assert.equal(appleSubtitle('<h1>Cal AI</h1> <p class="subtitle x">Food &amp; Macro Counter</p><span class="subtitle">Other app</span>'), 'Food & Macro Counter');
  assert.equal(appleSubtitle('<h1>Solo</h1><p>no subtitle</p><span class="subtitle">Recommended app</span>'), '');
  assert.equal(smallShot('https://is1-ssl.mzstatic.com/image/thumb/a/b/1.png/392x696bb.png'), 'https://is1-ssl.mzstatic.com/image/thumb/a/b/1.png/392x0w.jpg');
  assert.ok(hasDescriptor('Cal AI - Calorie Tracker') && !hasDescriptor('Calm'));
  const app = (name: string, ratings: number, updated: string, extra: Partial<StoreFacts> = {}): StoreFacts => ({ id: name, name, subtitle: 'Sub', developer: '', icon: '', url: '', ratings, rating: 4.5, updated, screenshots: Array(8).fill('x'), hasVideo: false, page: true, ...extra });
  const now = Date.parse('2026-11-21T00:00:00Z');
  const peers = [app('A - Tracker', 1e6, '2026-11-19'), app('B', 5e5, '2026-11-10'), app('C - Coach', 2e5, '2026-10-01')];
  const rows = appStoreComparisons(app('Me', 1000, '2024-06-28', { subtitle: '' }), peers, now);
  assert.equal(rows.find(r => r.id === 'freshness')!.score, 2);
  assert.equal(rows.find(r => r.id === 'ratings')!.verdict, 'behind');
  assert.equal(rows.find(r => r.id === 'subtitle')!.peers, '3 of 3 use one');
});

test('scores, text clipping and the chat brief stay within bounds', () => {
  assert.equal(patternRow('x', 'X', true, 18, 20, { yes: 'y', no: 'n' }).score, 10);
  assert.equal(patternRow('x', 'X', false, 18, 20, { yes: 'y', no: 'n' }).score, 3);
  assert.equal(patternRow('x', 'X', false, 10, 20, { yes: 'y', no: 'n' }).score, 7);
  assert.equal(towardMedianRow('s', 'S', 5, [10, 10, 8], 'shots').score, 5);
  assert.ok(rankRow('r', 'R', 100, [1, 10, 1000], String, true).score! > 5);
  const { score, parts } = sauceScore([{ id: 'a', label: '', you: '', peers: '', verdict: 'even', score: 8 }], [{ id: 's', title: '', score: 4, roast: 'x', fix: '', sources: [] }]);
  assert.deepEqual([score, parts], [60, { evidence: 80, review: 40 }]);
  assert.equal(str('one two three four five six', 14), 'one two three…');
  assert.equal(stripSourceTags('Feature labels lose [s1]. Fix it [s2, s3].'), 'Feature labels lose. Fix it.');
  const brief = chatBrief({ tool: 'Paywall Roast', subject: 'X', score: 55, leak: 'a'.repeat(500), fix: 'b'.repeat(500), question: 'What first?' });
  assert.ok(brief.length <= 600 && brief.endsWith('What first?'));
});

test('free tool roasts have their own daily count and share the free dollar cap', async () => {
  const { reserveToolRoast, reserveFreeRoast, TOOL_ROASTS_PER_DAY, FREE_DAILY_CAP } = await import('../src/lib/free-roast');
  const saved = new Map<string, { value: unknown; etag: string }>();
  const store = { read: async (p: string) => saved.get(p) ?? null, write: async (p: string, value: never, etag?: string) => { if (saved.get(p)?.etag !== etag) return false; saved.set(p, { value, etag: String(Math.random()) }); return true; } };
  const human = { verify: async () => ({ isHuman: true, isBot: false, isVerifiedBot: false, bypassed: false }) } as never;
  const env = process.env as Record<string, string | undefined>;
  const before = { NODE_ENV: env.NODE_ENV, VERCEL: env.VERCEL, SECRET: env.SAUCE_RETRIEVAL_SECRET, KEY: env.SAUCE_FREE_ROAST_API_KEY };
  Object.assign(env, { NODE_ENV: 'test', VERCEL: '1', SAUCE_RETRIEVAL_SECRET: 'test-secret', SAUCE_FREE_ROAST_API_KEY: 'k' });
  try {
    const req = () => new Request('https://gimmethesauce.com/api/roast/paywall', { method: 'POST', headers: { 'x-vercel-forwarded-for': '203.0.113.9' } });
    const now = Date.parse('2026-11-21T12:00:00Z');
    for (let i = 0; i < TOOL_ROASTS_PER_DAY; i++) assert.equal(await reserveToolRoast(req(), 1_000_000, store as never, now, human), 'ok');
    assert.equal(await reserveToolRoast(req(), 1_000_000, store as never, now, human), 'used');
    // The chat's own free reply is still available to the same visitor.
    assert.equal(await reserveFreeRoast(req(), 1000, store as never, now, human), 'ok');
    assert.equal(await reserveToolRoast(req(), FREE_DAILY_CAP, store as never, now, human), 'unavailable');
  } finally {
    for (const [k, v] of Object.entries({ NODE_ENV: before.NODE_ENV, VERCEL: before.VERCEL, SAUCE_RETRIEVAL_SECRET: before.SECRET, SAUCE_FREE_ROAST_API_KEY: before.KEY })) {
      if (v === undefined) delete env[k]; else env[k] = v;
    }
  }
});

test('model JSON with unescaped quotes in captions is repaired', () => {
  const raw = 'Here you go:\n{"slots":[{"slot":1,"headline":"GET STRONGER, WITH A PLAN.","reason":"LADDER says "GET STRONGER" and you say nothing"}],"verdict":"ok"}';
  const parsed = parseJsonObject(raw) as { slots: { reason: string }[]; verdict: string };
  assert.equal(parsed.slots[0].reason, 'LADDER says "GET STRONGER" and you say nothing');
  assert.equal(parsed.verdict, 'ok');
});

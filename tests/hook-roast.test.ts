import test from 'node:test';
import assert from 'node:assert/strict';
import { brandTokens, hookFeatures, normalizeHookType, quantile } from '../src/lib/roast/hook-features';
import { closestHooks, HOOK_BASE, HOOK_CATEGORIES, hookComparisons, hookFactLines, hooksFor, lengthRow, recentHooks, typeRow } from '../src/lib/roast/hook-data';
import { numberFacts, scrubClaims } from '../src/lib/roast/verify';

test('hook reference base: dated, sourced and inside its window', () => {
  const ids = new Set<string>();
  const cats = new Set(HOOK_CATEGORIES.map(c => c.id));
  for (const h of HOOK_BASE.hooks) {
    assert.ok(!ids.has(h.id), `duplicate ${h.id}`); ids.add(h.id);
    assert.ok(cats.has(h.category), h.id);
    assert.ok(h.hook.trim().length >= 2, h.id);
    assert.ok(Number.isSafeInteger(h.views) && h.views >= 300_000, `${h.id} views`);
    assert.ok(h.postedAt >= HOOK_BASE.window.from && h.postedAt <= HOOK_BASE.window.to, `${h.id} date`);
    assert.match(h.page, /^https:\/\/darkugc\.com\/video\/(tt|ig)-[\w-]+$/);
    assert.match(h.post, /^https:\/\/www\.(tiktok|instagram)\.com\//);
  }
  for (const c of HOOK_CATEGORIES) assert.ok(hooksFor(c.id).length >= 10, `${c.id} has too few hooks`);
  for (const c of HOOK_BASE.claims) assert.match(c.url, /^https:\/\/x\.com\/\w+\/status\/\d+$/);
  for (const n of HOOK_BASE.newsletter) assert.match(n.url, /^https:\/\/www\.socialgrowthengineers\.com\//);
  assert.equal(HOOK_BASE.sources.x.evidence, 'practitioner-claim');
});

test('hook features are computed the same way for any hook', () => {
  const f = hookFeatures('POV: you wake up drenched in sweat but it’s winter 😭', 'Flo');
  assert.deepEqual({ ...f }, { words: 10, question: false, you: true, firstPerson: false, number: false, caps: true, emoji: true, namesApp: false });
  assert.equal(hookFeatures('pov: you become a Gauth-aholic', 'Gauth').namesApp, true);
  assert.equal(hookFeatures('Introducing FitPlan, the AI app', 'FitPlan').namesApp, true);
  assert.equal(hookFeatures('I asked him to unfollow a girl').firstPerson, true);
  assert.deepEqual(brandTokens('Share & Save Recipes ReciBites App'), ['share & save recipes recibites app']);
  assert.equal(normalizeHookType('Relatable pov'), 'pov');
  assert.equal(normalizeHookType('Fomo / curiosity gap'), 'curiosity');
  assert.equal(normalizeHookType('Before-after'), 'demo');
  assert.equal(quantile([1, 2, 3, 4], 0.25), 1.75);
});

test('comparisons are counts of the stored hooks', () => {
  const peers = hooksFor('health-fitness');
  const you = { type: 'pov' as const, features: hookFeatures('POV: my alarm will not stop until I do squats') };
  const rows = hookComparisons(you, peers);
  const type = rows.find(r => r.id === 'type')!;
  assert.equal(type.peers, `${peers.filter(h => h.type === 'pov').length} of ${peers.length}`);
  assert.equal(rows.find(r => r.id === 'names-app')!.peers, `${peers.filter(h => h.features.namesApp).length} of ${peers.length}`);
  assert.equal(typeRow('claim', peers).score, peers.some(h => h.type === 'claim') ? typeRow('claim', peers).score : 4);
  assert.equal(lengthRow(500, peers).verdict, 'differs');
  const lines = hookFactLines(peers, 'Health & fitness', []);
  assert.ok(lines[0].includes(`${peers.length} most-viewed`));
  const closest = closestHooks('WHAT is my boyfriend’s alarm', 'pov', peers, 4);
  assert.equal(closest.length, 4);
  assert.equal(new Set(closest.map(h => h.hook.toLowerCase())).size, 4);
  assert.ok(recentHooks(30, 1_000_000).every(h => h.views >= 1_000_000));
});

test('the size guard keeps view counts that match a fact and drops invented ones', () => {
  const facts = numberFacts(['Closest viral hook: "WHAT is my Husband\'s alarm" (Alarmy, Instagram) has 34M views', 'Median length of the top Health hooks: 12 words']);
  const ok = scrubClaims('The alarm hook pulled 34M views [F1]. Yours is 30 words where winners use 12 words [F2].', facts, { sizes: true });
  assert.equal(ok.removed.length, 1, 'a word count of the user’s own hook is not a fact');
  const bad = scrubClaims('This format gets 9M views. Keep it short.', facts, { sizes: true });
  assert.deepEqual(bad.removed, ['This format gets 9M views.']);
  assert.equal(scrubClaims('This format gets 9M views.', facts).removed.length, 0, 'other roasts keep their old behaviour');
  assert.equal(scrubClaims('“Day 8 of 100” beats it [F1].', facts, { sizes: true }).removed.length, 0, 'numbers inside quoted copy are not claims');
});

test('spelled-out counts are claims too (hook guard)', () => {
  const facts = numberFacts(['15 of the 36 top Education hooks are Question hooks']);
  assert.equal(scrubClaims('Fifteen of 36 top hooks ask a question [F1].', facts, { sizes: true }).removed.length, 0);
  assert.equal(scrubClaims('Twenty-one of 36 top hooks ask a question [F1].', facts, { sizes: true }).removed.length, 1);
  assert.equal(scrubClaims('Fifteen of 36 top hooks ask a question.', facts, { sizes: true }).removed.length, 1);
});

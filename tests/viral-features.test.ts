import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { ALL_FEATURE_IDEAS, HOOK_FLIP, ideaPhoto, FEATURE_ANGLES, FEATURE_CONCEPTS, FEATURE_LINES, FEATURE_NICHES, FEATURE_TEST_STEPS, FEATURE_TESTS, findViralFeatures, conceptPrompt, ideaPrompt } from '../src/lib/seo/viral-features';
import { NAV_GROUPS } from '../src/lib/site-nav';

test('the viral features library is sorted by angle, each idea complete and unique', () => {
  assert.ok(FEATURE_ANGLES.length >= 20, 'roast must be one angle among many');
  assert.equal(new Set(FEATURE_ANGLES.map(a => a.id)).size, FEATURE_ANGLES.length);
  assert.equal(new Set(ALL_FEATURE_IDEAS.map(i => i.slug)).size, ALL_FEATURE_IDEAS.length);
  assert.ok(ALL_FEATURE_IDEAS.length >= 150);
  for (const a of FEATURE_ANGLES) {
    assert.ok(a.ideas.length >= 6, a.id);
    assert.ok(a.why.length >= 2 && a.promise.length > 20 && a.formula.length > 30, a.id);
    // An angle is a feeling, not a niche: its ideas must span several niches.
    assert.ok(new Set(a.ideas.map(i => i.niche)).size >= 5, `${a.id} covers too few niches`);
  }
  const nicheIds = new Set<string>(FEATURE_NICHES.map(n => n.id));
  for (const i of ALL_FEATURE_IDEAS) {
    assert.ok(nicheIds.has(i.niche), i.slug);
    assert.ok(i.moment.length > 25 && i.hook.length > 10 && i.name.length > 3, i.slug);
    assert.equal(i.risk === 'orange', Boolean(i.care), `${i.slug}: an orange idea carries its rule, a green one none`);
  }
  for (const n of FEATURE_NICHES) assert.ok(ALL_FEATURE_IDEAS.some(i => i.niche === n.id), `no idea for ${n.id}`);
  assert.equal(FEATURE_TESTS.length, 4);
  assert.ok(FEATURE_LINES.length >= 5 && FEATURE_TEST_STEPS.length >= 4);
});

test('the library never claims measured results or recommends unlicensed famous voices', () => {
  const text = JSON.stringify(FEATURE_ANGLES);
  assert.doesNotMatch(text, /\b\d+(\.\d+)?[KM]? views\b/i, 'ideas are not measured results');
  assert.doesNotMatch(text, /morgan freeman|clone (a|the) (celebrity|famous)/i);
  assert.ok(FEATURE_LINES.some(l => /licen[cs]e/i.test(l.title + l.text)));
});

test('the page is linked from the nav, the sitemap dates and the agent index, with live counts', () => {
  assert.ok(NAV_GROUPS.find(g => g.id === 'learn')!.links.some(l => l.href === '/viral-features'));
  assert.match(readFileSync('src/lib/seo/sitemap-dates.ts', 'utf8'), /'\/viral-features': '\d{4}-\d{2}-\d{2}'/);
  const index = readFileSync('src/lib/seo/agent-index.ts', 'utf8');
  // The counts are computed from the data, so they never go stale.
  assert.ok(index.includes('sorted by ${FEATURE_ANGLES.length} angles') && index.includes('across ${FEATURE_NICHES.length} niches') && index.includes('${FEATURE_CONCEPTS.length} viral features'));
});

test('find_viral_features filters by angle, niche and query, and links every idea to the page', () => {
  const all = findViralFeatures();
  assert.equal(all.angles.length, FEATURE_ANGLES.length);
  assert.equal(all.matches, ALL_FEATURE_IDEAS.length);
  const faith = findViralFeatures(undefined, 'faith', undefined, 40);
  assert.ok(faith.ideas.length >= 5 && faith.ideas.every(i => i.niche === 'faith'));
  assert.ok(new Set(faith.ideas.map(i => i.angle)).size >= 4, 'a niche gets ideas from several angles');
  const roast = findViralFeatures('roast', 'budget');
  assert.ok(roast.ideas.length >= 1 && roast.ideas.every(i => i.angle === 'roast' && i.niche === 'budget'));
  assert.ok(findViralFeatures(undefined, undefined, 'alarm').ideas.length >= 3);
  for (const i of all.ideas) assert.match(i.url, /^https:\/\/gimmethesauce\.com\/viral-features#[a-z0-9-]+$/);
});

test('the cross-niche viral features each work in six or more niches, with their own photo and a care rule for famous voices', () => {
  assert.ok(FEATURE_CONCEPTS.length >= 12);
  const ids = new Set<string>([...FEATURE_ANGLES.map(a => a.id), ...ALL_FEATURE_IDEAS.map(i => i.slug)]);
  const nicheIds = new Set<string>(FEATURE_NICHES.map(n => n.id));
  for (const c of FEATURE_CONCEPTS) {
    assert.ok(!ids.has(c.id), `${c.id} collides with an angle or idea anchor`);
    ids.add(c.id);
    assert.ok(new Set(c.examples.map(e => e.niche)).size >= 6, `${c.id} must work across niches`);
    for (const e of c.examples) assert.ok(nicheIds.has(e.niche) && e.moment.length > 20 && e.hook.length > 10, `${c.id}: ${e.name}`);
    assert.ok(existsSync('public' + c.photo), `${c.id} photo missing`);
    assert.ok(c.screen.label && c.screen.line && c.pitch.length > 30 && c.why.length > 60, c.id);
  }
  // A famous name in a feature is allowed only with the licence-or-labelled-parody rule.
  for (const c of FEATURE_CONCEPTS) if (/freeman|willis|jackson|attenborough|ramsay/i.test(JSON.stringify(c.examples))) assert.match(c.care ?? '', /licen[cs]e/i, c.id);
  const voice = findViralFeatures(undefined, 'alarm').concepts.find(c => c.id === 'famous-voice');
  assert.ok(voice && voice.examples.every(e => e.niche === 'alarm') && voice.url.endsWith('#famous-voice'));
});

test('every angle has its look on the cards', () => {
  const face = readFileSync('src/app/(guides)/viral-features/FeatureFace.tsx', 'utf8');
  for (const a of FEATURE_ANGLES) assert.match(face, new RegExp(`^  '?${a.id}'?: \\{ mark:`, 'm'), a.id);
});

test('every idea card has its own photo', () => {
  const missing = ALL_FEATURE_IDEAS.filter(i => !existsSync(`public${ideaPhoto(i.slug)}`)).map(i => i.slug);
  assert.deepEqual(missing, []);
});

test('every idea and concept example has a build prompt with its moment, hook and care rule, and the tool returns it', () => {
  for (const i of ALL_FEATURE_IDEAS) {
    const p = ideaPrompt(i);
    assert.ok(p.includes(i.moment) && p.includes(i.hook) && p.includes(i.name), i.slug);
    if (i.care) assert.ok(p.includes(i.care), i.slug);
    assert.ok(p.includes('[describe your app'), i.slug);
  }
  for (const c of FEATURE_CONCEPTS) for (const e of c.examples) {
    const p = conceptPrompt(c, e);
    assert.ok(p.includes(e.moment) && p.includes(e.hook), `${c.id} ${e.name}`);
    if (c.care) assert.ok(p.includes(c.care), c.id);
  }
  const r = findViralFeatures(undefined, 'ai-companion');
  assert.ok(r.ideas.every(i => i.buildPrompt.includes(i.hook)));
  assert.ok(r.concepts.flatMap(c => c.examples).every(e => 'buildPrompt' in e));
  assert.ok(findViralFeatures().concepts.flatMap(c => c.examples).every(e => !('buildPrompt' in e)), 'no prompts without a filter');
});

test('the cross-niche hook keeps the exact “You’re not X. You’re just Y.” shape in every niche, and the tool returns it', () => {
  assert.equal(HOOK_FLIP.rows[0].niche, 'diet');
  assert.equal(HOOK_FLIP.rows[0].hook, 'You’re not ugly. You’re just fat.');
  assert.equal(HOOK_FLIP.original.hook, HOOK_FLIP.rows[0].hook);
  assert.ok(HOOK_FLIP.rows.length >= 25);
  const nicheIds = new Set<string>(FEATURE_NICHES.map(n => n.id));
  assert.equal(new Set(HOOK_FLIP.rows.map(r => r.niche)).size, HOOK_FLIP.rows.length, 'one line per niche');
  for (const r of HOOK_FLIP.rows) {
    assert.ok(nicheIds.has(r.niche), r.niche);
    assert.match(r.hook, /^You’re not [^.]+\. You’re just .+\.$/, r.hook);
    assert.ok(r.then.length > 20, r.niche);
    assert.ok(existsSync('public' + r.photo), `${r.niche} photo missing`);
  }
  for (const id of ['faith', 'alarm', 'quit', 'budget']) assert.ok(HOOK_FLIP.rows.some(r => r.niche === id), id);
  const faith = findViralFeatures(undefined, 'faith').hookFlip;
  assert.ok(faith.rows.length === 1 && faith.rows[0].niche === 'faith' && faith.url.endsWith('#youre-not-youre-just'));
  assert.equal(findViralFeatures().hookFlip.rows.length, HOOK_FLIP.rows.length);
});

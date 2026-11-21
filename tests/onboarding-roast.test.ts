import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { checkFlowCounts, cleanOnboarding, elementRow, flowFactNumbers, measureOnboarding, ONBOARDING_REF, onboardingApps, onboardingCategory, onboardingComparisons, onboardingFactLines, onboardingPeers } from '../src/lib/roast/onboarding-data';
import { onboardingBenchmarks } from '../src/lib/roast/onboarding-tool';
import { numberFacts, scrubClaims } from '../src/lib/roast/verify';
import { checkBareCounts, checkSpelledCounts } from '../src/lib/roast/strict';
import { sauceScore } from '../src/lib/roast/score';

const ROWS: Record<string, string> = { quiz: 'Quiz', planScreen: '"Building your plan" screen', featureCarousel: 'Feature carousel', socialProof: 'Social proof screen', testimonials: 'User testimonials', signUp: 'Sign-up during onboarding',
  notificationWarmUp: 'Notification warm-up', trackingWarmUp: 'Tracking (ATT) warm-up', ratingWarmUp: 'Rating prompt warm-up', hdyhau: '"How did you hear about us?"', healthData: 'Health-data request', trialTimeline: 'Trial timeline', twoPlusPaywalls: '2+ paywalls',
  welcomeAfterPurchase: 'Welcome screen after purchase', quizQuestionsMedian: 'Quiz questions, median', stepsMedian: 'Steps, median' };

test('reference set matches Table J of the Adapty report in the knowledge base, cell by cell', () => {
  const md = readFileSync('content/founders/adapty-onboarding/persona.md', 'utf8');
  const table = md.slice(md.indexOf('### J. What top apps put in the onboarding'), md.indexOf('### K.'));
  for (const [key, label] of Object.entries(ROWS)) {
    const line = table.split('\n').find(l => l.startsWith(`| ${label} |`));
    assert.ok(line, `Table J row ${label}`);
    const cells = line!.split('|').slice(2, 10).map(c => Number(c.trim()));
    ONBOARDING_REF.categories.forEach((c, i) => assert.equal((c as Record<string, unknown>)[key], cells[i], `${c.id} ${key}`));
  }
  assert.match(table, /end of the onboarding 14, mid-flow 3, first 3 screens 1, not in the recording 2/);
  const p = ONBOARDING_REF.paywallPosition;
  assert.equal(p.end + p.midFlow + p.firstThreeScreens + p.notInRecording, p.checked);
  // Table I personalization and Table E screen medians.
  for (const [label, value] of [['Health & Fitness', 88], ['Utilities', 10], ['All 7 categories', 52]] as const) assert.match(md, new RegExp(`\\| ${label.replace(/[&]/g, '\\$&')} \\| ${value} \\|`));
  assert.equal(onboardingCategory('health-fitness')!.personalizes, 88);
  assert.match(md, /\| Health & Fitness \| 12 \(6–27; 32\) \|/);
  assert.deepEqual(onboardingCategory('health-fitness')!.adaptyScreens, { median: 12, p25p75: '6–27', p90: 32 });
});

test('named apps and the captured filmstrip carry provenance', () => {
  assert.equal(ONBOARDING_REF.apps.length, 56);
  for (const a of ONBOARDING_REF.apps) {
    assert.match(a.url, /^https:\/\/screensdesign\.com\/showcase\/[a-z0-9-]+$/);
    assert.ok(Number.isInteger(a.onboardingSteps) && a.onboardingSteps >= 1, a.app);
    assert.ok(onboardingCategory(a.category), a.app);
  }
  assert.equal(onboardingApps('health-fitness')[0].app, 'Strava: Run, Bike, Walk');
  const f = ONBOARDING_REF.filmstrip;
  assert.equal(f.flow.length, f.screensToFirstLesson);
  assert.equal(f.signUpBeforeFirstLesson, false);
  for (const frame of f.frames) {
    const file = `public${frame.image}`;
    assert.ok(existsSync(file), file);
    assert.equal(createHash('sha256').update(readFileSync(file)).digest('hex'), frame.sha256, file);
  }
  assert.equal(onboardingPeers().length, f.frames.length);
  assert.equal(ONBOARDING_REF.d1.benchmark, null);
});

const read = (screens: [string, string?, boolean?][], extra: Record<string, unknown> = {}) => cleanOnboarding({ screens: screens.map(([kind, asks, value], i) => ({ n: i + 1, kind, asks: asks ?? 'none', value: !!value, summary: `s${i + 1}` })), ...extra }, screens.length);

test('parsing keeps the upload order and never invents screens or value', () => {
  const o = cleanOnboarding({ screens: [{ n: 2, kind: 'question', summary: 'Goal?' }, { n: 1, kind: 'banana', value: true }, { n: 3, kind: 'feature-carousel', value: true }], dayTwo: 'streak', dayTwoText: 'Keep your streak', signUpSkippable: 'yes' }, 4);
  assert.equal(o.screens.length, 4);
  assert.deepEqual(o.screens.map(s => s.kind), ['other', 'question', 'feature-carousel', 'other']);
  // "value" counts only on screens that can deliver it: a carousel or an unknown screen never does.
  assert.deepEqual(o.screens.map(s => s.value), [false, false, false, false]);
  assert.equal(o.featureCarousel, true);
  assert.equal(o.signUpSkippable, null);
  assert.equal(o.dayTwo, 'streak');
  assert.equal(cleanOnboarding({ dayTwo: 'tomorrow!!' }, 1).dayTwo, 'none');
});

test('measured rows: value, asks, account wall and paywall position are counted by code', () => {
  const o = read([['welcome'], ['question'], ['question'], ['permission-prompt', 'notifications'], ['sign-up', 'account'], ['paywall'], ['core-action', 'none', true]]);
  const m = measureOnboarding(o);
  assert.equal(m.firstValue, 7);
  assert.equal(m.questions, 2);
  assert.equal(m.signUpBeforeValue, true);
  assert.equal(m.asksBeforeValue, 1);
  assert.equal(m.rawPrompt, true);
  assert.equal(m.spot, 'end');
  assert.equal(m.beforePaywall, 5);
  // A paywall followed by more onboarding is mid-flow, or in the first three screens.
  assert.equal(measureOnboarding(read([['welcome'], ['paywall'], ['question'], ['plan-ready', 'none', true]])).spot, 'first-three');
  assert.equal(measureOnboarding(read([['welcome'], ['question'], ['question'], ['paywall'], ['social-proof']])).spot, 'mid');
  assert.equal(measureOnboarding(read([['welcome'], ['core-action', 'none', true], ['sign-up', 'account']])).signUpBeforeValue, false);
  assert.equal(measureOnboarding(read([['welcome']])).spot, 'none');
});

test('comparison rows score only what the top apps clearly do', () => {
  assert.deepEqual(elementRow('x', 'X', false, 86, 50, { yes: 'y', no: 'n' }), { id: 'x', label: 'X', you: 'n', peers: '86% of the top 50', verdict: 'differs', score: 3 });
  assert.equal(elementRow('x', 'X', true, 86, 50, { yes: 'y', no: 'n' }).score, 10);
  assert.equal(elementRow('x', 'X', false, 49, 50, { yes: 'y', no: 'n' }).score, 7);
  // Something the top apps mostly skip is never penalized: shown for context only.
  assert.equal(elementRow('x', 'X', true, 6, 50, { yes: 'y', no: 'n' }).verdict, 'info');
  assert.equal(elementRow('x', 'X', false, 6, 50, { yes: 'y', no: 'n' }).score, 10);

  const hf = onboardingCategory('health-fitness')!;
  const o = read([['welcome'], ['question'], ['permission-prompt', 'notifications'], ['paywall'], ['question']]);
  const rows = onboardingComparisons(o, measureOnboarding(o), hf);
  const by = Object.fromEntries(rows.map(r => [r.id, r]));
  assert.equal(by.quiz.verdict, 'match');
  assert.equal(by.playback.verdict, 'differs');
  assert.equal(by.notifications.you, 'System prompt, no warm-up');
  assert.equal(by.notifications.verdict, 'differs');
  assert.equal(by['paywall-end'].you, 'Mid-flow (screen 4)');
  assert.equal(by['paywall-end'].peers, '14 of 20 top apps');
  assert.equal(by['paywall-end'].score, 3);
  for (const id of ['length', 'questions', 'first-value', 'signup', 'asks', 'day-two']) assert.equal(by[id].verdict, 'info', id);
  assert.match(by.length.peers, /^median 19 steps · Strava 18, MyFitnessPal 19, Flo Cycle & Period Tracker 55$/);
  assert.equal(by['first-value'].peers, 'No benchmark · Duolingo web: screen 13');
  // No questions: no playback row, and nothing to play back is not a fault.
  const plain = read([['welcome'], ['core-action', 'none', true]]);
  assert.equal(onboardingComparisons(plain, measureOnboarding(plain), onboardingCategory('utilities')!).some(r => r.id === 'playback'), false);
  assert.ok(sauceScore(rows, []).score <= 100);
});

test('fact guard: only shares and counts from the reference set survive', () => {
  const facts = numberFacts(onboardingFactLines(onboardingCategory('health-fitness')!));
  const ok = scrubClaims('86% of the top 50 Health & Fitness apps ask quiz questions [F1]. 14 of 20 top apps put the paywall last [F10].', facts);
  assert.equal(ok.removed.length, 0);
  assert.doesNotMatch(ok.text, /\[F/);
  // An invented share, a retention rate and a count no fact states are dropped.
  const bad = scrubClaims('91% of top apps ask for your name [F1]. 40% of users return on day 2. 18 of 20 top apps do it [F10]. Cut screen 3.', facts);
  assert.equal(bad.removed.length, 3);
  assert.equal(bad.text, 'Cut screen 3.');
  assert.equal(checkBareCounts('7 apps use a streak.', facts), '');
  assert.equal(checkSpelledCounts('Fourteen of twenty top apps put it last.', facts), 'Fourteen of twenty top apps put it last.');
  assert.equal(checkSpelledCounts('Nineteen of twenty top apps put it last.', facts), '');
  // Every fact line is self-contained and dated by its source.
  assert.ok(facts.some(f => /Duolingo's web onboarding \(captured 2026-11-21\) reaches its first lesson on screen 13/.test(f.text)));
  assert.ok(!facts.some(f => /day-1|D1|retention rate/i.test(f.text)));
});

test('MCP view returns the same reference set as the website', () => {
  const list = onboardingBenchmarks() as { categories: { id: string }[] };
  assert.equal(list.categories.length, 8);
  const hf = onboardingBenchmarks('health-fitness') as { elements: { quizPct: number; signUpPct: number }; namedApps: unknown[]; example: { screensToFirstLesson: number }; rules: string };
  assert.equal(hf.elements.quizPct, 86);
  assert.equal(hf.elements.signUpPct, 84);
  assert.equal(hf.namedApps.length, 8);
  assert.equal(hf.example.screensToFirstLesson, 13);
  assert.match(hf.rules, /No day-1 retention benchmark/);
});

test('counts about the user’s own flow must match what code counted', () => {
  // Duolingo-like read: 8 screens, 5 questions, first value on screen 8, no paywall.
  const o = read([['promise'], ['question'], ['question'], ['question'], ['question'], ['permission-prompt', 'notifications'], ['question'], ['core-action', 'none', true]]);
  const m = measureOnboarding(o);
  const sizes = flowFactNumbers(onboardingCategory('education')!);
  assert.equal(checkFlowCounts('Six questions, and only the goal changes anything.', m, sizes), '');
  assert.equal(checkFlowCounts('Five questions before a single word.', m, sizes), 'Five questions before a single word.');
  // The category median (5 questions in Education) may be quoted only about the top apps.
  const seven = measureOnboarding(read([['question'], ['question'], ['question'], ['question'], ['question'], ['question'], ['question'], ['core-action', 'none', true]]));
  assert.equal(checkFlowCounts('Five questions, and none changes anything.', seven, sizes), '');
  assert.equal(checkFlowCounts('Top Education apps ask a median of five questions.', seven, sizes), 'Top Education apps ask a median of five questions.');
  assert.equal(checkFlowCounts('Seven screens before the first lesson. Move it to screen 3.', m, sizes), 'Seven screens before the first lesson. Move it to screen 3.');
  assert.equal(checkFlowCounts('Cut screen 11. Keep the goal.', m, sizes), 'Keep the goal.');
  // Sizes a fact states may be quoted; proposed copy in quotes is not checked.
  assert.equal(checkFlowCounts('Duolingo waits 13 screens. Top Education apps run 13 steps.', m, sizes), 'Duolingo waits 13 screens. Top Education apps run 13 steps.');
  assert.equal(checkFlowCounts('Say “2 questions, 1 minute” on screen 1.', m, sizes), 'Say “2 questions, 1 minute” on screen 1.');
});

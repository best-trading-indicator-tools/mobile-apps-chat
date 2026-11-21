// Onboarding Roast (D1): the reference set and every measured row, built by code. Pure, so tests pin it.
// Evidence: content/research/onboarding-reference-2026-11.json (Adapty State of Onboarding 2026 tables
// I, J, E, F; ScreensDesign showcase step counts; one Duolingo web onboarding captured by Sauce).
// What top apps show is a design pattern, not proof it lifts retention: rows without a benchmark are info.
import data from '../../../content/research/onboarding-reference-2026-11.json';
import { arr, bool, num, obj, str } from './clean';
import { infoRow } from './score';
import type { RoastComparison, RoastPeer } from './types';

export type OnboardingCategory = (typeof data.categories)[number];
export type OnboardingApp = (typeof data.apps)[number];
export const ONBOARDING_REF = data;
export const ONBOARDING_CATEGORIES = data.categories.map(c => ({ id: c.id, label: c.id === 'all' ? 'Other / not sure' : c.label }));
export const ONBOARDING_CATEGORY_IDS = data.categories.map(c => c.id) as [string, ...string[]];
export const onboardingCategory = (id: string) => data.categories.find(c => c.id === id) ?? null;
/** The named top apps of a category (ScreensDesign showcase), highest estimated revenue first. */
export const onboardingApps = (id: string) => data.apps.filter(a => id === 'all' || a.category === id).sort((a, b) => b.revenueEstimate - a.revenueEstimate);

export const ONBOARDING_MAX_SCREENS = 24;
export const SCREEN_KINDS = ['welcome', 'promise', 'feature-carousel', 'question', 'plan-ready', 'playback', 'social-proof', 'permission-warmup', 'permission-prompt', 'sign-up', 'paywall', 'core-action', 'result', 'tutorial', 'rating-prompt', 'other'] as const;
export const ASKS = ['none', 'notifications', 'tracking', 'health', 'location', 'camera', 'photos', 'microphone', 'contacts', 'account', 'rating'] as const;
export const DAY_TWO = ['none', 'streak', 'daily-goal', 'reminder', 'schedule', 'progress', 'content', 'other'] as const;
export type Screen = { n: number; kind: (typeof SCREEN_KINDS)[number]; summary: string; asks: (typeof ASKS)[number]; value: boolean };
export type ObservedOnboarding = {
  screens: Screen[];
  goalQuestion: boolean; nameQuestion: boolean; hdyhau: boolean; socialProof: boolean; featureCarousel: boolean;
  notificationWarmUp: boolean; trialTimeline: boolean; signUpSkippable: boolean | null;
  dayTwo: (typeof DAY_TWO)[number]; dayTwoText: string | null;
};

const pick = <T extends readonly string[]>(list: T, v: unknown, fallback: T[number]): T[number] => (list as readonly string[]).includes(str(v, 30)) ? str(v, 30) as T[number] : fallback;
/** The model's read, normalized. Screens keep the upload order; anything unreadable becomes "other", never invented. */
export function cleanOnboarding(raw: unknown, uploaded: number): ObservedOnboarding {
  const o = obj(raw);
  const rows = arr(o.screens).map(obj);
  const screens: Screen[] = Array.from({ length: uploaded }, (_, i) => {
    const r = rows.find(x => num(x.n) === i + 1) ?? rows[i] ?? {};
    const kind = pick(SCREEN_KINDS, r.kind, 'other');
    const asks = pick(ASKS, r.asks, kind === 'sign-up' ? 'account' : 'none');
    return { n: i + 1, kind, summary: str(r.summary, 110), asks, value: bool(r.value) && ['core-action', 'result', 'plan-ready', 'tutorial'].includes(kind) };
  });
  const skip = o.signUpSkippable;
  return {
    screens, goalQuestion: bool(o.goalQuestion), nameQuestion: bool(o.nameQuestion), hdyhau: bool(o.asksHowTheyHeard ?? o.hdyhau), socialProof: bool(o.socialProof) || screens.some(s => s.kind === 'social-proof'),
    featureCarousel: bool(o.featureCarousel) || screens.some(s => s.kind === 'feature-carousel'),
    notificationWarmUp: bool(o.notificationWarmUp) || screens.some(s => s.kind === 'permission-warmup' && s.asks === 'notifications'),
    trialTimeline: bool(o.trialTimeline), signUpSkippable: typeof skip === 'boolean' ? skip : null,
    dayTwo: pick(DAY_TWO, o.dayTwo, 'none'), dayTwoText: str(o.dayTwoText, 90) || null,
  };
}

export type PaywallSpot = 'none' | 'first-three' | 'mid' | 'end';
const ONBOARDING_KINDS = new Set(['promise', 'feature-carousel', 'question', 'plan-ready', 'playback', 'social-proof', 'permission-warmup', 'permission-prompt', 'sign-up']);
/** Counted from the screens: nothing here comes from the model's opinion. */
export function measureOnboarding(o: ObservedOnboarding) {
  const s = o.screens, n = s.length;
  const firstValue = s.find(x => x.value)?.n ?? null;
  const before = (x: Screen) => firstValue === null || x.n < firstValue;
  const signUp = s.find(x => x.kind === 'sign-up' || x.asks === 'account')?.n ?? null;
  const asks = s.filter(x => x.kind === 'permission-prompt' || (x.asks !== 'none' && x.asks !== 'account' && x.asks !== 'rating'));
  const paywall = s.find(x => x.kind === 'paywall')?.n ?? null;
  const after = paywall === null ? [] : s.filter(x => x.n > paywall);
  const spot: PaywallSpot = paywall === null ? 'none' : after.some(x => ONBOARDING_KINDS.has(x.kind)) ? (paywall <= 3 ? 'first-three' : 'mid') : 'end';
  const questions = s.filter(x => x.kind === 'question').length;
  return {
    screens: n, firstValue, questions, paywall, spot,
    beforePaywall: paywall === null ? n : paywall - 1,
    signUp, signUpBeforeValue: signUp !== null && (firstValue === null || signUp < firstValue),
    asksBeforeValue: asks.filter(before).length, asksTotal: asks.length,
    rawPrompt: s.some(x => x.kind === 'permission-prompt' && x.asks === 'notifications') && !o.notificationWarmUp,
    playback: s.some(x => x.kind === 'plan-ready' || x.kind === 'playback'),
  };
}
export type OnboardingMeasures = ReturnType<typeof measureOnboarding>;

/**
 * A screen element against the share of the category's top 50 apps that show it. Lacking what a strong
 * majority (≥ 65%) shows scores 3, matching it 10; a split set scores 7 either way. Having something the
 * top apps mostly skip is shown for context, never penalized: rarity is not evidence it hurts.
 */
export function elementRow(id: string, label: string, you: boolean, share: number, top: number, wording: { yes: string; no: string }): RoastComparison {
  const peers = `${share}% of the top ${top}`;
  if (share >= 65) return { id, label, you: you ? wording.yes : wording.no, peers, verdict: you ? 'match' : 'differs', score: you ? 10 : 3 };
  if (share > 35) return { id, label, you: you ? wording.yes : wording.no, peers, verdict: 'split', score: 7 };
  return you ? infoRow(id, label, wording.yes, peers) : { id, label, you: wording.no, peers, verdict: 'match', score: 10 };
}

const SPOT_LABEL: Record<PaywallSpot, string> = { none: 'Not in these screens', 'first-three': 'In the first 3 screens', mid: 'Mid-flow', end: 'At the end' };
const DAY_TWO_LABEL: Record<ObservedOnboarding['dayTwo'], string> = { none: 'None seen', streak: 'Streak', 'daily-goal': 'Daily goal', reminder: 'Reminder', schedule: 'Plan or schedule', progress: 'Progress to come back to', content: 'New content', other: 'Other' };
const named = (id: string) => onboardingApps(id).slice(0, 3).map(a => `${a.app.split(/[:\-–]\s?|\s-\s/)[0].trim()} ${a.onboardingSteps}`).join(', ');

export function onboardingComparisons(o: ObservedOnboarding, m: OnboardingMeasures, cat: OnboardingCategory): RoastComparison[] {
  const top = cat.topApps, p = data.paywallPosition;
  const rows: RoastComparison[] = [
    elementRow('quiz', 'Asks what the user wants', m.questions > 0, cat.quiz, top, { yes: `${m.questions} question${m.questions > 1 ? 's' : ''}`, no: 'No questions' }),
  ];
  if (m.questions > 0) rows.push(elementRow('playback', 'Shows what the answers changed', m.playback, cat.planScreen, top, { yes: 'Plan or playback screen', no: 'Answers go nowhere visible' }));
  rows.push(
    elementRow('proof', 'Social proof screen', o.socialProof, cat.socialProof, top, { yes: 'Shown', no: 'None' }),
    elementRow('notifications', 'Explains reminders before asking', o.notificationWarmUp, cat.notificationWarmUp, top, { yes: 'Warm-up screen', no: m.rawPrompt ? 'System prompt, no warm-up' : 'No reminder ask' }),
  );
  if (m.spot === 'none') rows.push(infoRow('paywall-end', 'First paywall at the end', SPOT_LABEL.none, `${p.end} of ${p.checked} top apps`));
  else {
    const end = m.spot === 'end';
    rows.push({ id: 'paywall-end', label: 'First paywall at the end', you: `${SPOT_LABEL[m.spot]} (screen ${m.paywall})`, peers: `${p.end} of ${p.checked} top apps`, verdict: end ? 'match' : 'differs', score: end ? 10 : 3 });
  }
  rows.push(
    infoRow('length', 'Screens you uploaded', m.paywall ? `${m.screens} (${m.beforePaywall} before the paywall)` : String(m.screens), `median ${cat.stepsMedian} steps${named(cat.id) ? ` · ${named(cat.id)}` : ''}`),
    infoRow('questions', 'Questions asked', String(m.questions), `median ${cat.quizQuestionsMedian}`),
    infoRow('first-value', 'First real value', m.firstValue ? `Screen ${m.firstValue}` : 'Not in these screens', `No benchmark · Duolingo web: screen ${data.filmstrip.screensToFirstLesson}`),
    infoRow('signup', 'Account asked', m.signUp === null ? 'Not in these screens' : `Screen ${m.signUp}, ${m.signUpBeforeValue ? 'before value' : 'after value'}${o.signUpSkippable ? ', skippable' : ''}`, `${cat.signUp}% of the top ${top} ask during onboarding`),
    infoRow('asks', 'Permission asks before value', String(m.asksBeforeValue), 'No benchmark'),
    infoRow('day-two', 'Reason to come back tomorrow', o.dayTwo === 'none' ? 'None seen' : o.dayTwoText ? `${DAY_TWO_LABEL[o.dayTwo]} · ${o.dayTwoText}` : DAY_TWO_LABEL[o.dayTwo], 'No benchmark'),
  );
  return rows;
}

/** The only numbers about other apps the roast may quote, each a line of the reference set. */
export function onboardingFactLines(cat: OnboardingCategory): string[] {
  const who = cat.id === 'all' ? `top ${cat.topApps} US apps across 7 categories` : `top ${cat.topApps} US ${cat.label} apps`;
  const p = data.paywallPosition, b = data.lengthBuckets, f = data.finishers;
  const apps = onboardingApps(cat.id).slice(0, 4);
  return [
    `${cat.quiz}% of the ${who} ask quiz questions in the onboarding; median quiz questions: ${cat.quizQuestionsMedian}.`,
    `${cat.planScreen}% of the ${who} show a "building your plan" screen.`,
    `${data.quizWithoutPlayback}% of top apps with a quiz show no plan screen and no screen that plays an answer back.`,
    `${cat.socialProof}% of the ${who} show a social proof screen; ${cat.testimonials}% show user testimonials.`,
    `${cat.signUp}% of the ${who} ask for sign-up during the onboarding.`,
    `${cat.notificationWarmUp}% of the ${who} show a notification warm-up screen; ${cat.trackingWarmUp}% a tracking (ATT) warm-up.`,
    `${cat.featureCarousel}% of the ${who} show a feature carousel.`,
    `${cat.trialTimeline}% of the ${who} show a trial timeline; ${cat.twoPlusPaywalls}% show 2 or more paywalls.`,
    `Median onboarding steps among the ${who}: ${cat.stepsMedian} (middle half ${cat.stepsP25P75}).`,
    `${p.end} of ${p.checked} top apps checked screen by screen (all categories, not only yours) show their first paywall at the end of the onboarding, after the last setup screen, which is not the same as after the first real value; ${p.midFlow} of ${p.checked} mid-flow; ${p.firstThreeScreens} of ${p.checked} in the first 3 screens.`,
    `${data.dropoff.firstScreen}% of onboarding sessions end on the very first screen, five times more than on any later screen (apps built with Adapty).`,
    `Completion per onboarding open by length (apps built with Adapty, observational): ${b.map(x => `${x.screens} screens ${x.completion}%`).join(', ')}.`,
    `Users who finish the onboarding start trials within 30 days at ${f.trialStart}% vs ${f.trialStartEarlyLeavers}% for users who leave early (not causal).`,
    ...apps.map(a => `${a.app}: ${a.onboardingSteps} onboarding steps, ${a.paywall.toLowerCase()} (ScreensDesign showcase).`),
    `Duolingo's web onboarding (captured ${data.filmstrip.capturedAt}) reaches its first lesson on screen ${data.filmstrip.screensToFirstLesson} with no account, after a daily-goal screen and a reminder warm-up.`,
  ];
}

/** Duolingo's real web onboarding, as reference cards beside the user's screens. */
export const onboardingPeers = (): RoastPeer[] => data.filmstrip.frames.map(f => ({
  name: 'Duolingo', image: f.image, width: data.filmstrip.width, height: data.filmstrip.height, href: data.filmstrip.url,
  caption: `Screen ${f.screen} of ${data.filmstrip.screensToFirstLesson} · ${f.caption}`, facts: [],
}));

/** Flow sizes the facts state (category medians, named apps, Duolingo's flow, "the first 3 screens"): a roast may quote them. */
export const flowFactNumbers = (cat: OnboardingCategory) => [...new Set([cat.stepsMedian, cat.quizQuestionsMedian, data.filmstrip.screensToFirstLesson, 3, ...onboardingApps(cat.id).slice(0, 4).map(a => a.onboardingSteps)])];

/** For the screen strip: what each uploaded screen is, as read. */
export const screenLabel = (s: Screen) => ({ welcome: 'Welcome', promise: 'Promise', 'feature-carousel': 'Features', question: 'Question', 'plan-ready': 'Plan ready', playback: 'Playback', 'social-proof': 'Social proof', 'permission-warmup': 'Permission warm-up', 'permission-prompt': 'Permission prompt', 'sign-up': 'Sign-up', paywall: 'Paywall', 'core-action': 'Core action', result: 'Result', tutorial: 'Tutorial', 'rating-prompt': 'Rating prompt', other: 'Screen' })[s.kind];

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const toNumber = (w: string) => /^\d+$/.test(w) ? Number(w) : WORDS.indexOf(w.toLowerCase());
const COUNTED = new RegExp(`\\b(\\d+|${WORDS.join('|')})\\s+(?:more\\s+|whole\\s+|full\\s+|onboarding\\s+|setup\\s+|health\\s+|quiz\\s+)?(screens?|questions?)\\b`, 'gi');
const SCREEN_N = /\bscreens?\s+(\d+)\b/gi;
/**
 * Counts about the user's own flow come from code: "N questions" must be the questions counted, "N screens" a
 * count code measured (all, before the paywall, before the first value) or one the facts state, and "screen N"
 * must exist. A sentence that breaks one is dropped. Quoted proposed copy is left alone.
 */
export function checkFlowCounts(text: string, m: OnboardingMeasures, factNumbers: number[] = []): string {
  if (!text) return text;
  const screens = new Set([m.screens, m.beforePaywall, ...(m.firstValue ? [m.firstValue - 1, m.firstValue] : []), ...factNumbers]);
  return (text.match(/(?:[^.!?]|[.!?](?=\S))+(?:[.!?]+|$)/g) ?? [text]).filter(sentence => {
    const plain = sentence.replace(/“[^”]*”|"[^"]*"/g, ' ');
    const counts = [...plain.matchAll(COUNTED)].every(x => {
      const n = toNumber(x[1]);
      if (n < 0) return true;
      // A count of questions is the user's own unless the sentence is about the top apps or their median.
      const aboutPeers = /\b(median|top|typical|leaders?|most apps)\b/i.test(plain);
      return /^question/i.test(x[2]) ? n === m.questions || (aboutPeers && factNumbers.includes(n)) : screens.has(n);
    });
    return counts && [...plain.matchAll(SCREEN_N)].every(x => { const n = Number(x[1]); return (n >= 1 && n <= m.screens) || factNumbers.includes(n); });
  }).join('').trim();
}


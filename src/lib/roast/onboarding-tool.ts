// MCP / HTTP view of the Onboarding Roast reference set (get_onboarding_benchmarks). Same data as the website roast.
import { ONBOARDING_CATEGORIES, ONBOARDING_REF, onboardingApps, onboardingCategory } from './onboarding-data';

const ORIGIN = 'https://gimmethesauce.com';
export function onboardingBenchmarks(category?: string) {
  const r = ONBOARDING_REF, a = r.sources.adapty;
  const about = {
    roastUrl: `${ORIGIN}/tools/onboarding-roast`, checkedAt: r.checkedAt,
    sources: { patterns: { title: `${a.publisher}, ${a.title}`, url: a.url, report: a.reportUrl, published: a.published, scope: a.tables.J },
      namedApps: { title: r.sources.screensdesign.title, url: r.sources.screensdesign.url, checkedAt: r.sources.screensdesign.checkedAt, method: r.sources.screensdesign.method },
      example: { title: r.sources.duolingo.title, url: r.sources.duolingo.url, capturedAt: r.sources.duolingo.capturedAt, method: r.sources.duolingo.method } },
    rules: 'Shares are the share of the top 50 US apps of a category that show an element: design patterns, not proof the pattern lifts retention. Quote them as returned; never compute a new share. No day-1 retention benchmark exists in this set: never state one. Read the user’s screens in the host, count questions, permission asks, the account wall and the paywall before the first real value, and compare.',
    d1: r.d1.note, limits: r.limits,
  };
  if (!category) return { ...about, categories: ONBOARDING_CATEGORIES };
  const c = onboardingCategory(category)!;
  return {
    ...about, category: { id: c.id, label: c.label, topApps: c.topApps },
    elements: { quizPct: c.quiz, quizQuestionsMedian: c.quizQuestionsMedian, planScreenPct: c.planScreen, socialProofPct: c.socialProof, testimonialsPct: c.testimonials, signUpPct: c.signUp,
      notificationWarmUpPct: c.notificationWarmUp, trackingWarmUpPct: c.trackingWarmUp, ratingWarmUpPct: c.ratingWarmUp, featureCarouselPct: c.featureCarousel, trialTimelinePct: c.trialTimeline, twoPlusPaywallsPct: c.twoPlusPaywalls,
      stepsMedian: c.stepsMedian, stepsMiddleHalf: c.stepsP25P75 },
    quizWithoutPlaybackPct: r.quizWithoutPlayback,
    paywallPosition: r.paywallPosition, firstScreenDropoffPct: r.dropoff.firstScreen, lengthBuckets: r.lengthBuckets,
    namedApps: onboardingApps(c.id).slice(0, 8).map(x => ({ app: x.app, onboardingSteps: x.onboardingSteps, paywall: x.paywall, page: x.url })),
    example: { app: 'Duolingo', surface: r.filmstrip.surface, capturedAt: r.filmstrip.capturedAt, screensToFirstLesson: r.filmstrip.screensToFirstLesson, signUpBeforeFirstLesson: r.filmstrip.signUpBeforeFirstLesson, flow: r.filmstrip.flow },
  };
}

import { COURSE_STEPS, type CourseStep } from '@/lib/course';
import { GLOSSARY, type GlossaryTerm } from './glossary';
import { mentorDecisions, type MentorDecision } from './founder-profile';
import { PLAYBOOKS, playbookMentors, type Playbook } from './playbooks';
import { QUESTIONS, topicHubPath, topicQuestions } from './questions';
import { FOUNDERS } from '@/data/founders.generated';
import type { Founder } from '@/lib/founders';

// Automatic internal links between field notes, glossary terms, course steps and playbooks.
// A link is made only when the words actually appear in the text: every glossary term has a
// pattern of the ways an article writes it, and course steps and playbooks reuse the topic and
// keyword patterns they already filter mentor decisions with. Article bodies are never edited.

type Article = { slug: string; title: string; summary: string; body: string; section: string; date: string };

// Acronyms are matched case-sensitively so "arr" or "geo" inside ordinary words never count.
const TERM_PATTERNS: Record<string, RegExp> = {
  mrr: /\bMRR\b|monthly recurring revenue/gi,
  arr: /\bARR\b|annual recurring revenue/g,
  'churn-rate': /\bchurn(?:ed|s|ing)?\b/gi,
  'net-revenue-retention': /net (?:revenue|dollar) retention|\bN[RD]R\b/g,
  'retention-rate': /(?:customer |subscriber |logo )?retention rates?/gi,
  ltv: /\bLTV\b|lifetime value/gi,
  arpu: /\bARPP?U\b|average revenue per (?:paying )?user/gi,
  cac: /\bCAC\b|customer acquisition cost|cost per (?:paying )?customer/gi,
  'payback-period': /\bpayback\b|pays? (?:itself |its money )?back\b/gi,
  roas: /\bROAS\b|return on ad spend/gi,
  'cost-per-install': /\bCPI\b|[Cc]ost per install/g,
  cpm: /\bCPM\b|[Cc]ost per (?:thousand|mille|1,000) (?:views|impressions)/g,
  'trial-to-paid-conversion': /trial[- ]to[- ]paid|trial conversion|trials? (?:that )?converts?\b/gi,
  'annual-plan-discount': /annual (?:plan )?discount|discounted annual|annual (?:plan|price) (?:at|with) a discount/gi,
  'grace-period': /grace period/gi,
  'involuntary-churn': /involuntary churn|failed (?:payments?|renewals?|charges?)|billing retr(?:y|ies)/gi,
  'contribution-margin': /contribution margin|\bcontribution\b(?= (?:per|after|of|is|falls|rises))/gi,
  'app-store-conversion-rate': /(?:app store|product page|store page|store listing|listing) conversion|conversion rate of (?:the|your) (?:app store|product|store) page|page views? to (?:first[- ]time )?downloads?/gi,
  'custom-product-page': /custom product pages?|\bCPPs?\b/g,
  'product-page-optimization': /product page optimi[sz]ation|\bPPO\b|screenshot tests?/gi,
  'phased-release': /phased release/gi,
  'staged-rollout': /staged rollouts?/gi,
  'small-business-program': /small business program/gi,
  'app-store-fees': /app store fees?|(?:apple|google|store|platform)(?:['’]s)? (?:fees?|commission|cut)\b|15 ?% (?:commission|fee|rate)/gi,
  'activation-rate': /\bactivat(?:e|ed|es|ion|ing)\b|first value|aha moment/gi,
  'retention-curve': /retention curves?|\bD(?:1|7|30)\b|[Dd]ay[- ]?(?:1|7|30) retention/g,
  'virality-coefficient': /k-factor|vira(?:l|lity) coefficient|invites? per user/gi,
  'generative-engine-optimization': /\bGEO\b|generative engine optimi[sz]ation|AI answers?|answer engines?/g,
  indexnow: /IndexNow/gi,
  'app-review': /\bApp Review\b/g,
  impressions: /\bimpressions?\b/gi,
  cohort: /\bcohorts?\b/gi,
  'introductory-offer': /introductory offers?|intro offers?/gi,
  testflight: /TestFlight/g,
  'google-play-testing-tracks': /testing tracks?|\b(?:internal|closed|open) test(?:ing|s)?\b/gi,
  'past-due': /past[_ -]due/gi,
  'google-search-console': /Search Console/g,
  'utm-parameters': /\bUTMs?\b|\butm_[a-z]+/g,
  'show-hn': /Show HN/g,
  proration: /prorat(?:e|ed|es|ion|ions|ing)\b/gi,
  'stripe-coupon': /\bcoupons?\b|promotion codes?/gi,
  webhook: /\bwebhooks?\b/gi,
  'idempotency-key': /idempoten(?:cy|t)\b/gi,
  'magic-link': /magic[- ]links?/gi,
  'email-link-scanning': /link scann(?:er|ers|ing)\b|(?:email|security) scanners?|Safe Links/gi,
  'sign-in-with-google': /Sign in with Google|Google sign[- ]in|Google One Tap/gi,
  'sign-in-with-apple': /Sign in with Apple/gi,
  'account-deletion': /account deletion|delet(?:e|es|ing) (?:their|the|an|your|my) accounts?/gi,
  'notification-permission': /notification permission|push permission|permission prompt|provisional (?:authori[sz]ation|notifications?)|requestAuthorization/gi,
  'rating-prompt': /SKStoreReviewController|requestReview|rating (?:prompts?|requests?)|ratings? prompt/gi,
  'app-store-keyword-field': /keywords? field/gi,
  'in-app-events': /in-app events?/gi,
};

function patternFor(term: GlossaryTerm): RegExp {
  const known = TERM_PATTERNS[term.slug];
  if (known) return known;
  const label = term.term.replace(/\s*\(.*\)$/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`\\b${label}\\b`, 'gi');
}

/** Article text without link targets, so a URL such as /tools/ltv never counts as a mention. */
export function readableText(article: Pick<Article, 'title' | 'summary' | 'body'>): string {
  const body = article.body.replace(/\]\([^)]*\)/g, ']').replace(/<[^>]+>/g, ' ');
  return `${article.title}\n${article.summary}\n${body}`;
}

/** Matches that start a word: the playbook and course patterns have no leading \b, and "ship" must not count inside "membership". */
function count(text: string, pattern: RegExp): number {
  const global = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g');
  let n = 0;
  for (const match of text.matchAll(global)) if (match[0] && !/[A-Za-z0-9]/.test(text[match.index - 1] ?? '')) n++;
  return n;
}

export function termMentions(term: GlossaryTerm, text: string): number {
  return count(text, patternFor(term));
}

/** Glossary terms the article actually uses, most-used first; hand-picked guide terms lead. */
export function articleTerms(article: Article, max = 5): GlossaryTerm[] {
  const text = readableText(article);
  return GLOSSARY
    .map(term => ({ term, n: termMentions(term, text), listed: term.guides.includes(article.slug) }))
    .filter(x => x.n > 0)
    .sort((a, b) => Number(b.listed) - Number(a.listed) || b.n - a.n || a.term.term.localeCompare(b.term.term))
    .slice(0, max)
    .map(x => x.term);
}

// The playbook of each blog section, for a note that uses none of the playbooks' keywords.
const SECTION_PLAYBOOK: Record<string, string> = { acquisition: 'organic-growth', activation: 'onboarding', subscriptions: 'subscriptions', 'app-review': 'app-review' };

/** The playbook whose keywords the article uses most; one that covers its blog section comes first. */
export function articlePlaybook(article: Article): Playbook | undefined {
  const text = readableText(article);
  const best = PLAYBOOKS
    .map((playbook, i) => ({ playbook, i, n: count(text, playbook.keywords), section: playbook.sections.includes(article.section) }))
    .filter(x => x.n > 0)
    .sort((a, b) => Number(b.section) - Number(a.section) || b.n - a.n || a.i - b.i)[0];
  return best?.playbook ?? PLAYBOOKS.find(p => p.slug === SECTION_PLAYBOOK[article.section]);
}

// The course steps that can answer a field note of each blog section; the first is the default
// when the note uses none of their topic words (an acquisition note without ads is about organic growth).
const SECTION_STEPS: Record<string, string[]> = {
  acquisition: ['organic', 'paid', 'app-store', 'idea'],
  activation: ['first-session', 'retention'],
  subscriptions: ['retention', 'paywall', 'price'],
  'app-review': ['app-store'],
};

/** The step of the article's section whose topic the article uses most; a step of the matched playbook breaks ties. */
export function articleCourseStep(article: Article, playbook = articlePlaybook(article)): CourseStep | undefined {
  const text = readableText(article);
  const ids = SECTION_STEPS[article.section];
  const scored = (ids ? ids.map(id => COURSE_STEPS.find(step => step.id === id)).filter(step => step !== undefined) : COURSE_STEPS)
    .map((step, i) => { const n = count(text, step.topic); return { step, i, n, same: n > 0 && step.playbook === playbook?.slug }; })
    .filter(x => ids || x.n > 0)
    .sort((a, b) => b.n - a.n || Number(b.same) - Number(a.same) || a.i - b.i);
  return scored[0]?.step;
}

/** The question hub of a playbook, when founders' answers exist for it. */
export function playbookHub(playbook: Playbook | undefined): { path: string; name: string; count: number } | undefined {
  const group = playbook && topicQuestions(playbook.slug);
  return group ? { path: topicHubPath(group.playbook.slug), name: group.playbook.name, count: group.questions.length } : undefined;
}

export function keepLearning(article: Article) {
  const playbook = articlePlaybook(article);
  return { terms: articleTerms(article), playbook, step: articleCourseStep(article, playbook), hub: playbookHub(playbook) };
}

/** Field notes whose own words put them in this playbook, newest first (for the question hub of the same topic). */
export function playbookArticles<T extends Article>(playbook: Playbook, articles: T[], max = 6): T[] {
  return articles.filter(article => articlePlaybook(article)?.slug === playbook.slug)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, max);
}

/** The question hubs that hold a mentor's answers, with the anchor of the first one, largest topic first. */
export function mentorHubs(slug: string): { path: string; name: string; count: number }[] {
  const mine = QUESTIONS.filter(q => q.founder.slug === slug);
  return [...new Set(mine.map(q => q.playbook))]
    .map(playbook => {
      const answers = mine.filter(q => q.playbook === playbook);
      return { path: topicHubPath(playbook.slug) + '#' + answers[0].slug, name: playbook.name, count: answers.length };
    })
    .sort((a, b) => b.count - a.count);
}

/** Published field notes that use the term: hand-picked guides first, then the most mentions, then the newest. */
export function termArticles<T extends Article>(term: GlossaryTerm, articles: T[], max = 6): T[] {
  return articles
    .map(article => ({ article, n: termMentions(term, readableText(article)), listed: term.guides.includes(article.slug) }))
    .filter(x => x.listed || x.n > 0)
    .sort((a, b) => Number(b.listed) - Number(a.listed) || b.n - a.n || b.article.date.localeCompare(a.article.date))
    .slice(0, max)
    .map(x => x.article);
}

/**
 * A mentor whose own reviewed, sourced decision uses the term: the term's playbook mentors first,
 * then every other mentor. A decision that names the term in its question beats one that only uses it
 * in the guidance. The site owner is left out, as on the question and app pages.
 */
export function termMentor(term: GlossaryTerm): { founder: Founder; decision: MentorDecision } | undefined {
  const pattern = patternFor(term);
  const ranked = [...term.playbooks.flatMap(slug => {
    const playbook = PLAYBOOKS.find(p => p.slug === slug);
    return playbook ? playbookMentors(playbook) : [];
  }), ...FOUNDERS];
  const candidates = [...new Map(ranked.filter(f => f.slug !== 'david-attias').map(f => [f.slug, f])).values()];
  for (const field of ['question', 'guidance'] as const) {
    for (const founder of candidates) {
      const decision = mentorDecisions(founder.slug).find(d => count(d[field], pattern) > 0);
      if (decision) return { founder, decision };
    }
  }
  return undefined;
}

import baseline from '../../../content/research/mentor-quality-baseline.json';
import { FOUNDERS } from '@/data/founders.generated';
import type { Founder } from '@/lib/founders';
import type { MentorDecision } from './founder-profile';
import { PLAYBOOKS, type Playbook } from './playbooks';
import { BENCHMARKS, type Benchmark } from './benchmarks';
import { truncate } from './site';

// One public page per sourced mentor decision: the question a maker types into a search box
// or an answer engine, a short attributed answer, its limit and the original source.

type Entry = { slug: string; decisions?: MentorDecision[] };

export type Question = MentorDecision & { slug: string; founder: Founder; playbook: Playbook };

const EXCLUDED_MENTORS = new Set(['david-attias']);
const BY_SLUG = new Map(FOUNDERS.map(f => [f.slug, f]));

const TRAILING = new Set(['a', 'an', 'the', 'to', 'of', 'for', 'in', 'on', 'and', 'or', 'with', 'as', 'we', 'i', 'my', 'our', 'is', 'are', 'be', 'by', 'at', 'from', 'than', 'that', 'it', 'if', 'when', 'but']);
function slugify(text: string, words = 10) {
  const parts = text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').slice(0, words);
  while (parts.length > 3 && TRAILING.has(parts[parts.length - 1])) parts.pop();
  return parts.join('-');
}

function topicFor(decision: MentorDecision): Playbook {
  const text = decision.question;
  return PLAYBOOKS.find(p => p.keywords.test(text))
    ?? PLAYBOOKS.find(p => p.keywords.test(decision.guidance))
    ?? PLAYBOOKS.find(p => p.slug === 'bootstrapping')!;
}

function build(): Question[] {
  const used = new Set<string>();
  const out: Question[] = [];
  for (const entry of baseline.entries as Entry[]) {
    const founder = BY_SLUG.get(entry.slug);
    if (!founder || EXCLUDED_MENTORS.has(entry.slug)) continue;
    for (const decision of entry.decisions ?? []) {
      // Requests to show a chart are retrieval prompts, not questions a page can answer.
      if (/^show\b/i.test(decision.question) || !decision.sourceUrl?.startsWith('http')) continue;
      let slug = slugify(decision.question);
      if (used.has(slug)) slug = `${slug}-${founder.slug}`;
      if (used.has(slug)) continue;
      used.add(slug);
      out.push({ ...decision, slug, founder, playbook: topicFor(decision) });
    }
  }
  return out;
}

export const QUESTIONS: Question[] = build();

/** Page title. Two mentors can answer the same question, so a shared question names its mentor. */
export function questionTitle(q: Question) {
  const shared = QUESTIONS.some(o => o.slug !== q.slug && o.question === q.question);
  return truncate(shared ? `${q.founder.name}: ${q.question}` : q.question, 70);
}

export function getQuestion(slug: string) {
  return QUESTIONS.find(q => q.slug === slug);
}

/**
 * Canonical URL of a question. Since Nov 27 2026 the single-question pages are consolidated into one
 * hub per topic (Google left most of ~350 thin pages "Discovered – currently not indexed"); each old
 * /questions/<slug> URL redirects permanently to its anchor on the hub.
 */
export function topicHubPath(topic: string) {
  return '/questions/topic/' + topic;
}

export function questionPath(q: Question) {
  return topicHubPath(q.playbook.slug) + '#' + q.slug;
}

export function questionTopics() {
  return questionsByTopic().map(g => g.playbook);
}

export function topicQuestions(topic: string) {
  return questionsByTopic().find(g => g.playbook.slug === topic);
}

export function questionsByTopic() {
  return PLAYBOOKS.map(playbook => ({ playbook, questions: QUESTIONS.filter(q => q.playbook.slug === playbook.slug) }))
    .filter(group => group.questions.length > 0);
}

const STOP = new Set(['how', 'what', 'should', 'when', 'can', 'why', 'which', 'does', 'is', 'are', 'do', 'my', 'i', 'we', 'our', 'a', 'an', 'the', 'to', 'of', 'for', 'in', 'on', 'and', 'or', 'with', 'it', 'be', 'me', 'us', 'from', 'about', 'more', 'before', 'after', 'into', 'than', 'that', 'this', 'your', 'you', 'app', 'apps']);
const terms = (q: Question) => new Set(slugify(q.question + ' ' + q.guidance, 80).split('-').filter(w => w.length > 2 && !STOP.has(w)));

/** Other mentors’ answers on the nearest subjects, preferring the same topic. */
export function relatedQuestions(question: Question, max = 6): Question[] {
  const mine = terms(question);
  return QUESTIONS.filter(q => q.slug !== question.slug)
    .map(q => {
      const overlap = [...terms(q)].filter(w => mine.has(w)).length;
      return { q, score: overlap * 2 + (q.playbook.slug === question.playbook.slug ? 3 : 0) + (q.founder.slug !== question.founder.slug ? 1 : 0) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, max).map(x => x.q);
}

const BENCHMARK_MATCH: Record<string, RegExp> = {
  'paywall-conversion-rate': /paywall/,
  'trial-to-paid-conversion': /trial.{0,30}(paid|convert|conversion)/,
  'trial-start-rate': /trial start/,
  'trial-cancellation-rate': /cancel/,
  'subscription-prices': /\bprice|pricing/,
  'subscription-plan-mix': /annual|weekly plan|monthly plan|plan mix/,
  'trial-length': /trial length|\d-day trial|free trial/,
  'subscription-discounts': /discount/,
  'subscription-ltv': /\bltv\b|lifetime value/,
  'meta-ads': /\bmeta\b|facebook|instagram ads/,
  'meta-ads-roas': /\broas\b|payback/,
};

/** Benchmarks the question is actually about; none rather than a loose match. */
export function benchmarksFor(question: Question): Benchmark[] {
  const text = (question.question + ' ' + question.guidance).toLowerCase();
  return BENCHMARKS.filter(b => BENCHMARK_MATCH[b.slug]?.test(text)).slice(0, 3);
}

/** A 40–60 word answer an answer engine can lift: the guidance, attributed. */
export function shortAnswer(question: Question): string {
  return question.guidance;
}

import baseline from '../../../content/research/mentor-quality-baseline.json';
import cases from '../../../content/research/product-cases.json';
import curated from '../../../content/template-practices.json';
import notes from '../../../content/research/marketing-knowledge.json';
import { QUESTIONS, questionPath } from './questions';

// Best practices by template, niche and business model, resolved from records that are
// already reviewed in the Sauce library. The curated file only chooses which records apply.

export type Practice = {
  id: string; text: string; context: string; who: string; limit?: string;
  href?: string; source: string; sourceTitle: string;
  /** A reviewed source image from the library (screenshot, slide or chart), served from /research. */
  image?: { src: string; alt: string };
  /** The mentor's portrait, for decisions attributed to a person. */
  avatar?: { src: string; accent?: string };
  /** First sentence: the recommendation itself. The rest stays behind a disclosure. */
  takeaway: string; detail?: string;
};

// A real paywall from the top-app gallery for mentors who built that app.
const MENTOR_PAYWALL: Record<string, string> = { 'guillem-ros': 'hevy', 'jesse-venticinque': 'fitbod', 'luis-von-ahn': 'duolingo' };
const CASE_PAYWALL: Record<string, string> = {};

function split(text: string) {
  const m = text.match(/^([^]+?[.!?])\s+([^]+)$/);
  return m ? { takeaway: m[1], detail: m[2] } : { takeaway: text };
}

type Visual = { title: string; url: string };
const NOTE_IMAGE = new Map((notes as { id: string; visuals?: Visual[] }[]).flatMap(n => {
  const v = n.visuals?.find(x => x.url?.startsWith('https://gimmethesauce.com/research/'));
  return v ? [[n.id, { src: new URL(v.url).pathname, alt: v.title }] as const] : [];
}));

type Shared = { sourceId: string; sourceUrl: string; sourceTitle: string; question: string; guidance: string; answerBoundary?: string };
type Case = { id: string; source: string; attribution: string; action: string; outcome: string; date?: string };
type Product = { name: string; niche: string; cases: Case[] };

const SHARED = (baseline.sharedMarketing.decisions as Shared[]);
const CASES = (cases as Product[]).flatMap(p => p.cases.map(c => ({ ...c, product: p.name, niche: p.niche })));

function resolve(ref: string): Practice {
  const [kind, rest] = [ref.slice(0, 1), ref.slice(2)];
  if (kind === 'q') {
    const slash = rest.indexOf('/');
    const mentor = rest.slice(0, slash), prefix = rest.slice(slash + 1);
    const q = QUESTIONS.find(x => x.founder.slug === mentor && x.question.startsWith(prefix));
    if (!q) throw new Error('Practice reference not found: ' + ref);
    const pw = MENTOR_PAYWALL[q.founder.slug];
    return { id: ref, text: q.guidance, ...split(q.guidance), context: q.question, who: q.founder.name, limit: q.answerBoundary, href: questionPath(q), source: q.sourceUrl, sourceTitle: q.sourceTitle,
      avatar: { src: q.founder.avatar, accent: q.founder.accent },
      ...(pw ? { image: { src: `/research/adapty-paywall-library/${pw}.webp`, alt: `${q.founder.name}’s app paywall (Adapty Paywall Library)` } } : {}) };
  }
  if (kind === 's') {
    const d = SHARED.find(x => x.sourceId === rest);
    if (!d) throw new Error('Practice reference not found: ' + ref);
    // Visual examples carry their lesson in the title; their guidance is a generic retrieval note.
    const generic = /^Sauce synthesis:/.test(d.guidance);
    const title = d.sourceTitle;
    const colon = title.indexOf(':');
    const text = generic ? (colon > 0 ? title.slice(colon + 1).trim() : title) : d.guidance;
    const clean = text.charAt(0).toUpperCase() + text.slice(1).replace(/([^.])$/, '$1.');
    return { id: ref, text: clean, ...split(clean), context: d.question,
      who: colon > 0 ? title.slice(0, colon) : new URL(d.sourceUrl).hostname.replace(/^www\./, ''), limit: d.answerBoundary, source: d.sourceUrl, sourceTitle: title,
      ...(NOTE_IMAGE.get(rest) ? { image: NOTE_IMAGE.get(rest) } : {}) };
  }
  const c = CASES.find(x => x.id === rest);
  if (!c) throw new Error('Practice reference not found: ' + ref);
  const pw = CASE_PAYWALL[c.id];
  return { id: ref, text: c.action, ...split(c.action), context: `${c.product} · ${c.niche}`, who: c.attribution, limit: c.outcome, source: c.source, sourceTitle: c.product,
    ...(pw ? { image: { src: `/research/adapty-paywall-library/${pw}.webp`, alt: `${c.product} paywall` } } : {}) };
}

type Lists = { general: string[]; models?: Record<string, string[]>; niches: Record<string, string[]> };
const TEMPLATES = curated.templates as Record<string, Lists>;

export function templatePractices(template: string) {
  const lists = TEMPLATES[template];
  if (!lists) return undefined;
  const ids = new Set([...lists.general, ...Object.values(lists.models ?? {}).flat(), ...Object.values(lists.niches).flat()]);
  const byId = Object.fromEntries([...ids].map(id => [id, resolve(id)]));
  return { byId, general: lists.general, models: lists.models ?? {}, niches: lists.niches };
}
export type TemplatePractices = NonNullable<ReturnType<typeof templatePractices>>;

/** Niche first, then business model, then general, without repeats. */
export function practicesFor(t: TemplatePractices, niche: string, model?: string, max = { niche: 6, model: 4, general: 5 }) {
  const seen = new Set<string>();
  const take = (list: string[] = [], n: number) => list.filter(id => !seen.has(id) && seen.add(id)).slice(0, n).map(id => t.byId[id]);
  return { niche: take(t.niches[niche], max.niche), model: take(model ? t.models[model] : [], max.model), general: take(t.general, max.general) };
}

export const PRACTICE_REVIEWED_AT = curated.reviewedAt;

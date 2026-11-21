import 'server-only';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { FOUNDERS } from '@/data/founders.generated';
import { mentorDecisions } from './seo/founder-profile';
import { HOUSE_RULES, PAYWALL_HOUSE_RULES } from './roast/house-rules';
import { paywallBenchmarkFacts } from './paywall-reference';
import { paywallGalleryData } from './seo/paywall-library';
import { IDEAS_CHECKED, IDEA_SOURCES } from './ideas';
import { ANATOMY } from './roast/app-store-showcase';
import { LESSONS, type Lesson, type LessonSource, type DataId } from './course-lessons';
import onboardingRef from '../../content/research/onboarding-reference-2026-11.json';
import retentionRef from '../../content/research/retention-benchmarks.json';
import hookRef from '../../content/research/app-hook-reference.json';
import marketingNotes from '../../content/research/marketing-knowledge.json';
import designNotes from '../../content/research/product-design-knowledge.json';
import epNotes from '../../content/research/ep-marketing-knowledge.json';
import { KNOWLEDGE } from '@/data/knowledge.generated';

type ResearchNote = { id: string; title: string; author?: string; url: string; publishedAt?: string; summary?: string; application?: string; limits?: string | string[]; coverage?: string };
const NOTES = new Map<string, ResearchNote>(([...marketingNotes, ...designNotes, ...epNotes.documents] as ResearchNote[]).map(n => [n.id, n]));

export type Note = { n: number; key: string; label: string; detail?: string; url: string; internal: boolean; text: string; chat?: string };
export type CatalogVisual = { url: string; title: string; caption: string; publisher: string; basis: string; sourceUrl: string };

const CATALOG = JSON.parse(readFileSync(join(process.cwd(), 'public/research/founder-visuals/catalog.json'), 'utf8')) as { notes: { url: string; visuals: { url: string; title: string; caption: string; publisher: string; basis: string }[] }[] };
const VISUALS = new Map<string, CatalogVisual>(CATALOG.notes.flatMap(note => note.visuals.map(v => {
  const path = v.url.replace(/^https:\/\/gimmethesauce\.com/, '');
  return [path, { url: path, title: v.title, caption: v.caption, publisher: v.publisher, basis: v.basis, sourceUrl: note.url }] as const;
})));
export const lessonVisual = (path: string) => VISUALS.get(path);

const BENCH_NICHE = 'health-fitness';
export const benchFacts = () => paywallBenchmarkFacts(BENCH_NICHE);
const adapty = onboardingRef.sources.adapty;
const adjust = retentionRef.sources['adjust-2024'];

/** Hooks of the reference base, most viewed first. The library they were read from is never named or linked. */
export function topHooks(max = 4) {
  return [...hookRef.hooks].sort((a, b) => b.views - a.views).slice(0, max)
    .map(h => ({ id: h.id, hook: h.hook, views: h.views, brand: h.brand, platform: h.platform, cover: h.cover, measuredAt: h.measuredAt }));
}

const DATA: Record<DataId, () => Omit<Note, 'n' | 'key'>> = {
  ideas: () => ({ label: 'Sauce app ideas with receipts', detail: `founder-reported revenue, Adapty estimates, App Store charts and reviews, checked ${IDEAS_CHECKED}`, url: '/ideas', internal: true, text: JSON.stringify(IDEA_SOURCES) }),
  'paywall-bench': () => ({ label: 'Adapty, 2026 iOS paywall benchmark', detail: 'Health & Fitness, US prices, plan layout and trial length', url: 'https://adapty.io/state-of-paywalls-2026/', internal: false, text: benchFacts().join(' ') }),
  'paywall-library': () => {
    const cards = paywallGalleryData(BENCH_NICHE, 4);
    return { label: 'Adapty paywall library', detail: 'Health & Fitness paywalls and revenue estimates, shown on Sauce', url: '/paywalls/health-fitness', internal: true, text: cards.map(c => `${c.app} ${c.revenue}`).join(' ') };
  },
  onboarding: () => ({ label: `${adapty.publisher}, ${adapty.title}`, detail: `published ${adapty.published}, read ${adapty.checkedAt}`, url: adapty.reportUrl, internal: false, text: JSON.stringify({ dropoff: onboardingRef.dropoff, lengthBuckets: onboardingRef.lengthBuckets, paywallPosition: onboardingRef.paywallPosition }) }),
  duolingo: () => ({ label: 'Duolingo web onboarding', detail: `captured by Sauce on ${onboardingRef.filmstrip.capturedAt}`, url: onboardingRef.filmstrip.url, internal: false, text: JSON.stringify(onboardingRef.filmstrip) }),
  retention: () => ({ label: `${adjust.publisher}, ${adjust.title}`, detail: `published ${adjust.publishedAt}; data period not stated`, url: adjust.url, internal: false, text: JSON.stringify(adjust) + ' ' + retentionRef.definitionNote }),
  hooks: () => ({ label: 'Sauce hook reference', detail: `views measured ${hookRef.checkedAt}; the videos open on their original posts from the Hook Roast`, url: '/tools/hook-roast', internal: true, text: JSON.stringify(topHooks(8)) }),
  store: () => ({ label: 'App Store Roast of Cal AI', detail: 'Apple’s public App Store data against the top-grossing Health & Fitness apps, November 2026', url: '/tools/app-store-roast', internal: true, text: JSON.stringify(ANATOMY) }),
};

function resolve(source: LessonSource): Omit<Note, 'n' | 'key'> {
  if (source.kind === 'decision') {
    const founder = FOUNDERS.find(f => f.slug === source.mentor);
    const decision = founder && mentorDecisions(founder.slug).find(x => x.question.startsWith(source.q));
    if (!founder || !decision) throw new Error(`Course lesson cites a missing decision: ${source.mentor} / ${source.q}`);
    return { label: founder.name, chat: founder.slug, detail: decision.sourceTitle, url: decision.sourceUrl, internal: false, text: `${decision.question} ${decision.guidance} ${decision.answerBoundary ?? ''}` };
  }
  if (source.kind === 'house') {
    const rule = (source.house === 'app-store' ? HOUSE_RULES : PAYWALL_HOUSE_RULES).find(r => r.id === source.id);
    if (!rule) throw new Error(`Course lesson cites a missing live-roast rule: ${source.id}`);
    const latest = rule.sources.at(-1);
    return { label: 'David Attias, recorded live app roasts', detail: `in ${rule.sessions} of ${rule.of} sessions${latest ? `; latest: ${latest.title}` : ''}`, url: latest?.url ?? '', internal: false, text: `${rule.rule} ${rule.sessions} of ${rule.of}` };
  }
  if (source.kind === 'note') {
    const note = NOTES.get(source.id);
    if (!note) throw new Error(`Course lesson cites a missing research note: ${source.id}`);
    const limits = Array.isArray(note.limits) ? note.limits.join(' ') : note.limits ?? '';
    return { label: note.author?.split(/[(,]/)[0].trim() || note.title, detail: note.title, url: note.url, internal: false, text: `${note.title} ${note.summary ?? ''} ${note.application ?? ''} ${limits}` };
  }
  if (source.kind === 'doc') {
    const doc = KNOWLEDGE[source.mentor]?.find(x => x.id === source.id);
    const founder = FOUNDERS.find(f => f.slug === source.mentor);
    if (!doc || !founder) throw new Error(`Course lesson cites a missing library document: ${source.mentor} / ${source.id}`);
    return { label: founder.name, chat: founder.slug, detail: doc.title, url: doc.url, internal: false, text: `${doc.title} ${doc.summary} ${doc.excerpt ?? ''}` };
  }
  if (source.kind === 'visual') {
    const v = VISUALS.get(source.url);
    if (!v) throw new Error(`Course lesson cites a missing visual: ${source.url}`);
    return { label: v.publisher, detail: v.title, url: v.sourceUrl, internal: false, text: `${v.title} ${v.caption}` };
  }
  return DATA[source.id]();
}

const MARK = /\[([a-z0-9-]+)\]/g;

/** Notes numbered in order of first citation across the intro, sections and takeaway. */
export function lessonNotes(lesson: Lesson & { quiz?: { why: string }[] }): Note[] {
  const order: string[] = [];
  const texts = [lesson.intro, ...lesson.sections.flatMap(s => s.p), lesson.takeaway, ...(lesson.quiz ?? []).map(q => q.why)];
  for (const t of texts) for (const m of t.matchAll(MARK)) if (!order.includes(m[1])) order.push(m[1]);
  const cited = order.map(key => {
    const source = lesson.sources[key];
    if (!source) throw new Error(`Course lesson cites an undefined source: ${key}`);
    return { key, source };
  });
  // Pictures carry no caption under them: their credit lives here, with the other sources.
  const shown = new Set(cited.flatMap(c => c.source.kind === 'visual' ? [c.source.url] : []));
  const pictures = lesson.sections.flatMap(s => s.fig && 'visual' in s.fig && !shown.has(s.fig.visual) ? [{ key: 'fig-' + s.fig.visual, source: { kind: 'visual', url: s.fig.visual } as LessonSource }] : []);
  return [...cited, ...pictures].map(({ key, source }, i) => ({ n: i + 1, key, ...resolve(source) }));
}

export function stepLessonText(id: string) {
  const lesson = LESSONS[id];
  return lesson ? { lesson, notes: lessonNotes(lesson) } : null;
}

import 'server-only';
import marketingNotes from '../../../content/research/marketing-knowledge.json';
import designNotes from '../../../content/research/product-design-knowledge.json';
import sizes from '@/data/research-visual-sizes.json';
import { playbookMentors, type Playbook } from './playbooks';

type RawVisual = { id: string; title: string; url: string; sourceUrl?: string; basis?: string; topics?: string[]; caption: string; publisher?: string; stage?: string; kind?: string; decision?: string; speaker?: string; credit?: string; timestampSeconds?: number };
type RawNote = { id: string; url: string; publishedAt?: string; checkedAt?: string; visuals?: RawVisual[] };

export type PlaybookVisual = { id: string; src: string; width?: number; height?: number; title: string; caption: string; credit: string; sourceUrl: string; basis?: string };

const SIZES: Record<string, number[]> = sizes;
const pathOf = (url: string) => url.replace(/^https:\/\/gimmethesauce\.com/, '');
/** Thin strips and very tall pages shrink to unreadable text at figure size. */
const readable = (path: string) => { const size = SIZES[path]; return !size || (size[0] / size[1] <= 2.4 && size[0] / size[1] >= 0.45); };

const ENTRIES = ([...marketingNotes, ...designNotes] as RawNote[]).flatMap(note => (note.visuals ?? []).map(visual => ({ visual, note })));

/** What each playbook's figures must be about (`lead`: a hand-picked opening figure, used while it stays in the library): tighter than the decision keywords, matched on the figure's own title, caption and topics. */
const SUBJECT: Record<string, { match: RegExp; stages: string[]; lead?: string }> = {
  paywalls: { match: /paywall|pricing|price|trial|plan layout|weekly|annual|discount/i, stages: ['monetization'], lead: 'growth-gems-superwall-weekly-default' },
  subscriptions: { match: /retention|churn|renew|refund|ltv|lifetime|cohort|subscri/i, stages: ['retention', 'monetization'] },
  ugc: { match: /ugc|creator|influencer|hook|slideshow|clipper|brief/i, stages: ['acquisition'] },
  'paid-acquisition': { match: /meta ads|apple ads|search ads|\bads?\b|roas|\bcac\b|\bcpi\b|attribution|ad creative|campaign|payback/i, stages: ['acquisition'] },
  onboarding: { match: /onboarding|activation|first session|first value|sign-?up|permission|aha/i, stages: ['activation'], lead: 'joseph-onboarding-payoff' },
  'organic-growth': { match: /organic|build in public|youtube|followers|launch (video|storyboard|post|day)|founder content|personal brand|\bx\b posts?/i, stages: ['acquisition', 'strategy'] },
  'seo-and-aso': { match: /\bseo\b|search console|google search|\baso\b|app store (page|search|listing|conversion|screenshots?)|keyword|(search|keyword|app store) rankings?|ai answers?|chatgpt|cited|custom product page/i, stages: ['acquisition'] },
  bootstrapping: { match: /bootstrap|\bmvp\b|solo founder|small team|validat|\bmrr\b/i, stages: ['strategy', 'validation', 'operations'] },
  'app-review': { match: /app (store )?review|rejected|rejection|testflight|phased release|staged rollout|play console/i, stages: ['operations'] },
  'app-acquisitions': { match: /acquired|(app|business|company) valuation|valuation multiple|\bexit\b|due diligence|sold (the|my|our|his|her) app|flippa|acquire\.com/i, stages: ['strategy', 'operations'] },
};

/** Game-studio benchmarks don't speak to the subscription apps and SaaS these playbooks are for. */
const OFF_TOPIC = /gaming|\bgames?\b|coin looter|co-op/i;

const KIND_WEIGHT: Record<string, number> = { chart: 3, comparison: 3, 'case-result': 3, example: 2, 'product screenshot': 2, 'product-example': 2, dashboard: 2, table: 2, flow: 1, framework: 1, diagram: 1, checklist: 0, template: 1, map: 1 };
const BASIS_WEIGHT: Record<string, number> = { observed: 2, 'self-reported': 2, 'product-example': 2, reference: 1, conceptual: 0, illustrative: 0 };

/**
 * Real, attributed figures from the research library for a playbook: charts, product screens and frameworks
 * saved from the sources, with their credit and source link. Prefers this playbook's mentors' own sources,
 * then measured data; at most one figure per source note and two per publisher, so the page shows several sources.
 */
export function playbookVisuals(playbook: Playbook, max = 6): PlaybookVisual[] {
  const subject = SUBJECT[playbook.slug];
  if (!subject) return [];
  const mentorSources = new Set(playbookMentors(playbook).flatMap(founder => (founder.library ?? []).map(source => source.url)));
  const scored = ENTRIES.flatMap(({ visual, note }) => {
    const text = [visual.title, visual.caption, visual.decision, ...(visual.topics ?? [])].join(' ');
    if (!subject.match.test(text) || OFF_TOPIC.test(text + ' ' + (visual.credit ?? '')) || !readable(pathOf(visual.url))) return [];
    const score = (mentorSources.has(note.url) ? 4 : 0) + (visual.stage && subject.stages.includes(visual.stage) ? 2 : 0)
      + (KIND_WEIGHT[visual.kind ?? ''] ?? 0) + (BASIS_WEIGHT[visual.basis ?? ''] ?? 0) + (subject.match.test(visual.title) ? 2 : 0);
    return [{ visual, note, score: score + (visual.id === subject.lead ? 100 : 0), date: note.publishedAt ?? note.checkedAt ?? '' }];
  }).sort((a, b) => b.score - a.score || b.date.localeCompare(a.date) || a.visual.id.localeCompare(b.visual.id));
  const out: PlaybookVisual[] = [];
  const notes = new Set<string>();
  const perPublisher = new Map<string, number>();
  for (const { visual, note } of scored) {
    const publisher = (visual.publisher ?? visual.credit ?? '').split(/[·,(]/)[0].trim();
    if (notes.has(note.id) || (perPublisher.get(publisher) ?? 0) >= 2) continue;
    notes.add(note.id);
    perPublisher.set(publisher, (perPublisher.get(publisher) ?? 0) + 1);
    out.push({
      id: visual.id,
      src: pathOf(visual.url),
      width: SIZES[pathOf(visual.url)]?.[0],
      height: SIZES[pathOf(visual.url)]?.[1],
      title: visual.title,
      caption: visual.caption,
      credit: visual.credit ?? visual.publisher ?? visual.speaker ?? '',
      sourceUrl: visual.sourceUrl ?? note.url,
      basis: visual.basis,
    });
    if (out.length >= max) break;
  }
  return out;
}

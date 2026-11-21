import 'server-only';
import { KNOWLEDGE } from '../library-data';
import { retrieveKnowledge, type KnowledgeDocument } from '../knowledge';
import { retrieveMarketingKnowledge } from '../marketing-knowledge';
import { getFounder, PERSONA_ROSTER } from '../founders';
import type { RoastSourceRef } from './types';

export type RoastSource = RoastSourceRef & { summary: string; mentor?: string };
type Doc = KnowledgeDocument & { slug: string };
const ALL: Doc[] = Object.entries(KNOWLEDGE).flatMap(([slug, docs]) => (docs as KnowledgeDocument[]).map(d => ({ ...d, slug })));
const CHAT = new Set(PERSONA_ROSTER.map(f => f.slug));
const clip = (text: string, n: number) => text.length > n ? text.slice(0, n - 1).trimEnd() + '…' : text;

/**
 * Mentor and shared research the roast may cite, numbered s1…sN. Mentors in `prefer` get a
 * small boost so the review leans on the people who actually do this work; relevance leads.
 */
export function roastSources(query: string, prefer: string[], limit = 9): RoastSource[] {
  const ranked = retrieveKnowledge(ALL, query, 40_000) as Doc[];
  const boosted = [...ranked.filter(d => prefer.includes(d.slug)).slice(0, 4), ...ranked].filter((d, i, a) => a.findIndex(x => x.url === d.url) === i);
  const perMentor = new Map<string, number>();
  const mentorDocs = boosted.filter(d => {
    const n = perMentor.get(d.slug) ?? 0;
    if (n >= 2) return false;
    perMentor.set(d.slug, n + 1); return true;
  }).slice(0, limit - 2);
  const shared = retrieveMarketingKnowledge(query, 6000).slice(0, 2);
  const out: RoastSource[] = mentorDocs.map(d => ({ id: '', title: d.title, url: d.url, who: getFounder(d.slug)?.name ?? d.slug, date: d.publishedAt, summary: clip(d.summary || d.excerpt || '', 420), mentor: CHAT.has(d.slug) ? d.slug : undefined }));
  for (const d of shared) out.push({ id: '', title: d.title, url: d.url, who: clip(String((d as { author?: string }).author || 'Shared research').split(/[;(]|\s[—–-]\s/)[0].trim(), 60), date: d.publishedAt, summary: clip(d.summary || '', 420) });
  // Withheld-publisher notes have no public link and must not be attributed: never cite them here.
  return out.filter(s => /^https:\/\//.test(s.url)).map((s, i) => ({ ...s, id: `s${i + 1}` }));
}

export const sourcesForPrompt = (sources: RoastSource[]) => sources.map(s => `[${s.id}] ${s.who}${s.date ? ` (${s.date.slice(0, 10)})` : ''}: ${s.title}\n${s.summary}`).join('\n\n');

/** Mentors for the follow-up chat: the ones cited most, then the defaults. Up to three. */
export function roastMentors(cited: string[], sources: RoastSource[], defaults: string[]): string[] {
  const count = new Map<string, number>();
  for (const id of cited) { const m = sources.find(s => s.id === id)?.mentor; if (m) count.set(m, (count.get(m) ?? 0) + 1); }
  const top = [...count.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => slug);
  // At most one report expert per team: the rest are founders who argue from their own apps.
  let experts = 0;
  return [...new Set([...defaults.slice(0, 1), ...top, ...defaults])].filter(slug => CHAT.has(slug)).filter(slug => {
    if (getFounder(slug)?.kind !== 'expert') return true;
    return ++experts <= 1;
  }).slice(0, 3);
}

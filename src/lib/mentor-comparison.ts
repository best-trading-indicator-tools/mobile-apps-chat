import { KNOWLEDGE } from '@/data/knowledge.generated';
import { PERSONA_ROSTER } from './founders';
import { EVIDENCE_LABEL, retrieveKnowledge, type KnowledgeDocument, type KnowledgeQuery } from './knowledge';
import { sharedMarketingDocuments } from './marketing-knowledge';
import type { ChatTurn } from './chat-types';

export type MentorComparisonSource = {
  mentor: string; collection: 'mentor library' | 'shared research'; author?: string;
  title: string; url: string; evidence: string; publishedAt?: string; summary: string; excerpt?: string; limits?: string;
};
type ComparisonDocument = KnowledgeDocument & { author?: string; limits?: string };
const normalizedWords = (text: string) => ' ' + text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';

const rosterNames = PERSONA_ROSTER.map(mentor => ({
  mentor, full: normalizedWords(mentor.name), slug: normalizedWords(mentor.slug),
  first: normalizedWords(mentor.name.split(' ')[0]), handle: mentor.handle?.replace(/^@/, '').toLowerCase(),
}));

// Rank the prose rather than charging an entire slide gallery against the comparison budget.
const sharedNotes: ComparisonDocument[] = sharedMarketingDocuments().map(({ id, title, url, type, evidence, publishedAt, checkedAt, author, summary, limits, topics }) =>
  ({ id, title, url, type, evidence, publishedAt, checkedAt, author, summary, limits, topics }));

/** Supply research for a comparison without inviting another mentor or speaking for them. */
export function mentorComparisonSources(slug: string, query: KnowledgeQuery, earlierReplies: ChatTurn[] = []) {
  const question = normalizedWords(query.focus);
  const comparisonRequested = /\b(?:compare|versus|vs|disagree\w*|conflict\w*|differ\w*|which approach)\b/i.test(query.focus);
  const handles = new Set(query.focus.toLowerCase().match(/@[\w-]+/g) || []);
  const named = rosterNames.filter(name => question.includes(name.full) || question.includes(name.slug)
    || (name.handle && handles.has('@' + name.handle))
    || (comparisonRequested && question.includes(name.first) && !rosterNames.some(other => other !== name && other.first === name.first)));
  const peers = new Set(earlierReplies.map(m => m.personaSlug).filter((s): s is string => !!s));
  if (named.length > 1 || comparisonRequested) {
    for (const { mentor } of named) peers.add(mentor.slug);
  }
  peers.delete(slug);
  const focus = named.reduce((text, name) => text.replaceAll(name.full, ' ').replaceAll(name.slug, ' ').replaceAll(name.first, ' '), question);
  const sources: MentorComparisonSource[] = [];
  let remaining = 6000;
  for (const peer of peers) {
    const mentor = PERSONA_ROSTER.find(p => p.slug === peer);
    if (!mentor) continue;
    const reply = earlierReplies.find(m => m.personaSlug === peer)?.content || '';
    const cited = new Set(reply.match(/https?:\/\/[^\s<>)\]]+/g) || []);
    const docs: ComparisonDocument[] = (KNOWLEDGE[peer] || []).filter(d => d.evidence === 'curated' || d.evidence === 'verified');
    const mentorName = normalizedWords(mentor.name);
    docs.push(...sharedNotes.filter(n => n.author && normalizedWords(n.author).includes(mentorName)));
    const linked = docs.filter(d => cited.has(d.url));
    const topical = docs.filter(d => d.topics?.some(topic => {
      const label = normalizedWords(topic);
      return label.trim().includes(' ') && focus.includes(label);
    }));
    // Prefer the cited original or a directly named topic such as “creator pay” over incidental words in the brief.
    const candidates = linked.length ? linked : topical.length ? topical : docs;
    const input = { ...query, focus, previous: reply.slice(0, 1200) || query.previous };
    const note: ComparisonDocument | undefined = linked.length === 1 ? linked[0] : retrieveKnowledge(candidates, input, Math.min(remaining, 2800))[0];
    if (!note) continue;
    const record: MentorComparisonSource = {
      mentor: mentor.name, collection: note.author ? 'shared research' : 'mentor library',
      title: note.title, url: note.url, evidence: EVIDENCE_LABEL[note.evidence], summary: note.summary,
      ...(note.author && { author: note.author }), ...(note.publishedAt && { publishedAt: note.publishedAt }),
      ...(note.excerpt && { excerpt: note.excerpt }), ...(note.limits && { limits: note.limits }),
    };
    const size = JSON.stringify(record).length + 1;
    if (size > remaining) continue;
    sources.push(record);
    remaining -= size;
  }
  return sources;
}

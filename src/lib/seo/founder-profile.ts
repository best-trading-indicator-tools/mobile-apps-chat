import baseline from '../../../content/research/mentor-quality-baseline.json';
import { EVIDENCE_LABEL, type KnowledgeSource } from '@/lib/knowledge';
import { FOUNDERS } from '@/data/founders.generated';
import { isReportAnalyst, personaExpertise, reportPublisher, type Founder } from '@/lib/founders';
import { truncate } from './site';

export type MentorDecision = { question: string; guidance: string; answerBoundary?: string; sourceUrl: string; sourceTitle: string };
type BaselineEntry = { slug: string; gaps?: string[]; decisions?: MentorDecision[] };

const ENTRIES = new Map((baseline.entries as BaselineEntry[]).map(entry => [entry.slug, entry]));

export function mentorDecisions(slug: string): MentorDecision[] {
  return ENTRIES.get(slug)?.decisions ?? [];
}

export type DatedDecision = MentorDecision & { publishedAt?: string; checkedAt?: string };

/**
 * The mentor's sourced decisions with their source's date, newest publication first (recency rule):
 * undated sources follow, with the date the source was last checked.
 */
export function datedDecisions(founder: Founder, max = 5): DatedDecision[] {
  const byUrl = new Map((founder.library ?? []).map(source => [source.url, source]));
  return mentorDecisions(founder.slug)
    .map(decision => ({ ...decision, publishedAt: byUrl.get(decision.sourceUrl)?.publishedAt, checkedAt: byUrl.get(decision.sourceUrl)?.checkedAt }))
    .sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
    .slice(0, max);
}

export function mentorEvidenceGaps(slug: string): string[] {
  return ENTRIES.get(slug)?.gaps ?? [];
}

/** A real, named person (not a report analyst or the independent App Review persona). */
export function isPersonProfile(founder: Founder): boolean {
  return founder.kind !== 'expert' && !isReportAnalyst(founder) && founder.specialty !== 'app-review';
}

export function appNames(founder: Founder, max = 2): string {
  const names = founder.apps.map(app => app.name).filter(Boolean).slice(0, max);
  return names.length > 1 ? names.slice(0, -1).join(', ') + ' & ' + names.at(-1) : names[0] ?? '';
}

export function profileSources(founder: Founder): KnowledgeSource[] {
  const library = founder.library ?? [];
  if (library.length) {
    return [...library].sort((a, b) => (b.publishedAt || b.checkedAt).localeCompare(a.publishedAt || a.checkedAt));
  }
  return founder.sources.map((source, i) => ({ id: String(i), title: source.title, url: source.url, type: source.type, evidence: 'reference', checkedAt: '' }));
}

export function lastChecked(founder: Founder): string | undefined {
  return (founder.library ?? []).map(source => source.checkedAt).filter(Boolean).sort().at(-1);
}

export function evidenceLabel(source: KnowledgeSource): string {
  return EVIDENCE_LABEL[source.evidence] ?? 'Source';
}

export function profileTitle(founder: Founder): string {
  if (!isPersonProfile(founder)) return `${founder.name}: AI Mentor for ${personaExpertise(founder).replace(/ · /g, ', ')}`;
  const apps = appNames(founder);
  return apps ? `${founder.name} (${apps}): Growth Playbook & AI Mentor` : `${founder.name}: Growth Playbook & AI Mentor`;
}

export function profileDescription(founder: Founder): string {
  const parts = [founder.bio.trim()];
  if (founder.mrr) parts.push(`Reported revenue: ${founder.mrr.label} (${founder.mrr.asOf}, self-reported).`);
  else if (founder.exit) parts.push(`Exit: ${founder.exit}.`);
  const sources = founder.library?.length || founder.sources.length;
  parts.push(`Ask an AI mentor built from ${sources} public sources.`);
  return truncate(parts.join(' '), 300);
}

export function profileFaq(founder: Founder): { question: string; answer: string }[] {
  const sources = founder.library?.length || founder.sources.length;
  const starters = founder.starters.slice(0, 4).map(s => `“${s}”`).join(', ');
  if (!isPersonProfile(founder)) {
    const publisher = reportPublisher(founder);
    if (founder.specialty === 'reddit') return [
      { question: `What is the ${founder.name}?`, answer: founder.bio },
      { question: `Is the ${founder.name} Matt Neves or affiliated with Reddit?`, answer: 'No. It is an independent AI expert on GimmeTheSauce built on Matt Neves’s public guide and reel about getting app users from Reddit. Matt Neves and Reddit do not write, review or endorse its answers, which are AI-generated and can be wrong.' },
      ...(starters ? [{ question: `What can I ask the ${founder.name}?`, answer: `For example: ${starters}.` }] : []),
    ];
    if (founder.specialty === 'mini-drama') return [
      { question: `What is the ${founder.name}?`, answer: founder.bio },
      { question: `Is the ${founder.name} one of the creators it cites, or affiliated with an AI video tool?`, answer: 'No. It is an independent AI expert on GimmeTheSauce built on public X posts by creators who teach AI mini-dramas, AI anime and story videos. Those creators and the tools they name do not write, review or endorse its answers, which are AI-generated and can be wrong.' },
      ...(starters ? [{ question: `What can I ask the ${founder.name}?`, answer: `For example: ${starters}.` }] : []),
    ];
    return [
      { question: `What is the ${founder.name}?`, answer: founder.bio },
      { question: `Is the ${founder.name} affiliated with ${publisher ?? 'the organization it studies'}?`, answer: publisher
        ? `No. It is an independent AI analyst on GimmeTheSauce that answers from ${publisher}’s published research. ${publisher} does not write or review its answers.`
        : 'No. It is an independent AI persona on GimmeTheSauce built from public documentation and research. Its answers are AI-generated and can be wrong.' },
      ...(starters ? [{ question: `What can I ask the ${founder.name}?`, answer: `For example: ${starters}.` }] : []),
    ];
  }
  const apps = founder.apps.map(app => app.note ? `${app.name} (${app.note})` : app.name).join(', ');
  return [
    { question: `Who is ${founder.name}?`, answer: founder.bio },
    ...(apps ? [{ question: `What has ${founder.name} built?`, answer: `${apps}.${founder.exit ? ` Exit: ${founder.exit}.` : ''}` }] : []),
    ...(founder.mrr ? [{ question: `How much revenue does ${founder.name} report?`, answer: `${founder.mrr.label}, as of ${founder.mrr.asOf}. This is a self-reported public figure${founder.mrr.source ? ' linked to its original source' : ''}, not audited revenue.${founder.revenueNote ? ' ' + founder.revenueNote : ''}` }] : []),
    { question: `Is the ${founder.name} AI mentor the real ${founder.name}?`, answer: `No. It is an AI persona built from ${sources} public sources such as ${founder.name}’s posts and interviews. GimmeTheSauce is not affiliated with or endorsed by ${founder.name}, and answers are AI-generated and can be wrong.` },
    ...(starters ? [{ question: `What can I ask ${founder.name}’s AI mentor?`, answer: `For example: ${starters}.` }] : []),
  ];
}

/** Mentors sharing the most tags or specialty, best match first. */
export function similarMentors(founder: Founder, max = 4): Founder[] {
  const tags = new Set(founder.tags);
  return FOUNDERS.filter(other => other.slug !== founder.slug)
    .map(other => ({ other, score: other.tags.filter(tag => tags.has(tag)).length * 2 + (other.specialty && other.specialty === founder.specialty ? 3 : 0) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.other.name.localeCompare(b.other.name))
    .slice(0, max)
    .map(item => item.other);
}

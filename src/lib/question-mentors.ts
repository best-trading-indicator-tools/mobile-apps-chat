import type { AppProfile } from './app-profile';
import type { Founder } from './founders';
import { instructionText } from './conversation-instructions';
import { detectProblemTopics, inferProblemProduct, recommendMentors } from './problem-brief';

export type QuestionMentor<T extends Pick<Founder, 'slug'> = Founder> = { persona: T; reason: string };

// Shortest draft worth matching: below this the topic guess is mostly noise.
const MIN_QUESTION_LENGTH = 12;

/** The question without @mentions, quoted text or links, which say nothing about the topic. */
export function questionText(text: string) {
  return instructionText(text).replace(/(^|[\s(,:;])@[\p{L}\p{N}_-]+/gu, '$1').replace(/\s+/g, ' ').trim();
}

/**
 * Free, local and instant: the same topic matcher as the /start quick match, applied to the
 * question being written, so the chat and the call can suggest who to invite without a model call.
 */
export function mentorsForQuestion<T extends Pick<Founder, 'slug'>>(text: string, roster: T[], excluded: string[], productType?: AppProfile['productType'], limit = 3): QuestionMentor<T>[] {
  const problem = questionText(text);
  if (problem.length < MIN_QUESTION_LENGTH) return [];
  const [main, related] = detectProblemTopics(problem);
  if (!main) return [];
  const matches = recommendMentors({ problem, topicId: main.id, secondaryTopicId: related?.id, team: true, product: inferProblemProduct(problem, productType ? { productType } : undefined), stage: '', outcome: '', constraints: '' }, roster);
  // Fill with the topic's other listed mentors when the host or current guests took a top spot.
  const backups = [...main.mentors, ...(related?.mentors || [])];
  return [...matches, ...backups]
    .filter((match, index, all) => !excluded.includes(match.slug) && all.findIndex(other => other.slug === match.slug) === index)
    .flatMap(match => { const persona = roster.find(p => p.slug === match.slug); return persona ? [{ persona, reason: match.reason }] : []; })
    .slice(0, limit);
}

/** In the homepage composer, report analysts are opt-in and each publisher gets at most one seat. */
export function homeMentorsForQuestion<T extends { slug: string; publisher?: string | null }>(text: string, roster: T[], limit: number) {
  const words = new Set(text.toLowerCase().match(/[\p{L}\p{N}]+/gu));
  const eligible = roster.filter(person => !person.publisher || words.has(person.publisher.toLowerCase()));
  const matches = mentorsForQuestion(text, eligible, [], undefined, Infinity);
  const publishers = new Set<string>();
  return matches.filter(({ persona }) => {
    if (!persona.publisher) return true;
    if (publishers.has(persona.publisher)) return false;
    publishers.add(persona.publisher);
    return true;
  }).slice(0, limit);
}

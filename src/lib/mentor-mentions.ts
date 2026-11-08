import { instructionText } from './conversation-instructions';
import type { Founder } from './founders';

export const DEFAULT_MENTOR_TEAM_SIZE = 3;
export const MAX_GUEST_MENTORS = 7;
const TOKEN = /(^|[\s(,:;])@([a-z0-9_][a-z0-9_-]*)/gi;

// Only a roster profile is an invitation. Sources and links to a specific saved chat stay ordinary links.
export function referredMentor(href: string | undefined, roster: Founder[]): Founder | undefined {
  const slug = href?.match(/^(?:https:\/\/(?:www\.)?gimmethesauce\.com)?\/chat\/([a-z0-9-]+)\/?$/)?.[1];
  return slug ? roster.find(persona => persona.slug === slug) : undefined;
}

export function mentionedMentors(text: string, roster: Founder[], hostSlug: string): Founder[] {
  const found: Founder[] = [];
  const invitations = instructionText(text).replace(/\b(?:except|sauf|without|sans|(?:do not|don['’]t) (?:ask|invite|include))\s+@[\w-]+(?:(?:,\s*| (?:and|et) )@[\w-]+)*/gi, ' ');
  for (const match of invitations.matchAll(TOKEN)) {
    const token = match[2].toLowerCase();
    const persona = roster.find(p => p.slug === token || p.handle?.toLowerCase() === token);
    if (persona && persona.slug !== hostSlug && !found.some(p => p.slug === persona.slug)) found.push(persona);
  }
  return found;
}

export function conversationMentors(text: string, roster: Founder[], hostSlug: string, savedSlugs: string[] = []): Founder[] {
  const saved = savedSlugs.flatMap(slug => roster.find(p => p.slug === slug && slug !== hostSlug) ?? []);
  return [...saved, ...mentionedMentors(text, roster, hostSlug)].filter((p, i, all) => all.findIndex(other => other.slug === p.slug) === i);
}

export function mentionAtCaret(text: string, caret: number) {
  const match = /(^|[\s(,:;])@([\p{L}\p{N}_-]*)$/u.exec(text.slice(0, caret));
  return match ? { start: caret - match[2].length - 1, end: caret, query: match[2] } : null;
}

export function removeMention(text: string, persona: Founder) {
  return text.replace(TOKEN, (whole, prefix: string, token: string) =>
    [persona.slug, persona.handle?.toLowerCase()].includes(token.toLowerCase()) ? prefix : whole).replace(/ {2,}/g, ' ').trimStart();
}

export function mentorMatches(roster: Founder[], query: string, excluded: string[]): Founder[] {
  const term = query.toLocaleLowerCase();
  const score = (p: Founder) => {
    if (!term) return 1;
    const names = [p.name, p.slug, p.handle || ''].map(value => value.toLocaleLowerCase());
    if (names.some(value => value.startsWith(term))) return 3;
    if (names.some(value => value.includes(term))) return 2;
    return [...p.tags, ...p.apps.map(app => app.name)].some(value => value.toLocaleLowerCase().includes(term)) ? 1 : 0;
  };
  return roster.filter(p => !excluded.includes(p.slug) && score(p) > 0).sort((a, b) => score(b) - score(a)).slice(0, 8);
}

import "server-only";
import roster from "../../../content/roster.json";
import baseline from "../../../content/research/mentor-quality-baseline.json";
import type { CheckinMentor } from "./message";

const people = new Map(roster.map((person) => [person.slug, { slug: person.slug, name: person.name }]));
type Decision = { question?: string; guidance?: string; answerBoundary?: string; sourceUrl?: string; sourceTitle?: string };
const decisions = new Map<string, Decision[]>(
  (baseline.entries as { slug: string; decisions?: Decision[] }[]).map((entry) => [entry.slug, entry.decisions || []]),
);
/** Canonical roster names: a removed persona is never revived by an old check-in row. */
export const checkinMentor = (slug: string): CheckinMentor | undefined => people.get(slug);
export const mentorDecisions = (slug: string) => decisions.get(slug) || [];
export const knownMentor = (slug: string) => people.has(slug);

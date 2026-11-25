import type { ChatTurn } from './chat-types';

export type ReplyEffort = 'low' | 'medium';

// Words that usually mean a plan, a comparison, a calculation or a decision: worth more reasoning.
const COMPLEX_TERMS = [
  'plan', 'planning', 'roadmap', 'strategy', 'strategies', 'stratégie', 'stratégies',
  'compare', 'comparing', 'comparison', 'comparer', 'comparaison', 'versus', 'vs',
  'calculate', 'calculation', 'calcul', 'calculer', 'budget', 'forecast', 'projection', 'projections',
  'step by step', 'step-by-step', 'étape par étape', 'pricing', 'tarif', 'tarifs', 'tarification',
  'break even', 'break-even', 'ltv', 'cac', 'roas', 'arpu', 'unit economics', 'funnel', 'tunnel',
  'audit', 'trade-off', 'trade-offs', 'tradeoff', 'tradeoffs', 'pros and cons', 'avantages et inconvénients',
  'should i', 'dois-je', 'devrais-je', 'est-ce que je devrais',
];
const COMPLEX = new RegExp(`(?<![\\p{L}\\d])(?:${COMPLEX_TERMS.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[ -]/g, '[ -]')).join('|')})(?![\\p{L}\\d])`, 'iu');

/** A long, multi-part, number-heavy or planning question deserves more reasoning than a quick reaction. */
export function complexQuestion(text: string) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const questions = (text.match(/\?/g) || []).length;
  const numbers = (text.match(/\d+(?:[.,]\d+)*/g) || []).length;
  return words >= 80 || questions >= 2 || numbers >= 3 || COMPLEX.test(text);
}

export function hasMedia(messages: Pick<ChatTurn, 'images' | 'video'>[]) {
  return messages.some(m => !!m.images?.length || !!m.video);
}

/**
 * Reasoning effort for one mentor reply, chosen from the question itself.
 * Pictures and video are always read at medium effort or more (David, 25 November 2026).
 * Calls otherwise stay at low effort so the mentor answers without a long pause.
 */
export function replyEffort({ modeEffort, messages, voice }: { modeEffort: ReplyEffort; messages: Pick<ChatTurn, 'role' | 'content' | 'images' | 'video'>[]; voice: boolean }): ReplyEffort {
  if (hasMedia(messages)) return 'medium';
  if (voice) return 'low';
  if (modeEffort === 'medium') return 'medium';
  const question = messages.findLast(m => m.role === 'user')?.content ?? '';
  return complexQuestion(question) ? 'medium' : 'low';
}

/** The second, model-written review pass only runs where it earns its extra wait. */
export function alwaysReview(effort: ReplyEffort, voice: boolean) {
  return voice || effort === 'medium';
}

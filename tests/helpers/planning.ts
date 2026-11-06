import type { PlanningReview } from '../../src/lib/planning-review';
export const emptyPlanningReview = (answer: string): PlanningReview => ({ quantities: [], allocations: [], comparisons: [], decisions: [], timing: [], assumptions: [], constraints: [], answer });
export function fivePayerReview(answer: string) {
  return JSON.stringify({ ...emptyPlanningReview(answer), quantities: [{ id: 'paid', label: 'people paid', unit: 'people', value: 5, basis: 'user', evidence: { turn: 'turn-0', quote: 'exactly five people paid' } }], constraints: [{ evidence: { turn: 'turn-0', quote: 'exactly five people paid and no new recruitment' }, answerQuote: 'five' }] });
}

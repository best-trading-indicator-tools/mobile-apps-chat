export const PLANNING_GUIDANCE = `PLANNING CONSISTENCY
Separate user facts, earlier assistant proposals, new proposals and unknowns. A subgroup is not the whole population: preserve each count's eligibility, unit and denominator. Distinguish requested work from feasible commitments; explain any shortfall and the constraint that must change. Carry resources through dependencies; do not spend or allocate them twice. Use actual downstream counts or conditional rules instead of inventing recruitment. A follow-up changes only the facts it explicitly changes. Preserve other constraints and distinguish revised advice from observed results. Make decision rules cover every boundary and insufficient-data outcome. Measure from each participant's actual start; extend observation explicitly when it cannot fit the deadline. Keep unknown billing cadence, capacity and causal explanations conditional. State essential assumptions beside the action they qualify, in the requested format.`;

export function needsPlanningReview(question: string) {
  return /\b(?:plan|roadmap|schedule|sequence|protocol|rollout|thresholds?|denominators?|participants?|capacity|allocation|allocate|budget|experiment|repeat.use|deadlines?)\b/i.test(question);
}


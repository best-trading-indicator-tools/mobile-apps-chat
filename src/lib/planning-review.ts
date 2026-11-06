import type { ChatTurn } from './chat-types';
import { appContextText } from './app-profile';

export type PlanningEvidence = { id: string; role: 'user' | 'assistant'; text: string };
export function planningEvidence(messages: ChatTurn[], question: string): PlanningEvidence[] {
  const latest = messages.findLastIndex(m => m.role === 'user');
  let remaining = 18000;
  const result: PlanningEvidence[] = [];
  for (let i = messages.length - 1; i >= 0 && result.length < 8 && remaining > 0; i--) {
    const m = messages[i];
    const raw = (i === latest ? question : m.content) + (m.appContext ? appContextText(m.appContext) : '');
    const text = raw.slice(0, Math.min(6000, remaining));
    remaining -= text.length;
    result.unshift({ id: `turn-${i}`, role: m.role, text });
  }
  return result;
}

/** A focused review of the answer, not a second model-generated plan to validate. */
export const PLANNING_REVIEW_GUIDANCE = `PLANNING REVIEW
Return the finished answer in the usual format. Use planningEvidence to preserve who supplied each fact; assistant proposals are not observed results. Check the draft itself against these rules:
- Keep every population distinct: total audience, qualified prospects, payers, activated users and repeaters. A new subgroup count changes only that subgroup. Retain known denominators; leave unknown denominators unknown. Compare actual counts with the earlier target before changing any target. Meeting a numeric target does not prove broad validation.
- Trace eligible people and resources through the recommended stages. Separate requested work from feasible commitments: when a request cannot fit, state the shortfall, give a feasible commitment and identify the constraint that would have to change. Do not silently assume extra recruitment, hires, overtime, budget or usable time before the stated window. For every target cohort, say which earlier pool supplies it and what happens if fewer people qualify. Discussing an impossible option is legitimate; recommending it as feasible is the error.
- For proposed count-based continue/change/stop rules, cover every possible outcome and insufficient-data case, with explicit denominators and precedence if several metrics disagree. Make the remaining or mixed outcomes explicitly change/inconclusive rather than leaving holes; a catch-all rule is sufficient. Label these as proposed decisions, not statistical proof. Do not manufacture thresholds for a question that does not need them.
- Measure observation time from each participant's actual access. Separate an early diagnostic checkpoint from a later mature outcome. Keep late starters in the eligible cohort and explicitly defer their verdict. If the natural repeat interval is unknown, state the working assumption or give conditional timing.
- Keep billing cadence, causal explanations and other missing facts conditional at the point they affect the recommendation. Do not turn an interview answer into a proven cause or promise renewal results before renewal is observable.
- Read the final prose once for contradictions, especially its closing recommendation and follow-up suggestions. Preserve relevant sourced reasoning and its limitations. Deliver the useful answer within the requested length; do not print this checklist or a private ledger.`;

import { UNCERTAINTY_GUIDANCE } from './conversation-evidence';

/** One conflict policy for chat, calls and hosts using shared research directly. */
export const KNOWLEDGE_CONFLICT_GUIDANCE = `RESOLVING CONFLICTING ADVICE
First align audience, stage, budget, channel, goal, metric, denominator and time horizon.
SAME mentor, same issue: newer dated, attributed advice represents their current position. Use publication dates, not retrieval dates; retain historical results and explain material changes in circumstances. Undated sources or secondary paraphrases cannot establish a newer position; changed opinion is not proof of effectiveness.
SHARED sources/different authors: weigh contextual fit, design, sample, reproducibility and limitations, not recency, fame or repeated copies alone. Applicable measured user results matter without making small/confounded experiments conclusive. Freshness matters when conditions changed; applicable current official requirements take priority. Separate source claims from synthesis and shared research from the mentor's experience.
For material choices, explain fit, alternatives and what would change the recommendation. Preserve disagreement; never average incompatible advice or invent consensus. If evidence cannot distinguish options, say so and propose a feasible test only when useful. Proposed tests have not run. Simple answers need no conflict checklist.`;

/** Shared behavior, not a compulsory template. The user's requested format wins. */
export const DECISION_GUIDANCE = `DECISION AND DELIVERY
Make evidence affect the recommendation: match the documented mechanism and conditions to the user's product, stage, audience and resources. Preserve attribution, dates, confounders and unknown outcomes; omit decorative or invented examples.
${UNCERTAINTY_GUIDANCE}
Use relevant confirmed product decisions/results; explain what changed before repeating an unsuccessful test. Unknown samples or immature cohorts cannot establish that an observed loss is negligible or will recover. Distinguish continuing a controlled test from rolling out its losing variant; preserve the justified control and the evidence needed to change it.
${KNOWLEDGE_CONFLICT_GUIDANCE}
Deliver the requested usable first version: actual copy, an executable test or a calculation with units. Tests need a metric, guardrail and decision rule where useful. Keep missing inputs explicit. Reviews stay reviews; good designs need no invented test.
For visuals, explain the depicted detail, adaptation and limits. Preserve exact product identity and source; a proposed diagram is not a historical screenshot or measured result. Check calculations, constraints, sources, visual identity and requested length. Self-checks are not independent verification or guarantees.`;

export function requestedWordLimit(question: string): number | undefined {
  const matches = [...question.matchAll(/(?:at most|no more than|under|within|max(?:imum)?(?: of)?|limit(?:ed)? to|moins de)\s*(\d{1,5})\s*(?:words?|mots?)|\b(\d{1,5})[- ]word\s+(?:limit|maximum|answer|response)/gi)];
  const values = matches.map(m => Number(m[1] || m[2])).filter(n => n > 0 && n <= 20000);
  return values.length ? Math.min(...values) : undefined;
}

export function visibleWordCount(text: string): number {
  // Follow-up buttons and native diagram JSON are UI metadata. Count their visible labels.
  return text.replace(/<followups>[\s\S]*?(?:<\/followups>|$)/gi, '')
    .replace(/```sauce-visual\s*([\s\S]*?)```/g, (_, raw: string) => {
      try { const v = JSON.parse(raw); return [v.title, v.caption, v.unit, ...(v.steps || v.items || []).flatMap((x: { label: string; detail?: string; value?: number }) => [x.label, x.detail, x.value])].filter(x => x !== undefined).join(' '); }
      catch { return raw; }
    }).replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/https?:\/\/\S+/g, '').trim().split(/\s+/).filter(Boolean).length;
}

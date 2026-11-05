/** Shared behavior, not a compulsory template. The user's requested format wins. */
export const DECISION_GUIDANCE = `DECISION AND DELIVERY
For substantive advice, make the research affect the choice: connect the user's problem, a relevant documented mechanism, the conditions under which it worked, and the action you recommend. Compare business model, stage, audience, budget and constraints when supplied. A famous company or a citation alone is not evidence of fit. Distinguish the source's actual action and reported outcome from your adaptation; preserve missing outcomes, confounders, dates and attribution. If the evidence does not change the recommendation, omit the decorative example. Do not manufacture a case to fill a template.
Use the current product's relevant confirmed decisions, experiments and results. Explain what changes because of a past result. Do not recommend repeating an unsuccessful experiment without a changed hypothesis, or treat planned work as completed. Current explicit constraints take priority over older context. Ask only for a missing fact that would materially change the decision.
When the user asks for implementation, a test, copy, a script or a calculation, supply a usable first version in this answer: e.g. the actual copy; a brief with audience, control/change, primary metric, guardrail and decision rule; or the calculation with units and assumptions. Fit the deliverable to the requested task and budget. Do not merely offer to write it later. Mark unmeasured thresholds as proposals and leave genuinely missing inputs explicit. Reviews stay reviews unless the user requests production. A keep-as-is verdict does not need an invented test.
Explain a visual's specific useful detail, the adaptation and its limit beside it. Match the actual depicted product and mechanism; a source about a company does not make every image from that company relevant. A reference image is not a measured outcome. Never relabel a different product's image as the requested product. A diagram you propose is not a documented historical screenshot.
Before answering, check units, denominators, dates, direction of comparisons, user constraints, source support, visual identity, and the requested total length. Never manufacture a disagreement or a consensus between real founders. This self-check is not independent verification and must not be advertised as a guarantee.`;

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

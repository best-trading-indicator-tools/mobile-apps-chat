/** The audit proposes exact, local edits. No generated text is executed. */
export type ClaimCorrection = { quote: string; reason: string; replacement: string };
export class InvalidClaimAuditError extends Error {
  constructor(readonly issue: string) { super('Invalid claim audit.'); this.name = 'InvalidClaimAuditError'; }
}

export function applyClaimAudit(draft: string, response: string): { text: string; corrections: number } {
  let value: unknown;
  try { value = JSON.parse(response.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/, '$1')); }
  catch { throw new InvalidClaimAuditError('Return one JSON object with an issues array, not a rewritten answer.'); }
  if (!value || typeof value !== 'object' || !('issues' in value) || !Array.isArray(value.issues) || value.issues.length > 16) {
    throw new InvalidClaimAuditError('Return {"issues": [...]} with at most 16 local corrections; [] means the entire draft was checked.');
  }
  const edits = value.issues.map((item: unknown) => {
    if (!item || typeof item !== 'object' || !('quote' in item) || !('reason' in item) || !('replacement' in item)
      || typeof item.quote !== 'string' || !item.quote.trim() || item.quote.length > 16000
      || typeof item.reason !== 'string' || !item.reason.trim() || item.reason.length > 2000
      || typeof item.replacement !== 'string' || item.replacement.length > 16000 || item.replacement === item.quote) {
      throw new InvalidClaimAuditError('Each issue needs a nonempty exact quote, a short reason and a different replacement (or an empty replacement to remove it).');
    }
    const start = draft.indexOf(item.quote);
    if (start < 0 || draft.indexOf(item.quote, start + 1) >= 0) {
      throw new InvalidClaimAuditError('An issue quote was absent or ambiguous. Copy a unique exact passage from the current draft, including Markdown and punctuation.');
    }
    return { start, end: start + item.quote.length, replacement: item.replacement };
  }).sort((a, b) => a.start - b.start);
  for (let i = 1; i < edits.length; i++) if (edits[i].start < edits[i - 1].end) {
    throw new InvalidClaimAuditError('Corrections overlap. Combine overlapping passages into one exact quote and replacement.');
  }
  let text = draft;
  for (const edit of edits.toReversed()) text = text.slice(0, edit.start) + edit.replacement + text.slice(edit.end);
  return { text, corrections: edits.length };
}

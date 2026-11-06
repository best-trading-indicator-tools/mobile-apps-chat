/** Exact edits plus complete passage coverage; semantic judgment remains model-based. */
export type ClaimCorrection = { quote: string; reason: string; replacement: string };
export class InvalidClaimAuditError extends Error {
  constructor(readonly issue: string) { super('Invalid claim audit.'); this.name = 'InvalidClaimAuditError'; }
}

export function claimAuditPassages(draft: string) {
  const starts = [0, ...draft.matchAll(/\n\s*\n/g)].map((entry) => typeof entry === 'number' ? entry : entry.index! + entry[0].length).filter(start => start < draft.length);
  const stride = Math.max(1, Math.ceil(starts.length / 64));
  return starts.filter((_, i) => i % stride === 0).map((start, id, boundaries) => ({ id, text: draft.slice(start, boundaries[id + 1] ?? draft.length) }));
}

export function applyClaimAudit(draft: string, response: string): { text: string; corrections: number } {
  let value: unknown;
  try { value = JSON.parse(response.trim().replace(/^```(?:json)?\s*\n([\s\S]*?)\n```$/, '$1')); }
  catch { throw new InvalidClaimAuditError('Return one JSON object with a passages array, not a rewritten answer.'); }
  const passages = claimAuditPassages(draft);
  if (!value || typeof value !== 'object' || !('passages' in value) || !Array.isArray(value.passages) || value.passages.length !== passages.length) {
    throw new InvalidClaimAuditError('Review every supplied passage exactly once in {"passages":[{"id":0,"basis":"short evidence basis","issues":[]},...]}. Do not omit clean passages.');
  }
  const seen = new Set<number>();
  const issues: unknown[] = [];
  for (const entry of value.passages) {
    if (!entry || typeof entry !== 'object' || !Number.isInteger(entry.id) || !passages[entry.id] || seen.has(entry.id)
      || typeof entry.basis !== 'string' || !entry.basis.trim() || entry.basis.length > 2000 || !Array.isArray(entry.issues)) {
      throw new InvalidClaimAuditError('Each passage needs its unique supplied numeric id, a short nonempty evidence basis and an issues array (empty only when sound).');
    }
    seen.add(entry.id); issues.push(...entry.issues);
  }
  if (issues.length > 32) throw new InvalidClaimAuditError('Combine related corrections into at most 32 non-overlapping edits.');
  const edits = issues.map((item: unknown) => {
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

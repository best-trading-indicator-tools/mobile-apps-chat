// Only fixed labels reach the UI. Findings, drafts and provider details stay private.
export type AnswerCheckKind = 'arithmetic' | 'source' | 'media' | 'diagram' | 'uncertainty';
const CHECK_LABELS: Record<AnswerCheckKind, string> = {
  arithmetic: 'inconsistent calculations',
  source: 'claims or links without supporting sources',
  media: 'images without a supplied source',
  diagram: 'a diagram that could not be displayed',
  uncertainty: 'a test conclusion that does not address sample size or uncertainty',
};

export class AnswerCheckError extends Error {
  readonly kinds: readonly AnswerCheckKind[];
  constructor(kinds: readonly AnswerCheckKind[]) {
    super('Answer checks could not be resolved.');
    this.name = 'AnswerCheckError';
    this.kinds = Object.freeze([...new Set(kinds)].filter(kind => Object.hasOwn(CHECK_LABELS, kind)));
  }
}

export function answerCheckMessage(error: AnswerCheckError) {
  const labels = error.kinds.map(kind => CHECK_LABELS[kind]);
  const reason = labels.length > 1 ? `${labels.slice(0, -1).join(', ')} and ${labels.at(-1)}` : labels[0];
  return reason ? `The answer still contains ${reason} after an automatic correction attempt. Please try again.`
    : 'The answer could not be corrected automatically. Please try again.';
}

export type AnswerGenerationFailure = 'empty' | 'too_large' | 'review' | 'blocked' | 'incomplete';
export class AnswerGenerationError extends Error {
  constructor(readonly kind: AnswerGenerationFailure) { super('Answer generation failed.'); this.name = 'AnswerGenerationError'; }
}
export function answerGenerationMessage(error: AnswerGenerationError) {
  return {
    empty: 'The model returned no usable answer. Please try again or choose another model in Settings.',
    too_large: 'The model produced more text than the app can process. Try asking for one part at a time.',
    review: 'The answer could not be reviewed because the model request failed. Please try again.',
    incomplete: 'The model stopped before completing the answer. Please try again or ask for one part at a time.',
    blocked: 'The provider declined this request. Try rephrasing it.',
  }[error.kind];
}

export type AnswerNotice = 'length' | 'visual' | 'review';
export const ANSWER_NOTICES: Record<AnswerNotice, string> = {
  review: 'This concise reply has not had the extra review.',
  length: 'This answer exceeds the requested word limit.',
  visual: 'An unsupported visual was omitted; the written answer is still available.',
};

export function cleanAnswerNotices(value: unknown): AnswerNotice[] {
  return Array.isArray(value) ? [...new Set(value.filter((v): v is AnswerNotice => v === 'length' || v === 'visual' || v === 'review'))] : [];
}

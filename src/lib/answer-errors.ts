/** A fixed, safe message. Never accept model text, provider errors or source data. */
export class AnswerCheckError extends Error {
  constructor() {
    super('The answer did not pass its length, calculation or source checks. Please retry; no unchecked draft was displayed.');
    this.name = 'AnswerCheckError';
  }
}

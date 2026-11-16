// Client-safe Growth IQ metadata. Questions and the answer key live in questions.ts (server only).

export const TRACKS = {
  paywalls: { id: 'paywalls', name: 'Paywalls & pricing', level: 'Foundations', blurb: 'Conversion, plan mix, pre-selected plans and trial length.', pass: 0.7, playbook: 'paywalls' },
  subscriptions: { id: 'subscriptions', name: 'Trials & retention', level: 'Practitioner', blurb: 'Trial conversion, cancellations, LTV and discounts.', pass: 0.7, playbook: 'subscriptions' },
  acquisition: { id: 'acquisition', name: 'Paid acquisition', level: 'Specialist', blurb: 'Meta CPM, installs, hooks, placements and ROAS.', pass: 0.7, playbook: 'paid-acquisition' },
} as const;
export type TrackId = keyof typeof TRACKS;
export const TRACK_IDS = Object.keys(TRACKS) as TrackId[];
export const isTrack = (v: unknown): v is TrackId => typeof v === 'string' && v in TRACKS;

/** A public handle: 3–20 lowercase letters, digits or underscores, not impersonating Sauce or a brand. */
export const HANDLE = /^[a-z0-9_]{3,20}$/;
const RESERVED = /sauce|gimme|admin|adapty|apple|google|official|support|moderator|anthropic|openai/;
const BLOCKED = /fuck|shit|cunt|nigg|fag|bitch|whore|slut|rape|nazi|hitler|porn|sex|dick|cock|pussy|penis|vagina|butt|anal|cum|nude|kill/;
export function handleProblem(handle: string): string | null {
  if (!HANDLE.test(handle)) return 'Use 3 to 20 lowercase letters, numbers or underscores.';
  if (RESERVED.test(handle)) return 'That handle is reserved. Pick another.';
  if (BLOCKED.test(handle)) return 'Pick a handle without offensive words.';
  return null;
}

export function rankTitle(score: number, total: number) {
  const r = score / total;
  return r === 1 ? 'Perfect score' : r >= 0.9 ? 'Sharp' : r >= 0.7 ? 'Certified' : r >= 0.5 ? 'Getting there' : 'Keep learning';
}

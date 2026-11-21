// Shared by the free App Store and Paywall roasts (server pipelines and their pages).
export type RoastKind = 'app-store' | 'paywall';
export type RoastSourceRef = { id: string; title: string; url: string; who: string; date?: string };
/** One criterion measured against the reference set. `score` is 0–10; `info` rows are not scored.
 * Numeric rows are ahead/even/behind; yes/no patterns match, split or differ from the top apps. */
export type RoastComparison = { id: string; label: string; you: string; peers: string; verdict: 'ahead' | 'even' | 'behind' | 'match' | 'split' | 'differs' | 'info'; score?: number };
export type RoastSection = { id: string; title: string; score: number; roast: string; fix: string; sources: string[] };
export type RoastSlot = { slot: number; headline: string; verdict: 'keep' | 'tweak' | 'replace'; reason: string };
export type RoastPeer = { name: string; image: string; width: number; height: number; caption: string; facts: string[]; href?: string; closest?: boolean };
export type RoastResult = {
  kind: RoastKind;
  id: string;
  score: number;
  scoreParts: { evidence: number; review: number };
  verdict: string;
  leak: { issue: string; why: string; fix: string };
  sections: RoastSection[];
  comparisons: RoastComparison[];
  slots: RoastSlot[];
  peers: RoastPeer[];
  peerSet: { label: string; count: number; credit: string; url: string; checkedAt: string };
  actions: { fixNow: string; testNext: string; ignore: string };
  sources: RoastSourceRef[];
  mentors: string[];
  subject: { name: string; detail: string; icon?: string; url?: string };
  /** The roasted screens in order (App Store screenshots; paywall steps stay in the browser). */
  shots: string[];
  chatBrief: string;
  checkedAt: string;
};
export type RoastError = { error: string; status: number };

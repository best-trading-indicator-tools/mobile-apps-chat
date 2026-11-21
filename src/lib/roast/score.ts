// Pure comparison math for the free roasts. No I/O, so tests can pin every verdict.
import type { RoastComparison, RoastSection } from './types';

export const clamp10 = (n: number) => Math.max(0, Math.min(10, Math.round(n * 10) / 10));
export function median(values: number[]): number | null {
  const v = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}
const pct = (count: number, total: number) => `${count} of ${total}`;

/**
 * A yes/no pattern against a reference set. Matching a strong majority (≥ 65%) scores 10,
 * going against it scores 3; when the set is split, either choice is defensible (7).
 */
export function patternRow(id: string, label: string, you: boolean, count: number, total: number, wording: { yes: string; no: string }): RoastComparison {
  const share = total ? count / total : 0;
  const majority = share >= 0.65 ? true : share <= 0.35 ? false : null;
  const score = majority === null ? 7 : majority === you ? 10 : 3;
  return { id, label, you: you ? wording.yes : wording.no, peers: pct(count, total), verdict: majority === null ? 'split' : majority === you ? 'match' : 'differs', score };
}

/** A count where more is better up to the reference median (screenshots, characters used). */
export function towardMedianRow(id: string, label: string, you: number, peers: number[], unit: string, floor = 1): RoastComparison {
  const m = median(peers) ?? 0;
  const target = Math.max(m, floor);
  const score = clamp10(10 * Math.min(1, you / target));
  return { id, label, you: `${you} ${unit}`, peers: `median ${Math.round(m * 10) / 10} ${unit}`, verdict: you >= m ? 'ahead' : score >= 7 ? 'even' : 'behind', score };
}

/** Where `you` ranks inside the reference values (log scale for counts like ratings). */
export function rankRow(id: string, label: string, you: number, peers: number[], format: (n: number) => string, log = false): RoastComparison {
  const f = (n: number) => log ? Math.log10(Math.max(1, n)) : n;
  const values = peers.filter(Number.isFinite);
  const below = values.filter(v => f(v) < f(you)).length + 0.5 * values.filter(v => f(v) === f(you)).length;
  const share = values.length ? below / values.length : 0.5;
  const m = median(values);
  return { id, label, you: format(you), peers: m === null ? 'no data' : `median ${format(m)}`, verdict: share >= 0.5 ? 'ahead' : share >= 0.25 ? 'even' : 'behind', score: clamp10(3 + 7 * share) };
}

export const infoRow = (id: string, label: string, you: string, peers: string): RoastComparison => ({ id, label, you, peers, verdict: 'info' });

/**
 * Sauce Score out of 100: half from the measured comparisons, half from the review of the
 * creative. Either half alone carries the score when the other has nothing to grade.
 */
export function sauceScore(comparisons: RoastComparison[], sections: RoastSection[]) {
  const scored = comparisons.filter(c => typeof c.score === 'number').map(c => c.score!);
  const evidence = scored.length ? scored.reduce((a, b) => a + b, 0) / scored.length : null;
  const review = sections.length ? sections.reduce((a, s) => a + s.score, 0) / sections.length : null;
  const parts = { evidence: Math.round((evidence ?? review ?? 0) * 10), review: Math.round((review ?? evidence ?? 0) * 10) };
  return { score: Math.round((parts.evidence + parts.review) / 2), parts };
}

export const formatCount = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}K` : String(Math.round(n));
export const daysSince = (iso: string | undefined, now = Date.now()) => iso && Number.isFinite(Date.parse(iso)) ? Math.max(0, Math.floor((now - Date.parse(iso)) / 86_400_000)) : null;

/** Title carries a keyword descriptor after the brand ("Cal AI - Calorie Tracker"). */
export const hasDescriptor = (title: string) => /\s[-–—:|]\s|:\s/.test(title) && title.trim().length > 12;

import type { HistoryMessage } from './chat-history';

export const SPONSOR_STORAGE_KEY = 'sauce.sponsor-frequency.v1';
export const HOUSE_SPONSOR_ID = 'sauce-founding-sponsors';
export const FIRST_SPONSOR_ROUND = 6;
export const SPONSOR_ROUND_GAP = 10;
export const SPONSOR_TIME_GAP = 20 * 60 * 1000;
export const SPONSOR_DAY = 24 * 60 * 60 * 1000;
export const MAX_SPONSORS_PER_DAY = 2;

type Progress = { count: number; updatedAt: number };
export type SponsorLedger = {
  version: 1;
  rounds: number;
  progress: Record<string, Progress>;
  placements: { brand: string; at: number; round: number }[];
};
export function emptySponsorLedger(): SponsorLedger {
  return { version: 1, rounds: 0, progress: {}, placements: [] };
}
const count = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;

/** Invalid or unavailable storage suppresses placements instead of bypassing caps. */
export function readSponsorLedger(raw: string | null): SponsorLedger | null {
  if (raw === null) return emptySponsorLedger();
  try {
    const s = JSON.parse(raw) as SponsorLedger;
    if (s.version !== 1 || !count(s.rounds) || !s.progress || typeof s.progress !== 'object' || Array.isArray(s.progress) || !Array.isArray(s.placements)) return null;
    if (Object.keys(s.progress).length > 64 || s.placements.length > 10) return null;
    if (!Object.entries(s.progress).every(([key, p]) => key.startsWith('chat:') && key.length <= 200 && p && count(p.count) && count(p.updatedAt))) return null;
    if (!s.placements.every(p => p && typeof p.brand === 'string' && p.brand.length <= 100 && count(p.at) && count(p.round) && p.round <= s.rounds)) return null;
    return s;
  } catch { return null; }
}

/** A user turn plus all its finished replies counts once, regardless of mentor count. */
export function completedSponsorRounds(messages: readonly HistoryMessage[]): number {
  let rounds = 0, hasUser = false, replies: HistoryMessage[] = [];
  const finish = () => {
    if (hasUser && replies.length && replies.every(m => m.content.trim() && (!m.replyStatus || m.replyStatus === 'complete'))) rounds++;
  };
  for (const message of messages) {
    if (message.role === 'user') { finish(); hasUser = true; replies = []; }
    else if (hasUser) replies.push(message);
  }
  finish();
  return rounds;
}

/** Initial saved history is a baseline; only newly completed rounds advance the counter. */
export function recordSponsorProgress(s: SponsorLedger, key: string, baseline: number, completed: number, now: number): number {
  if (!key.startsWith('chat:') || key.length > 200 || !count(baseline) || !count(completed) || !count(now)) return 0;
  const previous = Math.max(s.progress[key]?.count ?? baseline, baseline);
  const added = Math.max(0, completed - previous);
  s.rounds += added;
  s.progress[key] = { count: Math.max(previous, completed), updatedAt: now };
  s.progress = Object.fromEntries(Object.entries(s.progress).sort((a, b) => b[1].updatedAt - a[1].updatedAt).slice(0, 64));
  return added;
}

export function canShowSponsor(s: SponsorLedger, brand: string, now: number): boolean {
  if (!brand || s.rounds < FIRST_SPONSOR_ROUND || !count(now)) return false;
  // A clock moving backwards must not reset a frequency limit.
  if (s.placements.some(p => p.at > now)) return false;
  const recent = s.placements.filter(p => now - p.at < SPONSOR_DAY);
  if (recent.length >= MAX_SPONSORS_PER_DAY || recent.some(p => p.brand === brand)) return false;
  const last = s.placements.at(-1);
  return !last || (s.rounds - last.round >= SPONSOR_ROUND_GAP && now - last.at >= SPONSOR_TIME_GAP);
}

export function claimSponsor(s: SponsorLedger, brand: string, now: number): boolean {
  if (!canShowSponsor(s, brand, now)) return false;
  s.placements = [...s.placements.filter(p => now - p.at < SPONSOR_DAY), { brand, at: now, round: s.rounds }];
  return true;
}

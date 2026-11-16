import 'server-only';
import { createHash } from 'node:crypto';
import { del, list, put } from '@vercel/blob';
import { TRACK_IDS, isTrack, type TrackId } from './tracks';

// One private blob per player and track, holding only that player's best score. The path carries
// the score and handle, so the board is built from one listing without reading every file, and
// two submissions never write the same file.

const ROOT = 'growth-iq/v1/';
export const playerId = (userId: string) => createHash('sha256').update('sauce/growth-iq/v1/' + userId).digest('hex').slice(0, 16);
const ENTRY = /^growth-iq\/v1\/([a-z]+)\/([a-f0-9]{16})\/(\d+)-(\d+)-([a-z0-9_]{3,20})\.json$/;

export type Entry = { track: TrackId; player: string; score: number; total: number; handle: string; at: string; path: string };

function parse(pathname: string, uploadedAt: Date): Entry | null {
  const m = pathname.match(ENTRY);
  if (!m || !isTrack(m[1])) return null;
  return { track: m[1], player: m[2], score: +m[3], total: +m[4], handle: m[5], at: uploadedAt.toISOString(), path: pathname };
}

async function entries(prefix: string): Promise<Entry[]> {
  const out: Entry[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 20; page++) {
    const res = await list({ prefix, cursor, limit: 1000, abortSignal: AbortSignal.timeout(8000) });
    for (const b of res.blobs) { const e = parse(b.pathname, b.uploadedAt); if (e) out.push(e); }
    if (!res.hasMore) break;
    cursor = res.cursor;
  }
  return out;
}

/** Keep the better of the stored and new score for this track; the handle follows the latest submission. */
export async function saveScore(userId: string, track: TrackId, score: number, total: number, handle: string) {
  const player = playerId(userId);
  const mine = await entries(`${ROOT}${track}/${player}/`);
  const best = mine.reduce((max, e) => Math.max(max, e.score), -1);
  const keep = Math.max(best, score);
  const path = `${ROOT}${track}/${player}/${keep}-${total}-${handle}.json`;
  await put(path, JSON.stringify({ track, score: keep, total, handle }), { access: 'private', addRandomSuffix: false, allowOverwrite: true,
    contentType: 'application/json', abortSignal: AbortSignal.timeout(8000) });
  const stale = mine.map(e => e.path).filter(p => p !== path);
  if (stale.length) await del(stale);
  // Rename the player's other tracks so one handle shows everywhere.
  const others = (await Promise.all(TRACK_IDS.filter(t => t !== track).map(t => entries(`${ROOT}${t}/${player}/`)))).flat().filter(e => e.handle !== handle);
  for (const e of others) {
    await put(`${ROOT}${e.track}/${player}/${e.score}-${e.total}-${handle}.json`, JSON.stringify({ track: e.track, score: e.score, total: e.total, handle }),
      { access: 'private', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', abortSignal: AbortSignal.timeout(8000) });
    await del(e.path);
  }
  return { player, best: keep, improved: score > best };
}

export async function removePlayer(userId: string) {
  const player = playerId(userId);
  const mine = (await Promise.all(TRACK_IDS.map(t => entries(`${ROOT}${t}/${player}/`)))).flat();
  if (mine.length) await del(mine.map(e => e.path));
  return { removed: mine.length };
}

export type Player = { player: string; handle: string; total: number; max: number; tracks: Partial<Record<TrackId, { score: number; total: number }>>; at: string };

export async function readBoard(): Promise<Player[]> {
  const all = await entries(ROOT);
  const players = new Map<string, Player>();
  for (const e of all) {
    const p = players.get(e.player) ?? { player: e.player, handle: e.handle, total: 0, max: 0, tracks: {}, at: e.at };
    p.tracks[e.track] = { score: e.score, total: e.total };
    p.total += e.score; p.max += e.total;
    if (e.at > p.at) { p.at = e.at; p.handle = e.handle; }
    players.set(e.player, p);
  }
  // Highest combined score first; ties go to whoever got there first.
  return [...players.values()].sort((a, b) => b.total - a.total || a.at.localeCompare(b.at));
}

export async function readPlayer(player: string): Promise<Player | null> {
  if (!/^[a-f0-9]{16}$/.test(player)) return null;
  const mine = (await Promise.all(TRACK_IDS.map(t => entries(`${ROOT}${t}/${player}/`)))).flat();
  if (!mine.length) return null;
  const latest = mine.reduce((a, b) => (b.at > a.at ? b : a));
  return { player, handle: latest.handle, at: latest.at, total: mine.reduce((n, e) => n + e.score, 0), max: mine.reduce((n, e) => n + e.total, 0),
    tracks: Object.fromEntries(mine.map(e => [e.track, { score: e.score, total: e.total }])) };
}

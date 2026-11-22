'use client';

import { useSyncExternalStore } from 'react';
import { COURSE_PROGRESS_KEY } from '@/lib/course';

// Course progress lives in this browser only, like the roast history it reads.
export type QuizResult = { score: number; total: number; passed: boolean; at: string };
export type CourseProgress = { done: Record<string, string>; moves: Record<string, number[]>; quizzes: Record<string, QuizResult> };
type RoastRow = { kind: string; key: string; score: number; at: string };
const EMPTY: CourseProgress = { done: {}, moves: {}, quizzes: {} };
const ROASTS = 'sauce.roast-history.v1';
const EVENT = 'sauce-course-change';
export const quizKey = (step: string, chapter: string) => `${step}/${chapter}`;

function read(): CourseProgress {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(COURSE_PROGRESS_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return EMPTY;
    const r = raw as Partial<CourseProgress>;
    const done = r.done && typeof r.done === 'object' ? Object.fromEntries(Object.entries(r.done).filter(([, v]) => typeof v === 'string')) : {};
    const moves = r.moves && typeof r.moves === 'object' ? Object.fromEntries(Object.entries(r.moves).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, (v as unknown[]).filter((n): n is number => Number.isInteger(n))])) : {};
    const quizzes = r.quizzes && typeof r.quizzes === 'object' ? Object.fromEntries(Object.entries(r.quizzes).filter(([, v]) => v && typeof v === 'object' && typeof (v as QuizResult).score === 'number' && typeof (v as QuizResult).passed === 'boolean')) as Record<string, QuizResult> : {};
    return { done, moves, quizzes };
  } catch { return EMPTY; }
}

type Snapshot = { ready: boolean; progress: CourseProgress; scores: Record<string, RoastRow> };
let cache: { raw: string | null; roasts: string | null; value: Snapshot } | null = null;
function snapshot(): Snapshot {
  let raw: string | null = null, roasts: string | null = null;
  try { raw = localStorage.getItem(COURSE_PROGRESS_KEY); roasts = localStorage.getItem(ROASTS); } catch { /* storage blocked */ }
  if (cache && cache.raw === raw && cache.roasts === roasts) return cache.value;
  const scores: Record<string, RoastRow> = {};
  try {
    const rows: unknown = JSON.parse(roasts || '[]');
    for (const row of Array.isArray(rows) ? rows : []) {
      if (row && typeof row.kind === 'string' && typeof row.score === 'number') scores[row.kind] = row as RoastRow; // Last one wins.
    }
  } catch { /* ignore */ }
  cache = { raw, roasts, value: { ready: true, progress: read(), scores } };
  return cache.value;
}
// On the server nothing is known: `ready` stays false, so nothing is locked in the HTML search engines read.
const SERVER: Snapshot = { ready: false, progress: EMPTY, scores: {} };

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);
  return () => { window.removeEventListener('storage', onChange); window.removeEventListener(EVENT, onChange); };
}

/** Progress and the latest roast score per roast kind; empty and not `ready` on the server and before hydration. */
export function useCourse() {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER);
}

export function updateCourse(change: (p: CourseProgress) => CourseProgress) {
  try {
    localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(change(read())));
    window.dispatchEvent(new Event(EVENT));
  } catch { /* storage blocked: progress just isn't kept */ }
}

/** The course map the client needs to work out locks: every step with its chapter ids, in order. */
export type CourseMap = { id: string; n: number; short: string; title: string; chapters: { id: string; title: string }[] }[];

// On localhost (`next dev`) every step and chapter is open, so the course can be read without taking the quizzes.
// Production builds and tests keep the locks.
const ALL_OPEN = process.env.NODE_ENV === 'development';

export const chapterPassed = (p: CourseProgress, step: string, chapter: string) => !!p.quizzes[quizKey(step, chapter)]?.passed;
export const stepFinished = (p: CourseProgress, map: CourseMap, step: string) => {
  const s = map.find(x => x.id === step);
  return !!s && s.chapters.length > 0 && s.chapters.every(c => chapterPassed(p, step, c.id));
};
/**
 * A step opens once every step before it is finished. A learner who already passed a chapter of this step
 * or a later one keeps access, so a chapter added to an earlier step later never locks them out.
 */
export const stepOpen = (p: CourseProgress, map: CourseMap, step: string) => {
  const i = map.findIndex(x => x.id === step);
  if (ALL_OPEN || i <= 0 || map.slice(0, i).every(s => stepFinished(p, map, s.id))) return true;
  return map.slice(i).some(s => s.chapters.some(c => chapterPassed(p, s.id, c.id)));
};
/**
 * A chapter opens once its step is open and the chapter before it is passed. Passing chapters in order means
 * every earlier one is passed too; a chapter added later in front of passed ones does not lock what comes after.
 */
export const chapterOpen = (p: CourseProgress, map: CourseMap, step: string, chapter: string) => {
  const s = map.find(x => x.id === step);
  if (ALL_OPEN) return true;
  if (!s || !stepOpen(p, map, step)) return false;
  const i = s.chapters.findIndex(c => c.id === chapter);
  return i <= 0 || s.chapters.slice(i - 1).some(c => chapterPassed(p, step, c.id));
};
/** Where to go next: the first chapter not yet passed, in course order. */
export function nextChapter(p: CourseProgress, map: CourseMap) {
  for (const s of map) for (const c of s.chapters) if (!chapterPassed(p, s.id, c.id)) return { step: s, chapter: c };
  return null;
}

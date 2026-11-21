'use client';

import { useSyncExternalStore } from 'react';
import { COURSE_PROGRESS_KEY } from '@/lib/course';

// Course progress lives in this browser only, like the roast history it reads.
export type CourseProgress = { done: Record<string, string>; moves: Record<string, number[]> };
type RoastRow = { kind: string; key: string; score: number; at: string };
const EMPTY: CourseProgress = { done: {}, moves: {} };
const ROASTS = 'sauce.roast-history.v1';
const EVENT = 'sauce-course-change';

function read(): CourseProgress {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(COURSE_PROGRESS_KEY) || 'null');
    if (!raw || typeof raw !== 'object') return EMPTY;
    const r = raw as Partial<CourseProgress>;
    const done = r.done && typeof r.done === 'object' ? Object.fromEntries(Object.entries(r.done).filter(([, v]) => typeof v === 'string')) : {};
    const moves = r.moves && typeof r.moves === 'object' ? Object.fromEntries(Object.entries(r.moves).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, (v as unknown[]).filter((n): n is number => Number.isInteger(n))])) : {};
    return { done, moves };
  } catch { return EMPTY; }
}

let cache: { raw: string | null; roasts: string | null; value: { progress: CourseProgress; scores: Record<string, RoastRow> } } | null = null;
function snapshot() {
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
  cache = { raw, roasts, value: { progress: read(), scores } };
  return cache.value;
}
const SERVER = { progress: EMPTY, scores: {} as Record<string, RoastRow> };

function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(EVENT, onChange);
  return () => { window.removeEventListener('storage', onChange); window.removeEventListener(EVENT, onChange); };
}

/** Progress and the latest roast score per roast kind; empty on the server and before hydration. */
export function useCourse() {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER);
}

export function updateCourse(change: (p: CourseProgress) => CourseProgress) {
  try {
    localStorage.setItem(COURSE_PROGRESS_KEY, JSON.stringify(change(read())));
    window.dispatchEvent(new Event(EVENT));
  } catch { /* storage blocked: progress just isn't kept */ }
}

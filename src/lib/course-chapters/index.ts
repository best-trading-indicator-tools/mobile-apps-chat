import type { Chapter } from '../course-lessons';
import { chapters as idea } from './idea';
import { chapters as price } from './price';
import { chapters as firstSession } from './first-session';
import { chapters as paywall } from './paywall';
import { chapters as appStore } from './app-store';
import { chapters as organic } from './organic';
import { chapters as retention } from './retention';
import { chapters as paid } from './paid';

/** The chapters of each course step, in reading order. One file per step. */
export const CHAPTERS: Record<string, Chapter[]> = { idea, price, 'first-session': firstSession, paywall, 'app-store': appStore, organic, retention, paid };
export const stepChapters = (step: string) => CHAPTERS[step] ?? [];
export const chapterOf = (step: string, id: string) => stepChapters(step).find(c => c.id === id);

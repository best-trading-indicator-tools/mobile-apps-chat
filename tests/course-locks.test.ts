import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chapterOpen, stepOpen, type CourseMap, type CourseProgress } from '../src/components/course/progress';

const map: CourseMap = [
  { id: 'a', n: 1, short: 'A', title: 'A', chapters: [{ id: 'a1', title: '' }, { id: 'a2', title: '' }] },
  { id: 'b', n: 2, short: 'B', title: 'B', chapters: [{ id: 'new', title: '' }, { id: 'b1', title: '' }, { id: 'b2', title: '' }] },
  { id: 'c', n: 3, short: 'C', title: 'C', chapters: [{ id: 'c1', title: '' }] },
];
const passed = (...keys: string[]): CourseProgress => ({ done: {}, moves: {}, quizzes: Object.fromEntries(keys.map(k => [k, { score: 5, total: 5, passed: true, at: '' }])) });

test('course locks: steps and chapters open in order for a new learner', () => {
  const p = passed();
  assert.ok(stepOpen(p, map, 'a'));
  assert.ok(!stepOpen(p, map, 'b'));
  assert.ok(chapterOpen(p, map, 'a', 'a1'));
  assert.ok(!chapterOpen(p, map, 'a', 'a2'));
  const q = passed('a/a1', 'a/a2');
  assert.ok(stepOpen(q, map, 'b') && chapterOpen(q, map, 'b', 'new') && !chapterOpen(q, map, 'b', 'b1'));
  assert.ok(!stepOpen(q, map, 'c'));
});

test('course locks: a chapter added to a finished step never locks a learner who is further on', () => {
  // This learner passed b1 and b2 before the chapter "new" was added at the start of step b, then moved on to c.
  const p = passed('a/a1', 'a/a2', 'b/b1', 'b/b2', 'c/c1');
  assert.ok(stepOpen(p, map, 'c'), 'the next step stays open');
  assert.ok(chapterOpen(p, map, 'b', 'new'), 'the new chapter is readable');
  assert.ok(chapterOpen(p, map, 'b', 'b2'), 'chapters already passed stay open');
  // Someone who only reached b1 can go on to b2, and still has to pass the new chapter to finish step b.
  const q = passed('a/a1', 'a/a2', 'b/b1');
  assert.ok(chapterOpen(q, map, 'b', 'b1') && chapterOpen(q, map, 'b', 'b2') && !stepOpen(q, map, 'c'));
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { COURSE_STEPS, COURSE_IDS } from '../src/lib/course';
import { courseTool, stepHouseRules, stepLesson, stepTools } from '../src/lib/course-server';
import { TRACKS } from '../src/lib/growth-iq/tracks';
import { LESSONS } from '../src/lib/course-lessons';
import { lessonNotes, lessonVisual } from '../src/lib/course-lessons-server';

const page = (href: string) => {
  const path = href.split(/[?#]/)[0].replace(/^\//, '');
  const parent = path.split('/').slice(0, -1).join('/');
  return ['src/app', 'src/app/(guides)'].some(root => existsSync(`${root}/${path}/page.tsx`)
    // A dynamic route such as /playbooks/[slug] serves the last segment.
    || (parent && existsSync(`${root}/${parent}`) && readdirSync(`${root}/${parent}`).some(d => /^\[[a-z]+\]$/.test(d) && existsSync(`${root}/${parent}/${d}/page.tsx`))));
};

test('the course has eight distinct steps and retention comes before paid ads', () => {
  assert.equal(COURSE_STEPS.length, 8);
  assert.equal(new Set(COURSE_IDS).size, 8);
  assert.ok(COURSE_IDS.indexOf('retention') < COURSE_IDS.indexOf('paid'));
  assert.ok(COURSE_IDS.indexOf('first-session') < COURSE_IDS.indexOf('paywall'));
  // David's rule: reach 100 downloads a day (store page, then organic) before optimizing onboarding and paywall.
  assert.ok(COURSE_IDS.indexOf('app-store') < COURSE_IDS.indexOf('organic') && COURSE_IDS.indexOf('organic') < COURSE_IDS.indexOf('first-session'));
});

test('lesson copy carries no numbers of its own: figures come from sourced tools and decisions', () => {
  for (const s of COURSE_STEPS) {
    for (const text of [s.goal, s.why, s.done, ...s.moves]) assert.doesNotMatch(text, /\d+\s?%|\$\s?\d|\d+\s?(x|times)\b/i, `${s.id}: ${text}`);
  }
});

test('every step is taught by at least two sourced founder decisions, none repeated across steps', () => {
  const seen = new Set<string>();
  for (const s of COURSE_STEPS) {
    const { decisions } = stepLesson(s);
    assert.ok(decisions.length >= 2 || stepHouseRules(s).length >= 2, `${s.id} has too few sourced lessons`);
    for (const d of decisions) {
      assert.match(d.sourceUrl, /^https:\/\//, `${s.id}: ${d.question}`);
      assert.ok(s.topic.test(d.question), `${s.id} got an off-topic decision: ${d.question}`);
      const key = d.founder.slug + d.question;
      assert.ok(!seen.has(key), `repeated lesson: ${d.question}`);
      seen.add(key);
    }
  }
});

test('live-roast rules, quizzes and pages all resolve', () => {
  for (const s of COURSE_STEPS) {
    if (s.house) assert.equal(stepHouseRules(s).length, s.house.ids.length, `${s.id}: unknown house rule`);
    for (const r of stepHouseRules(s)) assert.match(r.latest?.url ?? '', /^https:\/\//);
    if (s.quiz) assert.ok(TRACKS[s.quiz]);
    for (const l of s.links) assert.ok(page(l.href), `${s.id} links a missing page: ${l.href}`);
  }
});

test('only released tools are shown, in the step’s order', () => {
  const paywall = COURSE_STEPS.find(s => s.id === 'paywall')!;
  assert.deepEqual(stepTools(paywall, '2026-11-20').map(t => t.slug), ['paywall-roast']);
  assert.deepEqual(stepTools(paywall, '2026-11-21').map(t => t.slug), ['paywall-roast', 'trial-to-paid']);
  // A tool still being built is never linked.
  const first = COURSE_STEPS.find(s => s.id === 'first-session')!;
  for (const t of stepTools(first)) assert.ok(page(`/tools/${t.slug}`), `${t.slug} has no page`);
});

test('the MCP course tool returns the outline and a full step', () => {
  const outline = courseTool() as { steps: { id: string; url: string }[] };
  assert.equal(outline.steps.length, 8);
  assert.match(outline.steps[0].url, /\/course\/idea$/);
  const step = courseTool('paywall') as { moves: string[]; chapters: { sections: { text: string[] }[]; notes: { url: string }[]; quiz: unknown[] }[]; tools: { url: string }[]; next?: { id: string } };
  assert.equal(step.moves.length, 3);
  assert.ok(step.chapters.length >= 1 && step.chapters[0].sections.length >= 3 && step.chapters[0].quiz.length >= 4);
  assert.match(step.chapters[0].sections[0].text.join(' '), /\[\d+\]/);
  assert.ok(step.chapters[0].notes.every(n => /^https:\/\//.test(n.url)));
  assert.ok(step.tools.some(t => t.url.endsWith('/tools/paywall-roast')));
  assert.equal(step.next?.id, 'retention');
});

// Day labels (D1, day 7, screen one) are names, not claims; every other number must be in a cited source.
const claimNumbers = (text: string) => text.replace(/\[[a-z0-9-]+\]/g, '').replace(/\b(?:D|day[- ]?)\d+\b/gi, '')
  .match(/\d+(?:[.,]\d+)?/g)?.map(n => n.replace(',', '')) ?? [];

test('every step has a written lesson whose numbers all come from the sources it cites', () => {
  for (const s of COURSE_STEPS) {
    const lesson = LESSONS[s.id];
    assert.ok(lesson, `${s.id} has no lesson`);
    assert.ok(lesson.sections.length >= 3, `${s.id} lesson is too short`);
    const notes = lessonNotes(lesson);
    const text = new Map(notes.map(n => [n.key, n.text]));
    for (const p of [lesson.intro, ...lesson.sections.flatMap(x => x.p), lesson.takeaway]) {
      const cited = [...p.matchAll(/\[([a-z0-9-]+)\]/g)].map(m => text.get(m[1]) ?? '');
      for (const n of claimNumbers(p)) assert.ok(cited.some(c => c.includes(n)), `${s.id}: “${n}” is not in the sources cited by: ${p.slice(0, 90)}…`);
    }
    for (const n of notes) assert.ok(n.internal || /^https:\/\//.test(n.url), `${s.id}: note ${n.key} has no source link`);
  }
});

test('lesson figures exist and every section has text', () => {
  for (const [id, lesson] of Object.entries(LESSONS)) {
    for (const sec of lesson.sections) {
      assert.ok(sec.p.length && sec.p.every(p => p.length > 60), `${id}: thin section ${sec.h}`);
      if (sec.fig && 'visual' in sec.fig) assert.ok(lessonVisual(sec.fig.visual), `${id}: missing visual ${sec.fig.visual}`);
    }
    assert.ok(lesson.sections.some(x => x.fig), `${id}: no illustration`);
  }
});

test('lessons never name or link the creator-video library', () => {
  for (const lesson of Object.values(LESSONS)) for (const n of lessonNotes(lesson)) assert.doesNotMatch(n.label + (n.detail ?? '') + n.url, /darkugc/i);
});

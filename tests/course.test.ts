import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { COURSE_STEPS, COURSE_IDS } from '../src/lib/course';
import { courseTool, stepHouseRules, stepLesson, stepTools } from '../src/lib/course-server';
import { TRACKS } from '../src/lib/growth-iq/tracks';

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
  const step = courseTool('paywall') as { moves: string[]; lesson: { sourceUrl: string }[]; tools: { url: string }[]; next?: { id: string } };
  assert.equal(step.moves.length, 3);
  assert.ok(step.lesson.length >= 2);
  assert.ok(step.tools.some(t => t.url.endsWith('/tools/paywall-roast')));
  assert.equal(step.next?.id, 'app-store');
});

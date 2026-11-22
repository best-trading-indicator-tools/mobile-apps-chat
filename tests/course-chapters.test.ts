import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_IDS } from '../src/lib/course';
import { CHAPTERS } from '../src/lib/course-chapters';
import type { Chapter } from '../src/lib/course-lessons';
import { lessonNotes, lessonVisual } from '../src/lib/course-lessons-server';

const CHARTS = new Set(['ideas-receipts', 'price-medians', 'onboarding-dropoff', 'onboarding-length', 'duolingo-filmstrip', 'paywall-gallery', 'paywall-mix', 'store-showcase', 'hook-wall', 'retention-curve', 'first-session-flow', 'ai-citations', 'search-page', 'attribution-signals', 'account-table']);
const MARK = /\[([a-z0-9-]+)\]/g;
// Day labels (D1, day 7) are names, not claims; every other number must be in a cited source.
const numbers = (text: string) => text.replace(MARK, '').replace(/\b(?:D|day[- ]?)\d+\b/gi, '').match(/\d+(?:[.,]\d+)?/g)?.map(n => n.replace(',', '')) ?? [];

function checkCited(where: string, text: string, sources: Map<string, string>) {
  const cited = [...text.matchAll(MARK)].map(m => {
    assert.ok(sources.has(m[1]), `${where}: cites [${m[1]}], which is not in the chapter's sources`);
    return sources.get(m[1])!;
  });
  for (const n of numbers(text)) assert.ok(cited.some(c => c.includes(n)), `${where}: “${n}” is not in the sources this text cites: ${text.slice(0, 100)}…`);
}

for (const step of COURSE_IDS) {
  test(`course step ${step}: chapters are full, sourced and quizzed`, () => {
    const chapters: Chapter[] = CHAPTERS[step];
    assert.ok(chapters.length >= 4, `${step}: ${chapters.length} chapters, at least 4 expected`);
    assert.equal(new Set(chapters.map(c => c.id)).size, chapters.length, `${step}: duplicate chapter ids`);
    for (const c of chapters) {
      const where = `${step}/${c.id}`;
      assert.match(c.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${where}: id must be kebab-case`);
      assert.ok(c.title.length > 8 && c.summary.length > 30 && c.minutes >= 3, `${where}: title, summary or minutes missing`);
      assert.ok(c.sections.length >= 3, `${where}: at least 3 sections (sub-chapters)`);
      assert.ok(c.sections.some(s => s.fig), `${where}: no illustration`);
      for (const s of c.sections) {
        assert.ok(s.p.length >= 2 && s.p.every(p => p.length > 80), `${where} › ${s.h}: at least two real paragraphs`);
        if (s.fig && 'visual' in s.fig) assert.ok(lessonVisual(s.fig.visual), `${where}: unknown visual ${s.fig.visual}`);
        if (s.fig && 'chart' in s.fig) assert.ok(CHARTS.has(s.fig.chart), `${where}: unknown chart ${s.fig.chart}`);
      }
      const notes = lessonNotes(c); // Throws on a source that does not resolve.
      const text = new Map(notes.map(n => [n.key, n.text]));
      for (const p of [c.intro, ...c.sections.flatMap(s => s.p), c.takeaway]) checkCited(where, p, text);
      assert.ok(c.quiz.length >= 4 && c.quiz.length <= 6, `${where}: 4 to 6 quiz questions`);
      for (const q of c.quiz) {
        assert.equal(q.options.length, 4, `${where}: “${q.q}” needs 4 options`);
        assert.equal(new Set(q.options).size, 4, `${where}: “${q.q}” has duplicate options`);
        assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `${where}: “${q.q}” answer index`);
        assert.match(q.why, /\[[a-z0-9-]+\]/, `${where}: “${q.q}” explanation must cite a source`);
        checkCited(`${where} quiz`, `${q.options[q.answer]} ${q.why}`, text);
      }
      const shown = JSON.stringify([c.title, c.summary, c.intro, c.sections, c.takeaway, c.quiz]);
      assert.doesNotMatch(shown, /darkugc|revenuecat|3 free replies/i, `${where}: names something the site must not name`);
    }
  });
}

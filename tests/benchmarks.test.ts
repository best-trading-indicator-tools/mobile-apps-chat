import test from 'node:test';
import assert from 'node:assert/strict';
import { BENCHMARKS, CATEGORIES, benchmarkDataset, categoryProfile, getTable } from '../src/lib/seo/benchmarks';
import { QUESTIONS, benchmarksFor, getQuestion, relatedQuestions } from '../src/lib/seo/questions';

test('every benchmark resolves its numbers from the source tables', () => {
  for (const b of BENCHMARKS) {
    for (const ref of b.tables) assert.ok(getTable(ref).rows.length > 0, b.slug + ' ' + ref.title);
    const answer = b.answer();
    assert.ok(!/undefined|NaN/.test(answer), b.slug + ': ' + answer);
    for (const s of b.stats()) assert.match(s.value, /\d/, `${b.slug} ${s.label}`);
    for (const f of b.faq()) assert.ok(!/undefined|NaN/.test(f.answer), b.slug);
  }
  assert.equal(new Set(BENCHMARKS.map(b => b.slug)).size, BENCHMARKS.length);
});

test('category profiles read real cells', () => {
  const p = categoryProfile('Health & Fitness');
  assert.equal(p.trialToPaid, '28.1%');
  assert.equal(p.annual, '$29.99');
  assert.equal(p.revenueAnnual, '62.3%');
  for (const c of CATEGORIES) assert.ok(categoryProfile(c).viewToPaid, c);
});

test('dataset rows carry a source and a value', () => {
  const rows = benchmarkDataset();
  assert.ok(rows.length > 200);
  for (const r of rows) { assert.ok(r.source.startsWith('https://')); assert.ok(r.value !== undefined); }
});

test('question pages are unique, sourced and attributed', () => {
  assert.ok(QUESTIONS.length > 150, String(QUESTIONS.length));
  assert.equal(new Set(QUESTIONS.map(q => q.slug)).size, QUESTIONS.length);
  for (const q of QUESTIONS) {
    assert.ok(q.sourceUrl.startsWith('http'), q.slug);
    assert.ok(!/^show\b/i.test(q.question), q.slug);
    assert.notEqual(q.founder.slug, 'david-attias');
    assert.equal(getQuestion(q.slug), q);
  }
  const sample = QUESTIONS[0];
  assert.ok(relatedQuestions(sample).every(r => r.slug !== sample.slug));
  assert.ok(Array.isArray(benchmarksFor(sample)));
});

test('every schema.org Dataset carries a description (Google Search Console requires it)', async () => {
  const { readFileSync, readdirSync } = await import('node:fs');
  const { join } = await import('node:path');
  const walk = (d: string): string[] => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : /\.tsx?$/.test(e.name) ? [join(d, e.name)] : []);
  let found = 0;
  for (const file of walk('src')) for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (!line.includes("'@type': 'Dataset'")) continue;
    found++;
    assert.match(line, /\bdescription\b/, file);
  }
  assert.ok(found >= 4, 'expected the Dataset nodes to be found');
  for (const b of BENCHMARKS) assert.ok(b.description && b.description.length >= 50, b.slug);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import sources from '../content/research/marketing-knowledge.json';
import { NO_VIEWS_SOURCE, REASON_PARTS, TOP_24, VIEW_PAIRS } from '../src/lib/seo/no-views';
import { NAV_GROUPS } from '../src/lib/site-nav';
import provenance from '../content/research/jeremy-pitault-1633-app-videos-provenance.json';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const notes = new Map(sources.map(n => [n.id, n]));
// "5.2 million", "8,282", "15%": each figure as written must be in the note it is taken from.
const figures = (text: string) => text.match(/\d[\d,.]*\d(?: million)?|\d+(?: million)?/g) ?? [];

test('the 32 reasons page lists 32 numbered reasons, each with a fix', () => {
  const all = REASON_PARTS.flatMap(part => part.reasons);
  assert.deepEqual(all.map(r => r.n), Array.from({ length: 32 }, (_, i) => i + 1));
  for (const r of all) assert.ok(r.reason.length > 10 && r.fix.length > 10, String(r.n));
  assert.ok(NAV_GROUPS.find(g => g.id === 'learn')!.links.some(l => l.href === '/no-views'));
});

test('every figure on the 32 reasons page is in the research note of its part', () => {
  for (const part of REASON_PARTS) {
    const note = notes.get(NO_VIEWS_SOURCE.notePrefix + part.note);
    assert.ok(note, part.note);
    assert.ok(note.url.endsWith(`&t=${part.t}s`), part.id);
    const text = `${note.title} ${note.summary}`;
    for (const r of part.reasons) for (const n of figures(`${r.proof ?? ''} ${r.fix}`))
      assert.ok(text.includes(n), `reason ${r.n}: “${n}” is not in ${part.note}`);
  }
});

test('the two charts on the 32 reasons page only use figures from the notes', () => {
  const text = [...notes.values()].filter(n => n.id.startsWith(NO_VIEWS_SOURCE.notePrefix)).map(n => n.summary).join(' ');
  const written = (n: number) => n >= 1_000_000 ? `${+(n / 1_000_000).toFixed(1)} million` : n.toLocaleString('en-US');
  for (const pair of VIEW_PAIRS) for (const n of [pair.hit, pair.flop]) assert.ok(text.includes(written(n)), `${pair.label}: ${written(n)}`);
  for (const row of TOP_24) assert.ok(new RegExp(`\\b${row.count === 1 ? 'only one' : row.count + ' '}`).test(text), row.label);
});

test('every reason has a comparison, in English, whose previews match their provenance', async () => {
  const reasons = REASON_PARTS.flatMap(part => part.reasons);
  for (const r of reasons) assert.ok(r.cmp?.length, `reason ${r.n} has no comparison`);
  const shots = reasons.flatMap(r => r.cmp!.flatMap(c => c.shots.map(shot => ({ n: r.n, c, shot }))));
  assert.equal(shots.length, provenance.pageImages.assets.length);
  assert.equal(new Set(shots.map(s => s.shot.src)).size, shots.length);
  for (const { n, c, shot } of shots) {
    const asset = provenance.pageImages.assets.find(a => a.path === 'public' + shot.src)!;
    assert.ok(asset, shot.src);
    assert.deepEqual([asset.reason, asset.comparison, asset.second], [n, c.id, c.t]);
    const bytes = await readFile(join(process.cwd(), asset.path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), asset.savedSha256);
    const meta = await sharp(bytes).metadata();
    assert.deepEqual([meta.width, meta.height, meta.format], [shot.width, shot.height, 'webp']);
  }
  // The page's own words stay English: none of the source video's French labels.
  const words = JSON.stringify(reasons.map(r => r.cmp!.map(c => [c.note, c.shots.map(s => [s.label, s.views])])));
  assert.doesNotMatch(words, /\bvues\b|commentaires|demandent|essais|m[êe]me |lendemain|jours? /i);
});

test('the 32 reasons page cites its source video without a VideoObject (it does not play it)', async () => {
  const page = await readFile(join(process.cwd(), 'src/app/(guides)/no-views/page.tsx'), 'utf8');
  assert.ok(!page.includes("'VideoObject'"), 'a VideoObject here is an invalid Google video item');
  assert.ok(page.includes("isBasedOn: { '@type': 'CreativeWork'"));
});

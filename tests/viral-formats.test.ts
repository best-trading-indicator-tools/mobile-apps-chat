import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import sources from '../content/research/marketing-knowledge.json';
import qualityBaseline from '../content/research/mentor-quality-baseline.json';
import provenance from '../content/research/gump-viral-formats-provenance.json';
import { ALL_FORMATS, FORMAT_FAMILIES, VIRAL_FORMATS_SOURCE, viewsLabel } from '../src/lib/seo/viral-formats';
import { NAV_GROUPS } from '../src/lib/site-nav';
import { retrieveMarketingKnowledge } from '../src/lib/marketing-knowledge';

const notes = new Map(sources.map(n => [n.id, n]));
const noteOf = (family: string) => notes.get(`${VIRAL_FORMATS_SOURCE.notePrefix}${family}-${VIRAL_FORMATS_SOURCE.checked}`);

test('the viral formats page lists the 71 formats once each, in nine families, most viewed first', () => {
  assert.equal(ALL_FORMATS.length, 71);
  assert.equal(FORMAT_FAMILIES.length, 9);
  assert.deepEqual(ALL_FORMATS.map(f => f.n).sort((a, b) => a - b), Array.from({ length: 71 }, (_, i) => i + 1));
  assert.equal(new Set(ALL_FORMATS.map(f => f.slug)).size, 71);
  for (const family of FORMAT_FAMILIES) {
    assert.deepEqual(family.formats.map(f => f.views), family.formats.map(f => f.views).sort((a, b) => b - a), family.id);
    assert.ok(family.why.length >= 2 && family.lede.length > 10, family.id);
  }
  for (const f of ALL_FORMATS) assert.ok(f.edit.length > 40 && f.why.length > 40 && f.use.length > 15, f.slug);
  assert.ok(NAV_GROUPS.find(g => g.id === 'learn')!.links.some(l => l.href === '/viral-formats'));
  assert.equal(viewsLabel(78266094), '78.3M');
  assert.equal(viewsLabel(999638), '1M');
  assert.equal(viewsLabel(417579), '418K');
});

test('every name, view count, creator and link on the page is the one recorded from Gump', () => {
  assert.equal(provenance.images.assets.length, 71);
  for (const f of ALL_FORMATS) {
    const asset = provenance.images.assets.find(a => a.slug === f.slug)!;
    assert.ok(asset, f.slug);
    assert.deepEqual([asset.n, asset.name, asset.views, asset.platform, asset.creator, asset.originalUrl, 'public' + f.src],
      [f.n, f.name, f.views, f.platform, f.creator, f.url, asset.path], f.slug);
    assert.match(f.url, f.platform === 'tiktok' ? /^https:\/\/www\.tiktok\.com\/@[\w.]+\/video\/\d+$/ : /^https:\/\/www\.instagram\.com\/reel\/[\w-]+\/$/);
    // Gump's own wording stays in the provenance file: the page describes each edit in its own words.
    assert.notEqual(f.edit, asset.gumpDescription);
  }
});

test('each family has its research note, which carries every format name and view count shown on the page', () => {
  assert.equal(provenance.notes.length, 10);
  assert.ok(notes.get(`${VIRAL_FORMATS_SOURCE.notePrefix}overview-${VIRAL_FORMATS_SOURCE.checked}`));
  for (const family of FORMAT_FAMILIES) {
    const note = noteOf(family.id);
    assert.ok(note, family.id);
    assert.ok(provenance.notes.includes(note.id));
    for (const f of family.formats) assert.ok(note.summary.includes(`${f.name} (${viewsLabel(f.views)} views`), `${f.name} is not in ${note.id}`);
    assert.match(note.summary, /^Observed on Gump's public format library/);
    assert.match(note.application, /^Sauce synthesis/);
    assert.match(note.limits, /conflict of interest/);
    assert.match(note.limits, /not installs/);
    assert.equal(note.visuals.length, 1);
  }
});

test('the saved stills and family grids match their provenance and carry nothing added', async () => {
  const check = async (path: string, width: number, height: number, sha: string) => {
    const bytes = await readFile(join(process.cwd(), path));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), sha, path);
    const meta = await sharp(bytes).metadata();
    assert.deepEqual([meta.width, meta.height, meta.format], [width, height, 'webp'], path);
  };
  for (const asset of provenance.images.assets) {
    assert.deepEqual([asset.width, asset.height], [360, 640]);
    await check(asset.path, asset.width, asset.height, asset.savedSha256);
  }
  assert.equal(provenance.images.familyGrids.length, 9);
  for (const grid of provenance.images.familyGrids) {
    await check(grid.path, grid.width, grid.height, grid.savedSha256);
    const family = FORMAT_FAMILIES.find(f => f.id === grid.family)!;
    assert.deepEqual(grid.tiles, family.formats.map(f => f.slug));
    assert.equal(noteOf(family.id)!.visuals[0].url, 'https://gimmethesauce.com/' + grid.path.replace(/^public\//, ''));
    // A plain grid of 360x640 tiles with 10px gutters: no label strip, caption band or credit under the frames.
    const rows = Math.ceil(grid.tiles.length / grid.columns);
    assert.deepEqual([grid.width, grid.height], [grid.columns * 360 + (grid.columns - 1) * 10, rows * 640 + (rows - 1) * 10]);
  }
});

test('the Gump notes answer their scenarios and stay out of unrelated questions', () => {
  const ids: string[] = provenance.notes;
  const scenarios = qualityBaseline.sharedMarketing.decisions.filter(d => ids.includes(d.sourceId));
  assert.equal(scenarios.length, 4);
  for (const scenario of scenarios) {
    const found = retrieveMarketingKnowledge(scenario.question);
    assert.ok(found.some(n => n.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(found).length <= 8000, scenario.question);
  }
  for (const question of ['How do I write a cold email to investors?', 'What should my push notification strategy be?', 'How do I price a B2B SaaS annual plan?', 'What is a good trial conversion rate out of 100 installs?'])
    assert.ok(!retrieveMarketingKnowledge(question).some(n => ids.includes(n.id)), question);
});

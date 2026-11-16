import test from 'node:test';
import assert from 'node:assert/strict';
import changelog from '../content/changelog.json';
import { existsSync } from 'node:fs';
import { getFounder } from '../src/lib/founders';
import { NICHES, TEMPLATES, modelsFor, templateSources, templateVariants } from '../src/lib/seo/templates';
import { practicesFor, templatePractices } from '../src/lib/seo/practices';
import { DEBATES } from '../src/lib/seo/debates';
import { MCP_CLIENTS, MCP_URL } from '../src/lib/seo/mcp-clients';
import { NAV_GROUPS, FOOTER_EXTRA } from '../src/lib/site-nav';

test('templates fill every niche without leaking undefined values', () => {
  for (const t of TEMPLATES) {
    const variants = templateVariants(t);
    assert.equal(variants.length, t.byModel ? NICHES.reduce((n, x) => n + modelsFor(x).length, 0) : NICHES.length);
    for (const v of variants) for (const b of v.blocks) assert.ok(!/undefined|NaN/.test(b.body), `${t.slug}/${v.id}/${b.title}`);
    assert.ok(templateSources(t).length > 0, t.slug + ' has no sourced decisions');
  }
  const fitness = templateVariants(TEMPLATES[0]).find(v => v.id === 'health-fitness|trial')!;
  assert.ok(fitness.blocks.some(b => b.body.includes('28.1%')), 'category trial-to-paid appears in the paywall template');
  const saas = templateVariants(TEMPLATES[0]).find(v => v.id === 'saas|saas')!;
  const freemium = templateVariants(TEMPLATES[0]).find(v => v.id === 'utilities|freemium')!;
  assert.ok(freemium.blocks.some(b => b.body.includes('Keep using the free plan')));
  assert.ok(!freemium.blocks.some(b => /Start my free trial/.test(b.body)), 'freemium paywall has no trial button');
  assert.ok(!saas.blocks.some(b => /Restore purchases|in Settings/.test(b.body)), 'SaaS paywall avoids App Store wording');
});

test('debates resolve both sourced sides from two different mentors', () => {
  assert.ok(DEBATES.length >= 5);
  for (const d of DEBATES) {
    assert.notEqual(d.left.founder.slug, d.right.founder.slug);
    assert.ok(d.left.sourceUrl.startsWith('http') && d.right.sourceUrl.startsWith('http'));
  }
});

test('MCP install pages point at the public server', () => {
  for (const c of MCP_CLIENTS) assert.ok(c.command?.includes(MCP_URL) || c.oneClick || c.steps.length >= 2, c.id);
  const cursor = MCP_CLIENTS.find(c => c.id === 'cursor')!;
  const config = new URL(cursor.oneClick!.href.replace('cursor://', 'https://')).searchParams.get('config')!;
  assert.deepEqual(JSON.parse(Buffer.from(config, 'base64').toString()), { url: MCP_URL });
});

test('changelog links resolve to existing mentors', () => {
  for (const e of changelog as { href?: string; date: string }[]) {
    assert.match(e.date, /^\d{4}-\d{2}-\d{2}$/);
    const mentor = e.href?.match(/^\/chat\/([a-z0-9-]+)$/)?.[1];
    if (mentor) assert.ok(getFounder(mentor), mentor);
  }
});

test('new hubs are in the navigation', () => {
  const hrefs = [...NAV_GROUPS, ...FOOTER_EXTRA].flatMap(g => g.links.map(l => l.href));
  for (const path of ['/benchmarks', '/questions', '/templates', '/paywalls', '/debates', '/about', '/changelog', '/connect/tools']) assert.ok(hrefs.includes(path), path);
});

test('best practices resolve to reviewed, sourced records for every template', () => {
  for (const t of TEMPLATES) {
    const p = templatePractices(t.slug);
    assert.ok(p, t.slug);
    assert.ok(p.general.length >= 5, t.slug + ' general');
    for (const item of Object.values(p.byId)) {
      assert.ok(item.source.startsWith('http'), item.id);
      assert.ok(item.text.length > 10 && !/undefined/.test(item.text), item.id);
      assert.ok(!/jake-castillo|david-attias/.test(item.id + item.source), item.id);
      if (item.image) assert.ok(existsSync('public' + item.image.src), 'missing image ' + item.image.src);
    }
    for (const n of NICHES) {
      const r = practicesFor(p, n.id, t.byModel ? modelsFor(n)[0] : undefined);
      const ids = [...r.niche, ...r.model, ...r.general].map(x => x.id);
      assert.equal(new Set(ids).size, ids.length, 'no repeats ' + t.slug + '/' + n.id);
    }
  }
});

test('every template variant has a visual preview', () => {
  for (const t of TEMPLATES) for (const v of templateVariants(t)) {
    assert.ok(v.preview, t.slug + '/' + v.id);
    assert.ok(!/undefined|NaN/.test(JSON.stringify(v.preview)), t.slug + '/' + v.id);
  }
});

test('top-app paywall gallery: real files, matching hashes, counted summaries', async () => {
  const { createHash } = await import('node:crypto');
  const { readFileSync } = await import('node:fs');
  const lib = (await import('../content/research/adapty-paywall-library.json')).default;
  const { paywallSummary, paywallFacts, paywallsForNiche } = await import('../src/lib/seo/paywall-library');
  assert.ok(lib.apps.length >= 320, String(lib.apps.length));
  assert.equal(new Set(lib.apps.map(a => a.app)).size, lib.apps.length, 'an app appears once');
  for (const a of lib.apps) {
    const buf = readFileSync('public' + a.image);
    assert.equal(createHash('sha256').update(buf).digest('hex'), a.sha256, a.id);
    assert.ok(a.sourceImage.startsWith('https://media.adapty.io/'), a.id);
    assert.equal(a.identity.verdict, 'confirmed', a.id);
  }
  for (const n of NICHES.filter(x => x.kind === 'app')) {
    assert.ok(paywallsForNiche(n.id).length >= 22, n.id);
    for (const s of paywallSummary(n.id)) assert.ok(s.count >= 1 && s.count <= s.total, n.id + s.label);
    for (const a of paywallsForNiche(n.id)) assert.ok(paywallFacts(a).length >= 1, a.id);
  }
  const saas = (await import('../content/research/saas-pricing-pages.json')).default;
  assert.equal(paywallsForNiche('saas').length, 8);
  for (const a of saas.apps) {
    assert.equal(createHash('sha256').update(readFileSync('public' + a.image)).digest('hex'), a.sha256, a.id);
    assert.ok(a.sourcePage.startsWith('https://'), a.id);
  }
});

test('paywall gallery pages: every niche has cards, tags and a counted sentence', async () => {
  const { GALLERY_NICHES, galleryCards, gallerySentence, PAYWALL_FILTERS } = await import('../src/lib/seo/paywall-library');
  const ids = new Set(PAYWALL_FILTERS.map(f => f.id));
  for (const n of GALLERY_NICHES) {
    const cards = galleryCards(n.id);
    assert.ok(cards.length >= 8, n.id);
    for (const c of cards) for (const t of c.tags) assert.ok(ids.has(t), n.id + t);
    assert.ok(!/undefined|NaN/.test(gallerySentence(n.id)), n.id);
  }
});

test('every question page has its own title', async () => {
  const { QUESTIONS, questionTitle } = await import('../src/lib/seo/questions');
  const titles = QUESTIONS.map(questionTitle);
  const dupes = titles.filter((t, i) => titles.indexOf(t) !== i);
  assert.deepEqual(dupes, []);
  assert.ok(titles.every(t => t.length <= 70));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import changelog from '../content/changelog.json';
import { getFounder } from '../src/lib/founders';
import { NICHES, TEMPLATES, templateSources, templateVariants } from '../src/lib/seo/templates';
import { DEBATES } from '../src/lib/seo/debates';
import { MCP_CLIENTS, MCP_URL } from '../src/lib/seo/mcp-clients';
import { NAV_GROUPS, FOOTER_EXTRA } from '../src/lib/site-nav';

test('templates fill every niche without leaking undefined values', () => {
  for (const t of TEMPLATES) {
    const variants = templateVariants(t);
    assert.equal(variants.length, NICHES.length);
    for (const v of variants) for (const b of v.blocks) assert.ok(!/undefined|NaN/.test(b.body), `${t.slug}/${v.id}/${b.title}`);
    assert.ok(templateSources(t).length > 0, t.slug + ' has no sourced decisions');
  }
  const fitness = templateVariants(TEMPLATES[0]).find(v => v.id === 'health-fitness')!;
  assert.ok(fitness.blocks.some(b => b.body.includes('28.1%')), 'category trial-to-paid appears in the paywall template');
  const saas = templateVariants(TEMPLATES[0]).find(v => v.id === 'saas')!;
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
  for (const path of ['/benchmarks', '/questions', '/templates', '/debates', '/about', '/changelog', '/connect/tools']) assert.ok(hrefs.includes(path), path);
});

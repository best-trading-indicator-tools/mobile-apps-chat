import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import demand from '../content/seo-keywords.json';
import research from '../docs/seo-keyword-candidates.json';
import { GOOGLE_FLOOR, SOURCES, clearsBar, searches } from '../scripts/keyword-demand.mjs';
import catalog from '../src/data/blog.generated.json';
import { GROWTH_TOOLS } from '../src/lib/growth-tools';
import { TOOL_RELEASES } from '../src/lib/tool-calendar';
import { PERSONA_ROSTER } from '../src/lib/founders';
import { GLOSSARY, getTerm } from '../src/lib/seo/glossary';

// December 4, 2026: 56 articles earned 41 Google impressions in 28 days. 42 of the 60 queries they
// aimed at had no measurable searches, and glossary titles dropped the words people search with.

type Entry = { keyword: string; volume: number; difficulty: number | null; google?: string; measured: string; kind: string; status: string; target?: string };
const entries = demand.keywords as Entry[];
const POSTS = new Set(catalog.map(post => post.slug));
const TOOLS = new Set([...GROWTH_TOOLS.map(tool => tool.slug), ...Object.keys(TOOL_RELEASES)]);
const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ');

test('every measured keyword is well formed and listed once', () => {
  assert.equal(new Set(entries.map(entry => entry.keyword)).size, entries.length, 'duplicate keyword');
  for (const entry of entries) {
    assert.equal(entry.keyword, entry.keyword.toLowerCase().trim(), entry.keyword);
    assert.ok(Number.isInteger(entry.volume) && entry.volume >= 0, entry.keyword);
    assert.match(entry.measured, /^\d{4}-\d{2}-\d{2}$/, entry.keyword);
    if (entry.google !== undefined) assert.ok(entry.google in GOOGLE_FLOOR, `${entry.keyword}: unknown Google range ${entry.google}`);
    assert.ok(['article', 'tool', 'glossary', 'page', 'mentor'].includes(entry.kind), entry.keyword);
    assert.ok(['open', 'live', 'skip'].includes(entry.status), entry.keyword);
    assert.equal(entry.status === 'live', Boolean(entry.target), `${entry.keyword}: only a live keyword has a target`);
    assert.ok(!demand.noDemand.keywords.includes(entry.keyword), `${entry.keyword} is also listed without demand`);
  }
});

test('an open keyword is worth writing for', () => {
  for (const entry of entries.filter(item => item.status === 'open')) {
    assert.ok(clearsBar(entry, demand), `${entry.keyword}: ${searches(entry)} searches, difficulty ${entry.difficulty}`);
  }
});

// December 4, 2026: the keyword database gave "app ideas" 70 searches a month while Google Keyword
// Planner showed 1K-10K. Google's lower bound counts, so a broad phrase is not thrown away.
test("Google's own range counts when the keyword database understates a search", () => {
  assert.equal(searches({ volume: 70, google: '1K-10K' }), 1000);
  assert.equal(searches({ volume: 5400, google: '1K-10K' }), 5400);
  assert.equal(searches({ volume: 0 }), 0);
  assert.ok(clearsBar({ volume: 0, difficulty: 12, google: '100-1K' }, demand));
  assert.ok(!clearsBar({ volume: 0, difficulty: 12, google: '10-100' }, demand));
  assert.ok(!clearsBar({ volume: 900, difficulty: demand.maxDifficulty + 1, google: '1K-10K' }, demand));
});

test('a candidate is a phrase nobody has measured yet, with where it was seen', () => {
  const measured = new Set([...entries.map(entry => entry.keyword), ...demand.noDemand.keywords]);
  const seen = new Set<string>();
  for (const item of research.candidates as { keyword: string; sources: string[]; google?: string; seen: string }[]) {
    assert.equal(item.keyword, item.keyword.toLowerCase().trim(), item.keyword);
    assert.ok(!seen.has(item.keyword), `${item.keyword} is listed twice`);
    seen.add(item.keyword);
    assert.ok(!measured.has(item.keyword), `${item.keyword} is already measured: remove the candidate`);
    assert.ok(!(research.dropped as string[]).includes(item.keyword), `${item.keyword} was dropped`);
    assert.ok(item.sources.length > 0 && item.sources.every(source => SOURCES.includes(source)), `${item.keyword}: sources`);
    if (item.google !== undefined) assert.ok(item.google in GOOGLE_FLOOR, `${item.keyword}: unknown Google range`);
    assert.match(item.seen, /^\d{4}-\d{2}-\d{2}$/, item.keyword);
  }
});

test('a live keyword points at a page that exists', () => {
  for (const { keyword, target } of entries.filter(item => item.status === 'live')) {
    const [, section, slug] = target!.split('/');
    if (section === 'blog') assert.ok(POSTS.has(slug), `${keyword} → ${target}`);
    else if (section === 'glossary') assert.ok(getTerm(slug), `${keyword} → ${target}`);
    else if (section === 'tools') assert.ok(TOOLS.has(slug), `${keyword} → ${target}`);
    else if (section === 'chat') assert.ok(PERSONA_ROSTER.some(person => person.slug === slug), `${keyword} → ${target}`);
    else assert.ok(['ideas', 'paywalls', 'apps'].includes(section), `${keyword} → ${target}`);
  }
});

test('each glossary title leads with the words people search and each heading is a question', () => {
  for (const term of GLOSSARY) {
    assert.ok(term.seoTitle.length >= 20 && term.seoTitle.length <= 60, `${term.slug}: title is ${term.seoTitle.length} characters`);
    assert.match(term.heading, /^What (is|are|does) .+\?$/, term.slug);
  }
  // The qualifier used to be dropped: "Coupon", "Testing tracks", "What is GEO?".
  const expected: Record<string, string> = {
    'generative-engine-optimization': 'generative engine optimization', 'stripe-coupon': 'stripe coupon', proration: 'stripe proration',
    'google-play-testing-tracks': 'google play testing tracks', 'staged-rollout': 'staged rollout google play', 'phased-release': 'app store phased release',
    mrr: 'monthly recurring revenue', ltv: 'customer lifetime value formula', 'churn-rate': 'churn rate formula', roas: 'what is roas',
    'payback-period': 'cac payback period', 'virality-coefficient': 'viral coefficient', 'small-business-program': 'app store small business program',
  };
  for (const [slug, phrase] of Object.entries(expected)) {
    const title = words(getTerm(slug)!.seoTitle);
    for (const word of words(phrase)) assert.ok(title.includes(word), `${slug}: "${word}" missing from "${getTerm(slug)!.seoTitle}"`);
  }
  assert.equal(new Set(GLOSSARY.map(term => term.seoTitle)).size, GLOSSARY.length, 'duplicate glossary title');
});

test('the newest-articles teaser does not make every article look changed to search engines', () => {
  // It sits on every article and changes each midnight; counting it resubmitted the whole blog to IndexNow daily.
  assert.match(readFileSync('src/components/NewsletterSignup.tsx', 'utf8'), /preview\.length > 0 && <div data-search-ignore=""/);
  assert.match(readFileSync('scripts/submit-search-updates.mjs', 'utf8'), /\[data-search-ignore\]'\)\.remove\(\)/);
});

test('articles written under the demand rule name a measured keyword', () => {
  assert.ok(existsSync('scripts/blog-keywords.mjs'));
  for (const post of (catalog as { slug: string; date: string; keyword?: string }[]).filter(item => item.date >= '2026-12-05')) {
    const entry = entries.find(item => item.keyword === post.keyword?.toLowerCase());
    assert.ok(entry && entry.target === '/blog/' + post.slug, `${post.slug} has no measured keyword`);
  }
});

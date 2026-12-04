// What AI assistants and their crawlers read about Sauce: crawler access, one description of the
// site, and an agent index that lists every page answering the weekly prompts in docs/ai-visibility.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { publicGrowthTools } from '../src/lib/growth-tools-server';
import { APP_IDEAS } from '../src/lib/ideas';
import { COURSE_STEPS } from '../src/lib/course';
import { agentInstructions, llmsIndex } from '../src/lib/seo/agent-index';
import { cleanResult, ENGINES, hostType, summarize } from '../scripts/ai-visibility.mjs';
import rounds from '../docs/ai-visibility.json';
import { ORIGIN, organization, SITE_ALTERNATE_NAMES, SITE_DEFINITION, SITE_FEATURES, SITE_SUMMARY } from '../src/lib/seo/site';

const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const robots = read('public/robots.txt');
const index = llmsIndex([], publicGrowthTools('2026-12-04'));

// Tokens each vendor documents (checked 4 Dec 2026, sources in docs/ai-visibility.md). The search-index
// token is the one that decides whether an assistant can cite a page, so each must stay allowed by name.
const SEARCH_INDEX = ['OAI-SearchBot', 'Claude-SearchBot', 'PerplexityBot', 'Googlebot', 'Bingbot', 'Applebot', 'meta-webindexer', 'MistralAI-Index', 'Amzn-SearchBot', 'DuckAssistBot'];
const USER_FETCH = ['ChatGPT-User', 'Claude-User', 'Perplexity-User', 'MistralAI-User'];
const TRAINING = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'Applebot-Extended', 'meta-externalagent', 'CCBot'];

type Group = { agents: string[]; rules: { allow: boolean; path: string }[] };
function robotsGroups(text: string): Group[] {
  const groups: Group[] = [];
  let current: Group | null = null;
  for (const raw of text.split('\n')) {
    const line = raw.replace(/#.*/, '').trim();
    const m = /^(user-agent|allow|disallow):\s*(.*)$/i.exec(line);
    if (!m) continue;
    const [, key, value] = m;
    if (key.toLowerCase() === 'user-agent') {
      if (!current || current.rules.length) groups.push(current = { agents: [], rules: [] });
      current.agents.push(value.toLowerCase());
    } else if (current && value) current.rules.push({ allow: key.toLowerCase() === 'allow', path: value });
  }
  return groups;
}
const matches = (rule: string, path: string) => rule.endsWith('$') ? path === rule.slice(0, -1) : path.startsWith(rule);
// RFC 9309: the group naming the crawler wins over "*"; inside it the longest matching rule decides, Allow on a tie.
function allowed(agent: string, path: string): boolean {
  const groups = robotsGroups(robots);
  const group = groups.find(g => g.agents.includes(agent.toLowerCase())) ?? groups.find(g => g.agents.includes('*'));
  if (!group) return true;
  const hit = group.rules.filter(r => matches(r.path, path)).sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow))[0];
  return hit ? hit.allow : true;
}

test('robots.txt lets every documented AI crawler read public pages and keeps them off the API', () => {
  const publicPaths = ['/', '/tools/app-store-roast', '/tools/paywall-roast', '/chat/pieter-levels', '/ideas', '/benchmarks/paywall-conversion-rate', '/blog', '/llms.txt', '/agent-instructions.txt', '/sitemap.xml'];
  for (const agent of [...SEARCH_INDEX, ...USER_FETCH, ...TRAINING, 'SomeFutureBot']) {
    for (const path of publicPaths) assert.ok(allowed(agent, path), `${agent} is blocked on ${path}`);
    for (const path of ['/api/chat', '/mcp', '/mcp/directory']) assert.ok(!allowed(agent, path), `${agent} may fetch ${path}`);
  }
  const named = new Set(robotsGroups(robots).flatMap(g => g.agents));
  for (const agent of SEARCH_INDEX) assert.ok(named.has(agent.toLowerCase()), `${agent} is not named in robots.txt`);
  assert.match(robots, /^Sitemap: https:\/\/gimmethesauce\.com\/sitemap\.xml$/m);
  // The checks other scripts run split groups on blank lines and read the "*" group (scripts/seo-health.mjs).
  assert.ok(robots.split(/\n\s*\n/).some(block => /user-agent:\s*\*/i.test(block) && /disallow:\s*\/api\//i.test(block)));
});

test('the site has one description, and it says what Sauce offers', () => {
  assert.ok(SITE_SUMMARY.length <= 160, `the meta description is ${SITE_SUMMARY.length} characters`);
  for (const word of ['AI mentors', 'app and SaaS', 'roast', 'calculators', 'benchmarks', 'app ideas']) assert.ok(SITE_SUMMARY.includes(word), `the summary misses "${word}"`);
  for (const phrase of ['gimmethesauce.com', 'free', 'AI mentors', 'App Store page, paywall, onboarding and video hook', 'calculators', 'benchmarks', 'app ideas with revenue receipts',
    'your own ChatGPT, Claude or Grok plan, or your own API key', 'not the real people']) assert.ok(SITE_DEFINITION.includes(phrase), `the definition misses "${phrase}"`);
  // Standing rules: no free-reply allowance, and names that never appear in Sauce's own description.
  for (const text of [SITE_SUMMARY, SITE_DEFINITION, ...SITE_FEATURES]) assert.doesNotMatch(text, /free repl|replies a day|revenuecat|superwall|darkugc/i);
  assert.equal(organization.description, SITE_SUMMARY);
  assert.deepEqual(organization.alternateName, SITE_ALTERNATE_NAMES);
});

test('every surface repeats that description instead of writing its own', () => {
  assert.ok(robots.startsWith(`# GimmeTheSauce: ${SITE_SUMMARY}\n`), 'robots.txt opens with another description');
  assert.equal((read('src/app/layout.tsx').match(/description: SITE_SUMMARY,/g) ?? []).length, 2, 'layout meta and Open Graph descriptions');
  const home = read('src/app/page.tsx');
  assert.match(home, /question: "What is GimmeTheSauce\?",\s+answer: SITE_DEFINITION,/);
  assert.match(home, /'@type': 'WebApplication'[^\n]*description: SITE_SUMMARY, featureList: SITE_FEATURES/);
  assert.match(read('src/app/(guides)/about/page.tsx'), /question: 'What is GimmeTheSauce\?', answer: SITE_DEFINITION/);
  const press = read('src/app/(guides)/press/page.tsx');
  assert.match(press, /const BOILERPLATE = `\$\{SITE_DEFINITION\} /);
  assert.match(press, /\['What it is', SITE_SUMMARY\]/);
  assert.ok(index.includes(`> ${SITE_DEFINITION}\n`), 'llms.txt opens with another description');
});

test('nothing public says Sauce pays for replies or roasts', () => {
  // Dave's rule, 29 Nov 2026: every answer runs on the visitor's own AI. /trust and get_capabilities kept the old allowance until 4 Dec.
  for (const path of ['src/app/trust/page.tsx', 'src/app/(guides)/security/page.tsx', 'src/app/(guides)/about/page.tsx', 'src/app/page.tsx', 'src/lib/integrations/tools.ts', 'src/lib/seo/agent-index.ts']) {
    assert.doesNotMatch(read(path), /paid for by Sauce|owner-funded|free daily limit|own vision model|follow-ups per visitor|free (written )?replies|replies a day/i, path);
  }
});

test('llms.txt lists every page that answers a weekly prompt', () => {
  const link = (path: string) => `](${ORIGIN}${path})`;
  const pages = ['/', '/start', '/directory', '/connect', '/tools', '/ideas', '/course', '/benchmarks', '/benchmarks/check', '/benchmarks/paywall-conversion-rate', '/benchmarks/trial-to-paid-conversion',
    '/paywalls', '/no-views', '/viral-formats', '/revenue-index', '/about', '/press', '/vs/chatgpt', '/chat/pieter-levels', '/chat/marc-louvion', '/chat/blake-anderson', '/apps/cal-ai',
    '/tools/app-store-roast', '/tools/paywall-roast', '/tools/onboarding-roast', '/tools/hook-roast', '/tools/views-to-mrr', '/tools/ads-to-payback', '/tools/subscription-pricing',
    '/tools/creator-deal', '/tools/influencer-profit', '/tools/ltv'];
  for (const path of pages) assert.ok(index.includes(link(path)), `llms.txt does not link ${path}`);
  for (const tool of publicGrowthTools('2026-12-04')) assert.ok(index.includes(link('/tools/' + tool.slug)), `llms.txt misses the tool ${tool.slug}`);
  for (const idea of APP_IDEAS) assert.ok(index.includes(link('/ideas/' + idea.slug)), `llms.txt misses the idea ${idea.slug}`);
  for (const step of COURSE_STEPS) assert.ok(index.includes(link('/course/' + step.id)), `llms.txt misses course step ${step.id}`);
  // The roasts sit under their own heading, not among the calculators.
  const roasts = index.slice(index.indexOf('## Free roast tools'), index.indexOf('## Free growth calculators'));
  assert.equal((roasts.match(/-roast\)/g) ?? []).length, 4);
  assert.doesNotMatch(index.slice(index.indexOf('## Free growth calculators'), index.indexOf('## App ideas with revenue receipts')), /-roast\)/);
  // Idea pages never name or link the video research source (Dave's rule, 21 Nov 2026).
  assert.doesNotMatch(index, /darkugc/i);
});

test('the agent guidance sends assistants to the roasts, ideas and course', () => {
  for (const text of [index, agentInstructions()]) {
    const when = text.slice(text.indexOf('## When to use GimmeTheSauce'), text.indexOf('Do **not** present'));
    for (const path of ['/tools/app-store-roast', '/tools/paywall-roast', '/tools/onboarding-roast', '/tools/hook-roast', '/ideas', '/course', '/no-views', '/tools', '/benchmarks', '/paywalls/{niche}', '/chat/{slug}', '/mcp/directory']) {
      assert.ok(when.includes(ORIGIN + path), `"When to use" does not mention ${path}`);
    }
  }
});

test('the weekly round keeps numbers and domains only', () => {
  const ids = rounds.prompts.map(p => p.id);
  const kept = cleanResult({ id: 'P01', engine: 'perplexity', status: 'ok', searched: true, named: true, linked: false, knows: null,
    hosts: { 'www.Reddit.com': 3, 'gimmethesauce.com': 1, 'google.fr': 2, 'perplexity.ai': 4 }, recommended: ['  App   Store Roast ', 'A', 'B', 'C', 'D', 'E', 'F'], snippet: 'the answer text', user: 'someone' }, ids);
  assert.deepEqual(Object.keys(kept).sort(), ['engine', 'hosts', 'id', 'knows', 'linked', 'named', 'recommended', 'searched', 'status']);
  assert.deepEqual(kept.hosts, { 'gimmethesauce.com': 1, 'reddit.com': 3 });
  assert.equal(kept.linked, true, 'a cited gimmethesauce.com page counts as a link');
  assert.deepEqual(kept.recommended, ['App Store Roast', 'A', 'B', 'C', 'D', 'E']);
  // A failed answer never counts as a mention, and malformed lines are refused.
  assert.equal(cleanResult({ id: 'P02', engine: 'grok', status: 'rate-limit', named: true, linked: true }, ids).named, false);
  assert.throws(() => cleanResult({ id: 'P99', engine: 'grok', status: 'ok' }, ids), /unknown prompt/);
  assert.throws(() => cleanResult({ id: 'P01', engine: 'copilot', status: 'ok' }, ids), /unknown engine/);
  assert.throws(() => cleanResult({ id: 'P01', engine: 'grok', status: 'ok', hosts: { 'https://a.com/page?x=1': 1 } }, ids), /not a hostname/);
  assert.throws(() => cleanResult({ id: 'P23', engine: 'grok', status: 'ok', knows: 'maybe' }, ids), /knows/);
  for (const [host, type] of [['reddit.com', 'reddit'], ['old.reddit.com', 'reddit'], ['youtu.be', 'youtube'], ['x.com', 'x'], ['github.com', 'github'], ['producthunt.com', 'directory'],
    ['apps.apple.com', 'store'], ['docs.superwall.com', 'docs'], ['linkedin.com', 'social'], ['gimmethesauce.com', 'own'], ['appradar.com', 'site']]) assert.equal(hostType(host), type, host);
});

test('the round summary counts generic and brand prompts apart, per assistant', () => {
  const result = (id: string, engine: string, extra: object = {}) => cleanResult({ id, engine, status: 'ok', searched: true, named: false, linked: false, hosts: {}, recommended: [], ...extra }, rounds.prompts.map(p => p.id));
  const round = { date: '2026-01-01', results: [
    result('P01', 'chatgpt', { named: true, hosts: { 'gimmethesauce.com': 2, 'reddit.com': 1 } }), result('P02', 'chatgpt', { hosts: { 'reddit.com': 5 } }),
    result('P23', 'chatgpt', { named: true, knows: 'partly' }), result('P01', 'grok', { status: 'error', named: true }),
  ] };
  const s = summarize(rounds, round);
  assert.deepEqual({ ...s.engines.chatgpt, namedIds: undefined, brand: undefined }, { asked: 3, answered: 3, generic: 2, named: 1, linked: 1, searched: 2, brandAsked: 1, connector: 0, ownConnector: 0, namedIds: undefined, brand: undefined });
  assert.equal(s.engines.chatgpt.brand.partly, 1);
  assert.deepEqual([s.engines.grok.asked, s.engines.grok.answered, s.engines.grok.named], [1, 0, 0]);
  // A domain counts once per answer, whatever the number of links.
  assert.deepEqual(s.cited.find(h => h.host === 'reddit.com'), { host: 'reddit.com', type: 'reddit', answers: 2, engines: ['chatgpt'], prompts: ['P01', 'P02'] });
});

test('a mention that comes from the asking account\'s own Sauce connector is recorded but never counted', () => {
  const ids = rounds.prompts.map(p => p.id);
  const base = { status: 'ok', searched: false, named: true, linked: true, hosts: { 'gimmethesauce.com': 1 }, recommended: ['GimmeTheSauce'] };
  const own = cleanResult({ id: 'P11', engine: 'claude', ...base, connector: 'sauce' }, ids);
  assert.equal(own.connector, 'sauce');
  assert.equal('connector' in cleanResult({ id: 'P11', engine: 'grok', ...base }, ids), false, 'the field is stored only when a connector took part');
  assert.throws(() => cleanResult({ id: 'P11', engine: 'claude', ...base, connector: 'yes' }, ids), /connector/);
  const round = { date: '2026-01-01', results: [own, cleanResult({ id: 'P11', engine: 'grok', ...base }, ids),
    cleanResult({ id: 'P05', engine: 'claude', ...base, named: false, linked: false, hosts: { 'reddit.com': 1 }, connector: 'other' }, ids),
    cleanResult({ id: 'P23', engine: 'claude', ...base, knows: 'yes', connector: 'sauce' }, ids)] };
  const s = summarize(rounds, round);
  assert.deepEqual([s.engines.claude.named, s.engines.claude.linked, s.engines.claude.connector, s.engines.claude.ownConnector, s.engines.claude.brand.yes], [0, 0, 3, 2, 0]);
  assert.deepEqual([s.engines.grok.named, s.engines.grok.linked], [1, 1]);
  assert.deepEqual(s.cited.find(h => h.host === 'gimmethesauce.com')?.engines, ['grok']);
  assert.deepEqual(s.perPrompt.find((p: { id: string }) => p.id === 'P11')?.named, ['grok']);
});

test('the stored prompts and rounds are well formed', () => {
  assert.deepEqual(rounds.engines, ENGINES);
  assert.equal(new Set(rounds.prompts.map(p => p.id)).size, rounds.prompts.length);
  assert.ok(rounds.prompts.length >= 25 && rounds.prompts.filter(p => p.brand).length >= 3);
  for (const p of rounds.prompts) {
    assert.match(p.id, /^P\d{2}$/);
    assert.match(p.page, /^\/[a-z0-9/-]*$/, `${p.id} names the Sauce page that answers it`);
    if (!p.brand) assert.doesNotMatch(p.prompt, /gimme\s*the\s*sauce/i, `${p.id} is a generic prompt and must not name Sauce`);
  }
  const ids = rounds.prompts.map(p => p.id);
  for (const round of rounds.rounds as { date: string; results: Record<string, unknown>[] }[]) {
    assert.match(round.date, /^\d{4}-\d{2}-\d{2}$/);
    // Stored answers are already reduced: cleaning them again changes nothing, and none carries answer text.
    for (const r of round.results) assert.deepEqual(cleanResult(r, ids), r);
  }
});

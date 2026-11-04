import test from 'node:test';
import assert from 'node:assert/strict';
import { createKnowledgeLogger, measureKnowledge } from '../src/lib/knowledge-health/runtime';
import { createIndexReader } from '../src/lib/search/index-store';
import { assess, appendHistory, readHistory, markdownReport, percentile, type Snapshot } from '../src/lib/knowledge-health/report';
import { searchSources, personaContext } from '../src/lib/integrations/context';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import { contentId } from '../src/lib/search/corpus';
import { mintSearchToken, queryTokens, retrieveHybrid } from '../src/lib/search/retrieval';

const snapshot = (overrides: Partial<Snapshot['metrics']> = {}, day = 4): Snapshot => ({
  at: `2026-11-${String(day).padStart(2, '0')}T00:00:00.000Z`, sha: 'a'.repeat(40), cohort: 'v1-linux-x64-node24',
  metrics: { indexBytes: 16_000_000, generatedDataBytes: 2_000_000, publicCatalogBytes: 800_000,
    passages: 1600, vectors: 1600, mentors: 59, indexLoadMs: 30, moduleLoadMs: 500, corpusPrepareMs: 20, rssBytes: 160_000_000,
    hybridP95Ms: 2, lexicalP95Ms: 1, webContextP95Ms: 3, integrationP95Ms: 2, worstFounderHybridP95Ms: 5, ...overrides },
});

test('runtime logs whitelist numeric fields and fixed event/outcome names', () => {
  const lines: string[] = [];
  const log = createKnowledgeLogger({ enabled: () => true, now: () => 0, write: line => lines.push(line) });
  log('hybrid_rank', 1.23456, { passages: 88, bytes: NaN, vectors: -1, query: 'private question', key: 'secret' } as never);
  log('private question' as never, 1);
  log('query_vector', 5, {}, 'secret' as never);
  assert.deepEqual(JSON.parse(lines[0]), { marker: 'sauce_knowledge_health', version: 1, event: 'hybrid_rank', severity: 'ok',
    durationMs: 1.23, outcome: 'ok', callsSinceLastLog: 1, slowSinceLastLog: 0, failuresSinceLastLog: 0, passages: 88 });
  assert.equal(lines.length, 2);
  assert.ok(!lines.join('').includes('secret'));
  assert.ok(!lines.join('').includes('private question'));
  assert.equal(JSON.parse(lines[1]).outcome, 'error');
});

test('sampled logging is bounded during both healthy traffic and failures', () => {
  let now = 0; const lines: string[] = [];
  const log = createKnowledgeLogger({ enabled: () => true, now: () => now, write: line => lines.push(line) });
  log('hybrid_rank', 1);
  for (let i = 0; i < 999; i++) log('hybrid_rank', 200);
  assert.equal(lines.length, 1);
  now = 10_000; log('hybrid_rank', 200);
  assert.equal(lines.length, 2);
  assert.equal(JSON.parse(lines[1]).slowSinceLastLog, 1000);
  assert.equal(JSON.parse(lines[1]).severity, 'critical');
  now = 20_000;
  for (let i = 0; i < 99; i++) log('hybrid_rank', 1);
  assert.equal(lines.length, 2);
  log('hybrid_rank', 1);
  assert.equal(lines.length, 3);
});

test('disabled and broken telemetry cannot interrupt retrieval or expose thrown errors', () => {
  const disabled = createKnowledgeLogger({ enabled: () => false, now: () => { throw Error('clock'); }, write: () => { throw Error('write'); } });
  assert.doesNotThrow(() => disabled('index_load', 100));
  const broken = createKnowledgeLogger({ enabled: () => true, now: () => 1, write: () => { throw Error('secret'); } });
  assert.doesNotThrow(() => broken('index_load', 100));
  const expected = new Error('original failure');
  assert.throws(() => measureKnowledge('web_context', () => { throw expected; }), error => error === expected);
});

test('index loading is cached and transient read failures remain retryable', () => {
  let calls = 0;
  const read = createIndexReader(() => { if (++calls === 1) throw Error('temporary'); return JSON.stringify({ version: 1, vectors: {} }); });
  assert.equal(read(), undefined);
  const result = read();
  assert.equal(read(), result);
  assert.equal(calls, 2);
});

test('guardrails flag exact thresholds, with critical severity taking precedence', () => {
  assert.deepEqual(assess(snapshot(), []).findings, []);
  assert.equal(assess(snapshot({ indexBytes: 50 * 1024 * 1024 }), []).findings[0].severity, 'warning');
  const findings = assess(snapshot({ hybridP95Ms: 150 }), []).findings;
  assert.deepEqual(findings.map(f => f.severity), ['critical']);
});

test('regressions require comparable history and a meaningful absolute increase', () => {
  const history = [1, 2, 3].map(day => snapshot({}, day));
  assert.ok(assess(snapshot({ hybridP95Ms: 30 }), history).findings.some(f => f.metric === 'hybridP95Ms'));
  assert.deepEqual(assess(snapshot({ hybridP95Ms: 5 }), history).findings, []);
  assert.deepEqual(assess(snapshot({ hybridP95Ms: 30 }), history.slice(0, 2)).findings, []);
  assert.deepEqual(assess({ ...snapshot({ hybridP95Ms: 30 }), cohort: 'v1-darwin-arm64-node24' }, history).findings, []);
  assert.equal(assess(snapshot(), [snapshot({}, 5)]).previous, undefined);
});

test('history is validated, bounded and never silently invents a baseline', () => {
  assert.throws(() => readHistory({ version: 1, history: [{ ...snapshot(), metrics: { indexBytes: 'unknown' } }] }));
  const history = Array.from({ length: 100 }, (_, i) => ({ ...snapshot(), at: new Date(Date.UTC(2026, 10, 4) - (100 - i) * 3600_000).toISOString() }));
  const kept = appendHistory(history, snapshot());
  assert.equal(kept.length, 90);
  assert.equal(kept.at(-1)?.sha, snapshot().sha);
  assert.equal(readHistory({ version: 1, history: kept }).length, 90);
  const report = markdownReport(snapshot(), [], [], 'first_run');
  assert.match(report, /No baseline/);
  assert.match(report, /Neither measures full Vercel cold start/);
  assert.match(report, /not a semantic-quality test/);
  assert.throws(() => percentile([], .95));
  assert.equal(percentile([3, 1, 2], .95), 3);
});

test('website, MCP and portable HTTP paths log durations without changing results or recording questions', t => {
  const old = process.env.SAUCE_KNOWLEDGE_HEALTH;
  const query = 'private-canary: customer acquisition';
  const founder = getFounder('julia-pintar')!;
  process.env.SAUCE_KNOWLEDGE_HEALTH = 'disabled';
  const before = searchSources({ slug: founder.slug, query, limit: 5 });
  const lines: string[] = [];
  t.mock.method(console, 'info', (line: string) => lines.push(line));
  process.env.SAUCE_KNOWLEDGE_HEALTH = 'enabled';
  try {
    assert.deepEqual(searchSources({ slug: founder.slug, query, limit: 5 }), before);
    personaContext({ slug: founder.slug, question: query, mode: 'normal' });
    buildChatPrompt(founder, [{ role: 'user', content: query }], 'normal', [founder.slug], null);
    assert.deepEqual(lines.map(line => JSON.parse(line).event).sort(), ['integration_context', 'integration_sources', 'web_context']);
    assert.ok(!lines.join('').includes('private-canary'));
  } finally { if (old === undefined) delete process.env.SAUCE_KNOWLEDGE_HEALTH; else process.env.SAUCE_KNOWLEDGE_HEALTH = old; }
});

test('hybrid timings cover cold loading, token reuse and ranking without logging secrets or calling a provider', async t => {
  const names = ['SAUCE_KNOWLEDGE_HEALTH', 'SAUCE_HYBRID_SEARCH', 'SAUCE_RETRIEVAL_SECRET', 'SAUCE_EMBEDDING_API_KEY'] as const;
  const saved = names.map(name => process.env[name]);
  const secret = 'private-secret-canary', userKey = 'private-key-canary', question = 'private-query-canary: customer acquisition';
  Object.assign(process.env, { SAUCE_KNOWLEDGE_HEALTH: 'enabled', SAUCE_HYBRID_SEARCH: 'enabled', SAUCE_RETRIEVAL_SECRET: secret, SAUCE_EMBEDDING_API_KEY: 'unused' });
  const lines: string[] = [];
  t.mock.method(console, 'info', (line: string) => lines.push(line));
  t.mock.method(globalThis, 'fetch', async () => { throw Error('No network allowed'); });
  const hash = contentId(`${contentId(userKey)}\n${JSON.stringify(queryTokens(question, ''))}`);
  const token = mintSearchToken(Array(512).fill(.1), hash, secret);
  try {
    const result = await retrieveHybrid('julia-pintar', [{ role: 'user', content: question }], ['julia-pintar'], userKey, token, undefined, { key: 'actor', ip: 'ip' });
    assert.ok(result.selection);
    assert.ok(result.token);
    const events = lines.map(line => JSON.parse(line).event);
    for (const event of ['index_load', 'corpus_prepare', 'query_vector', 'hybrid_rank', 'hybrid_total']) assert.ok(events.includes(event), event);
    for (const value of [secret, userKey, question, hash, token]) assert.ok(!lines.join('').includes(value));
  } finally {
    names.forEach((name, i) => { if (saved[i] === undefined) delete process.env[name]; else process.env[name] = saved[i]; });
  }
});

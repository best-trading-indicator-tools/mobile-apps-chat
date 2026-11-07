import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import { originalOrAuditedRevenue } from './revenue-refresh-assertion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { getFounder, PERSONA_ROSTER } from '../src/lib/founders';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { PERSONAS } from '../src/data/personas.generated';
import { listPersonas } from '../src/lib/integrations/catalog';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { MODES } from '../src/lib/modes';
import { detectProblemTopics, recommendMentors } from '../src/lib/problem-brief';
import { POST } from '../src/app/api/chat/route';
import { retrieveKnowledge } from '../src/lib/knowledge';
import deepening from '../content/research/mentor-deepening-2026-10-30.json';
import continuation from '../content/research/thin-founder-depth-2026-11-01.json';

const additions = [
  ['david-park', 'David Park', 'Jenni', 'influencer partnerships'],
  ['matt-gittleson', 'Matt Gittleson', '@mattgittleson', 'UGC program'],
  ['jake-motyl', 'Jake Motyl', '@jakewilliammo', 'sorority campus launch'],
  ['oliver-brocato', 'Oliver Brocato', '@oliverbrocato', 'copycat takedown'],
  ['shamus-madan', 'Shamus Madan', '@shamusmadan', 'copywriting'],
  ['david-im', 'David Im', 'Sume', 'AI growth'],
] as const;

test('new mentors have distinct sourced packs, portraits and live integration discovery', () => {
  for (const [slug, name, query] of additions) {
    const founder = getFounder(slug)!;
    assert.equal(founder.name, name);
    originalOrAuditedRevenue(founder, () => assert.equal(founder.mrr, null, 'annual figures are not verified MRR'));
    assert.equal(founder.starters.length, 6);
    assert.ok(existsSync(new URL(`../public${founder.avatar}`, import.meta.url)));
    assert.ok(listPersonas(query).personas.some(p => p.slug === slug), query);
    assert.ok(KNOWLEDGE[slug].length >= 3);
    assert.equal(new Set(KNOWLEDGE[slug].map(d => d.url)).size, KNOWLEDGE[slug].length);
    for (const source of KNOWLEDGE[slug]) {
      assert.match(source.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(source.checkedAt >= '2026-10-30');
      assert.ok(source.summary.length > 150);
      assert.ok(founder.library?.some(item => item.id === source.id && item.url === source.url));
    }
    assert.match(PERSONAS[slug], /Sauce editorial synthesis/);
  }
  assert.equal(PERSONA_ROSTER.filter(p => p.slug === 'matt-epstein').length, 1);
  assert.ok(listPersonas('@mattepstein').personas.some(p => p.slug === 'matt-epstein'));
});

test('matching recommends the new specialist for each concrete problem while keeping initial teams small', () => {
  for (const [slug, , , problem] of additions) {
    const topic = detectProblemTopics(problem)[0];
    assert.ok(topic, problem);
    const team = recommendMentors({ topicId: topic.id, problem, outcome: '', constraints: '', stage: '', product: 'saas', team: true }, PERSONA_ROSTER);
    assert.equal(team[0].slug, slug, problem);
    assert.ok(team.length <= 3);
    if (slug === 'oliver-brocato') assert.ok(!team.some(p => p.slug === 'apple-reviewer'));
  }
});

const deeperQuestions = [
  ['david-park', 'Which confusing features did Jenni remove before finding academic product market fit?', 'unicorn-pmf', 'autocomplete'],
  ['matt-gittleson', 'How do I test whether a UGC format works across creators and integrates the product?', 'ugc-operating-guide', 'removing the product'],
  ['jake-motyl', 'What went wrong with the early event and how did Jake handle cold outreach and event logistics?', 'personal-ipo-operations', 'ice storm'],
  ['oliver-brocato', 'Why did customers ignore the dashboard and what quality checks were missing when a legitimate competitor was reported?', 'outcomes-over-dashboard', 'legitimate competitor'],
  ['shamus-madan', 'How did the live LinkedIn workshop rewrite hooks and clarify the lead magnet?', 'personal-ipo-workshop', 'distracting biography'],
  ['david-im', 'How does the Remix technical workflow preserve timing through frame padding?', 'remix-technical-report', 'low-motion frame padding'],
] as const;

for (const [slug, question, sourceId, detail] of deeperQuestions) {
  test(`${slug}: deeper case research reaches website retrieval and the shared MCP/skill context`, async () => {
    const websiteNotes = retrieveKnowledge(KNOWLEDGE[slug], question);
    const pack = await executeIntegrationTool('get_persona_context', { slug, question, mode: 'normal' }) as {
      persona: { sourceCount: number }; sourceNotes: { id: string; summary: string; url: string }[];
    };
    for (const notes of [websiteNotes, pack.sourceNotes]) {
      const note = notes.find(d => d.id === sourceId);
      assert.ok(note, `${sourceId} should be retrievable for a concrete question`);
      assert.ok(note.summary.includes(detail));
      assert.ok(getFounder(slug)!.sources.some(source => source.url === note.url));
    }
    assert.equal(pack.persona.sourceCount, KNOWLEDGE[slug].length);
  });
}

test('research provenance follows canonical sources without counting mirrors or replacing access limits', () => {
  const urls = new Set<string>();
  for (const persona of deepening.personas) {
    const documents = KNOWLEDGE[persona.slug];
    // This file records the October research batch, not the size of the growing library.
    assert.equal(persona.sourceCount, persona.sources.length);
    assert.ok(persona.sources.every(source => documents.some(document => document.id === source.id)));
    for (const source of persona.sources) {
      const document = documents.find(d => d.id === source.id)!;
      assert.equal(source.url, document.url);
      const newerReview = continuation.people.find(person => person.slug === persona.slug)?.sources.find(review => review.id === source.id);
      assert.equal(newerReview?.evidence ?? source.evidence, document.evidence);
      assert.ok(source.reviewMethod);
      assert.ok(!urls.has(source.url), 'one canonical URL per counted source');
      urls.add(source.url);
    }
  }
  assert.equal(deepening.sourceCount, urls.size);
  assert.ok(!KNOWLEDGE['matt-gittleson'].some(d => d.id === 'superwall-description'));
  assert.ok(!retrieveKnowledge(KNOWLEDGE['shamus-madan'], 'Tom Alder EVC metric conflict views calls').some(d => d.id === 'evc-metric-conflict'), 'an unresolved secondhand metric must not become factual retrieval');
});

test('each new persona keeps its own identity, research and selected mode through MCP and the chat API', async () => {
  const original = globalThis.fetch;
  let payload = '';
  globalThis.fetch = mockAuditFetch(async (url, init) => {
    if (String(url).startsWith('https://developer.apple.com/')) throw new Error('Use dated fallback in isolated test');
    if (!isClaimAuditRequest(init?.body)) payload = String(init?.body);
    return new Response('data: {"choices":[{"delta":{"content":"Here is a proposed next step."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  try {
    for (const [slug, name, , question] of additions) for (const mode of MODES) {
      const pack = await executeIntegrationTool('get_persona_context', { slug, question, mode: mode.id }) as { personaContext: string; voice: string; sourceNotes: { id: string }[] };
      assert.ok(pack.personaContext.includes(name));
      assert.ok(pack.voice.includes(mode.label));
      assert.ok(pack.sourceNotes.length > 0);
      assert.ok(pack.sourceNotes.every(note => KNOWLEDGE[slug].some(d => d.id === note.id)));
      if (slug === 'matt-gittleson') assert.ok(!pack.personaContext.includes("Use Julia Pintar's public research"));
      const response = await POST(new Request('http://localhost/api/chat', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only' },
        body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug, mode: mode.id, messages: [{ role: 'user', content: question }] }),
      }));
      assert.equal(response.status, 200);
      assert.match(await response.text(), /"type":"done"/);
      assert.ok(payload.includes(`KNOWLEDGE PACK: ${name}`));
      assert.ok(payload.includes(`Current conversation mode: ${mode.label}`));
      assert.ok(!payload.includes('You are the Adapty Paywall Roaster'));
      if (slug === 'matt-gittleson') assert.ok(!payload.includes("Use Julia Pintar's public research"));
    }
  } finally { globalThis.fetch = original; }
});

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
    assert.equal(founder.mrr, null, 'annual figures are not verified MRR');
    assert.equal(founder.starters.length, 6);
    assert.ok(existsSync(new URL(`../public${founder.avatar}`, import.meta.url)));
    assert.ok(listPersonas(query).personas.some(p => p.slug === slug), query);
    assert.ok(KNOWLEDGE[slug].length >= 3);
    assert.equal(new Set(KNOWLEDGE[slug].map(d => d.url)).size, KNOWLEDGE[slug].length);
    for (const source of KNOWLEDGE[slug]) {
      assert.equal(source.checkedAt, '2026-10-30');
      assert.ok(source.summary.length > 150);
      assert.ok(PERSONAS[slug].includes(source.url));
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

test('each new persona keeps its own identity, research and selected mode through MCP and the chat API', async () => {
  const original = globalThis.fetch;
  let payload = '';
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith('https://developer.apple.com/')) throw new Error('Use dated fallback in isolated test');
    payload = String(init?.body);
    return new Response('data: {"choices":[{"delta":{"content":"Here is a proposed next step."}}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  };
  try {
    for (const [slug, name, , question] of additions) for (const mode of MODES) {
      const pack = await executeIntegrationTool('get_persona_context', { slug, question, mode: mode.id }) as { personaContext: string; voice: string; sourceNotes: { id: string }[] };
      assert.ok(pack.personaContext.includes(`AI persona of ${name}`));
      assert.ok(pack.voice.includes(`Current conversation mode: ${mode.label}`));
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

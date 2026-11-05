import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import pack from '../content/research/ep-marketing-knowledge.json';
import baseline from '../content/research/mentor-quality-baseline.json';
import { PERSONA_ROSTER, getFounder } from '../src/lib/founders';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { retrieveMarketingKnowledge, MARKETING_EVIDENCE_RULES } from '../src/lib/marketing-knowledge';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import { INTEGRATION_INSTRUCTIONS } from '../src/lib/integrations/context';
import { POST } from '../src/app/api/integrations/route';

const prefix = 'ep-signal-';
const scenarios = baseline.sharedMarketing.decisions.filter(d => d.sourceId.startsWith(prefix));

test('EP covers every public section with searchable notes, without adding a persona', () => {
  assert.equal(pack.coverage.chapters.length, 8);
  assert.equal(pack.documents.length, pack.coverage.sectionCount);
  assert.equal(pack.coverage.sections.length, 73);
  assert.equal(new Set(pack.documents.map(d => d.id)).size, 73);
  assert.equal(new Set(pack.documents.map(d => d.url)).size, 73);
  assert.equal(getFounder('ep'), undefined);
  assert.equal(getFounder('eptwts'), undefined);
  assert.ok(!PERSONA_ROSTER.some(p => p.handle === 'eptwts'));
  assert.ok(!Object.values(KNOWLEDGE).flat().some(d => d.id.startsWith(prefix)));
  for (const [index, note] of pack.documents.entries()) {
    assert.equal(note.url, pack.coverage.sections[index].url);
    assert.match(pack.coverage.sections[index].sourceTextSha256, /^[a-f0-9]{64}$/);
    assert.equal(note.attribution, 'background');
    assert.equal(note.author, 'EP (@eptwts)');
    assert.match(note.coverage, /Section-level synthesis/);
    assert.match(note.limits, /not audited/);
    assert.ok(retrieveMarketingKnowledge(`eptwts ${note.title}`).some(d => d.id === note.id), note.title);
  }
});

test('EP decision evidence reaches every mentor in website, voice and host context', async () => {
  assert.ok(scenarios.length >= 6);
  for (const scenario of scenarios) {
    const expected = retrieveMarketingKnowledge(scenario.question);
    assert.ok(expected.some(d => d.id === scenario.sourceId), scenario.question);
    assert.ok(JSON.stringify(expected).length <= 8000);
    const search = await executeIntegrationTool('search_marketing_knowledge', { query: scenario.question }) as { sources: typeof expected };
    assert.deepEqual(search.sources, expected);
    for (const mentor of PERSONA_ROSTER) {
      const host = await executeIntegrationTool('get_persona_context', { slug: mentor.slug, question: scenario.question }) as { sourceNotes: { id: string }[]; sharedMarketing: { sources: typeof expected } };
      assert.deepEqual(host.sharedMarketing.sources, expected, mentor.slug);
      assert.ok(!host.sourceNotes.some(d => d.id.startsWith(prefix)));
      for (const delivery of [undefined, 'voice'] as const) {
        const web = buildChatPrompt(mentor, [{ role: 'user', content: scenario.question }], 'normal', [mentor.slug], null, false, undefined, delivery);
        for (const note of expected.filter(d => d.id.startsWith(prefix))) assert.ok(web.context.includes(JSON.stringify(note)), `${mentor.slug} ${delivery}`);
      }
    }
  }
});

test('background attribution is consistent while historical claims retain provenance', async () => {
  assert.match(MARKETING_EVIDENCE_RULES, /attribution=background.*without unsolicited author names or citations/);
  assert.match(MARKETING_EVIDENCE_RULES, /historical claims.*actual source/);
  assert.match(INTEGRATION_INSTRUCTIONS, /attribution=background.*without unsolicited attribution or citations/);
  const skill = await readFile(new URL('../skills/sauce-mentors/SKILL.md', import.meta.url), 'utf8');
  assert.match(skill, /attribution=background.*without unsolicited author names or citations/);
  const capabilities = await executeIntegrationTool('get_capabilities', {}) as { sharedMarketing: { epKnowledge: { sections: number; chapters: number } } };
  assert.equal(capabilities.sharedMarketing.epKnowledge.sections, 73);
  assert.equal(capabilities.sharedMarketing.epKnowledge.chapters, 8);
});

test('EP advice respects topic changes, budget and HTTP tool parity', async () => {
  const question = scenarios[0].question;
  assert.deepEqual(retrieveMarketingKnowledge({ focus: 'Fix my Python script', previous: question, app: 'Marketing on X with eptwts' }), []);
  assert.ok(!retrieveMarketingKnowledge('How do I find my first SaaS customers?').some(d => d.id.startsWith(prefix)), 'One generic customer match must not add unrelated writing or strategy notes');
  assert.ok(retrieveMarketingKnowledge({ focus: 'Tell me more', previous: question, app: '' }).some(d => d.id.startsWith(prefix)));
  assert.deepEqual(retrieveMarketingKnowledge(question, 100), []);
  const response = await POST(new Request('https://gimmethesauce.com/api/integrations', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ tool: 'search_marketing_knowledge', arguments: { query: question } }),
  }));
  assert.equal(response.status, 200);
  assert.deepEqual((await response.json()).sources, retrieveMarketingKnowledge(question));
});

import { isClaimAuditRequest } from './helpers/claim-audit';
import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { PERSONA_ROSTER, getFounder, isAdaptyExpert } from '../src/lib/founders';
import { PERSONAS } from '../src/data/personas.generated';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { personaPrompt, modePrompt } from '../src/lib/prompt';
import { MODES } from '../src/lib/modes';
import { retrieveKnowledge } from '../src/lib/knowledge';
import { POST } from '../src/app/api/chat/route';

const marker = 'RELEVANT EXPERIENCE FROM THIS PERSONA\'S OWN PRODUCTS';

test('own-product guidance reaches every human persona but never invents founder experience for report or policy analysts', () => {
  for (const founder of PERSONA_ROSTER) {
    const prompt = personaPrompt(founder, PERSONAS[founder.slug]);
    const independent = isAdaptyExpert(founder) || founder.specialty === 'app-review';
    assert.equal(prompt.includes(marker), !independent, founder.slug);
    if (!independent) {
      const guidance = prompt.split(marker)[1];
      assert.ok(guidance.includes(JSON.stringify(founder.apps.map(app => app.name))), founder.slug);
      for (const guard of ['directly relevant example', 'supporting source link', 'only if the source reports it', 'team/co-founder work, client work', 'skip the anecdote', 'Do not repeat a story', 'Shared paywall/subscription benchmarks']) assert.ok(guidance.includes(guard), `${founder.slug}: ${guard}`);
    }
  }
  for (const mode of MODES) {
    assert.match(modePrompt(mode), /Mode requests for stories or numbers never authorize invented experience/);
    assert.ok(!modePrompt(mode, true).includes('own-product example'));
  }
});

test('relevant own-product source notes are available without unverified leads being promoted', () => {
  const notes = retrieveKnowledge(KNOWLEDGE['marc-louvion'], 'My SaaS onboarding is losing users before activation. How do I shorten the path to value?');
  const datafast = notes.find(d => d.url === 'https://newsletter.marclou.com/p/how-i-grew-my-saas-to-5k-mrr');
  assert.ok(datafast);
  assert.equal(datafast.evidence, 'verified');
  assert.match(datafast.summary, /Marc describes/);
  assert.match(datafast.summary, /onboarding/);
  assert.ok(notes.every(d => !['reference', 'secondary'].includes(d.evidence)));
});

test('chat requests preserve the selected founder, their examples, selected tone and previous stories for follow-ups', async () => {
  const original = globalThis.fetch;
  let payload: { messages: { role: string; content: string }[] };
  globalThis.fetch = mockAuditFetch(async (url, init) => {
    if (String(url).startsWith('https://developer.apple.com/')) throw new Error('isolated test: checked policy fallback');
    if (!isClaimAuditRequest(init?.body)) payload = JSON.parse(String(init?.body));
    return new Response('data: {"choices":[{"delta":{"content":"Apply the principle to your first useful result."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  try {
    for (const slug of ['marc-louvion', 'alex-slater']) {
      for (const mode of ['normal', 'roast', 'deep']) {
        const prior = slug === 'marc-louvion' ? 'For DataFast, the goal was useful revenue attribution.' : 'For Quittr, the team focused on onboarding and creator distribution.';
        const response = await POST(new Request('http://localhost/api/chat', {
          method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
          body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug, mode,
            messages: [{ role: 'user', content: 'How should I improve onboarding activation?' }, { role: 'assistant', content: prior }, { role: 'user', content: 'Which step would you change first for my app?' }] }),
        }));
        assert.equal(response.status, 200);
        assert.match(await response.text(), /"type":"done"/);
        const system = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
        assert.ok(system.includes(marker));
        assert.ok(system.includes(`Products and projects associated with ${getFounder(slug)!.name}`));
        assert.ok(system.includes(`Current conversation mode: ${MODES.find(m => m.id === mode)!.label}`));
        assert.ok(system.includes('Apple guideline constraints take precedence'));
        assert.ok(payload!.messages.some(m => m.role === 'assistant' && m.content === prior));
        if (slug === 'marc-louvion') {
          assert.ok(system.includes('https://newsletter.marclou.com/p/how-i-grew-my-saas-to-5k-mrr'));
          assert.ok(system.includes('Marc describes narrowing an analytics product'));
          assert.ok(!system.includes('Products and projects associated with Alex Slater'));
        }
      }
    }
  } finally { globalThis.fetch = original; }
});

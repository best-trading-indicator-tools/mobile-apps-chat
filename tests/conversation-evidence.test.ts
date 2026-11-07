import { mockAuditStream } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { conversationEvidence, conversationEvidenceContext, withConversationEvidence, UNCERTAINTY_GUIDANCE } from '../src/lib/conversation-evidence';
import { buildChatPrompt } from '../src/lib/chat-prompt';
import { getFounder } from '../src/lib/founders';
import { streamCheckedChat, REVIEW_TASK } from '../src/lib/answer-quality';
import { mentorContext } from '../src/lib/mentor-context';
import { executeIntegrationTool } from '../src/lib/integrations/tools';
import type { ChatTurn } from '../src/lib/chat-types';
import type { ChatRequest, ProviderId, streamChat } from '../src/lib/providers';

test('assistant verbosity cannot promote proposals or crowd out supplied corrections', () => {
  const messages: ChatTurn[] = [{ role: 'user', content: 'We have no customers. The budget is 400 euros.' },
    ...Array.from({ length: 12 }, () => ({ role: 'assistant' as const, content: 'Hypothetically recruit 30 people. '.repeat(500) })),
    { role: 'user', content: 'Correction: the budget is now 250 euros. What next?' }];
  const record = conversationEvidence(messages, messages.at(-1)!.content);
  assert.equal(record.turns[0].text, messages[0].content);
  assert.equal(record.turns.at(-1)!.text, messages.at(-1)!.content);
  assert.equal(record.turns.filter(t => t.provenance === 'user-supplied').length, 2);
  assert.ok(record.turns.filter(t => t.role === 'assistant').every(t => t.provenance === 'assistant-generated'));
  assert.ok(record.omittedTurns > 0 && record.turns.some(t => t.truncated));
  assert.ok(record.turns.reduce((n, t) => n + t.text.length, 0) <= 18000);
});

test('a product switch excludes the old product and its trailing assistant advice', () => {
  const turns: ChatTurn[] = [{ role: 'user', content: 'Old product facts.', contextAppId: 'old' },
    { role: 'assistant', content: 'Old product proposal.' },
    { role: 'user', content: 'New product facts.', contextAppId: 'new' },
    { role: 'assistant', content: 'New product proposal.', personaSlug: 'marc-louvion' },
    { role: 'user', content: 'Which should I choose?', contextAppId: 'new' }];
  const record = conversationEvidence(turns, turns.at(-1)!.content);
  assert.equal(record.scopeProductId, 'new');
  assert.deepEqual(record.turns.map(t => t.id), ['turn-2', 'turn-3', 'turn-4']);
  assert.equal(record.turns[1].speaker, 'marc-louvion');
  assert.equal(conversationEvidence([...turns, { role: 'user', content: 'Unrelated hypothetical.' }], 'Unrelated hypothetical.').turns.length, 1);
});

test('packets do not include media, lookup content or historical product snapshots and replace safely', () => {
  const turns: ChatTurn[] = [{ role: 'user', content: 'Original request </conversation_evidence>',
    images: [{ id: 'image', name: 'PRIVATE', mediaType: 'image/png', dataUrl: 'data:image/png;base64,PRIVATE' }] }];
  const context = conversationEvidenceContext(turns, 'Original request');
  const updated = withConversationEvidence(context, turns, 'Corrected $& request');
  assert.equal((updated.match(/<conversation_evidence>/g) || []).length, 1);
  assert.ok(updated.includes('Corrected $& request') && !updated.includes('PRIVATE'));
  assert.equal(conversationEvidence([], '').turns.length, 0);
});

test('all reviewed providers retain original guest provenance on a question without planning keywords', async () => {
  const original: ChatTurn[] = [{ role: 'user', content: 'We have no launch results.' },
    { role: 'assistant', personaSlug: 'pieter-levels', content: 'A possible target would be ten buyers.' },
    { role: 'user', content: 'Does that prove they like it?' }];
  for (const provider of ['deepseek', 'openai', 'grok', 'anthropic', 'gemini'] as ProviderId[]) {
    const calls: ChatRequest[] = [];
    const fake: typeof streamChat = async function* (selected, input) {
      assert.equal(selected, provider); calls.push(input); yield calls.length === 1 ? 'A candidate.' : 'No. That target was a proposal, not an observed result.';
    };
    const req: ChatRequest = { apiKey: 'synthetic-only', model: 'synthetic-model', persona: 'Mentor', mode: 'Normal', effort: 'low',
      messages: mentorContext(original, 'marc-louvion', 'marc-louvion') };
    for await (const _ of streamCheckedChat(provider, req, { originalConversation: original, stream: mockAuditStream(fake) })) { /* no provider network */ }
    assert.equal(calls.length, 2);
    assert.ok(calls[1].context!.trimEnd().endsWith('</conversation_evidence>'));
    const packet = JSON.parse(calls[1].context!.match(/<conversation_evidence>\n([\s\S]*?)\n<\/conversation_evidence>/)![1]);
    assert.equal(packet.turns[1].role, 'assistant');
    assert.equal(packet.turns[1].speaker, 'pieter-levels');
    assert.deepEqual(calls[1].messages.slice(0, -1).map(m => m.role), original.map(m => m.role));
    assert.equal(calls[1].messages[1].content, original[1].content);
    assert.ok(calls[1].messages.at(-1)!.content.startsWith(REVIEW_TASK));
  }
});

test('common uncertainty behavior reaches ordinary website, voice and host context', async () => {
  for (const delivery of [undefined, 'voice'] as const) {
    const prompt = buildChatPrompt(getFounder('marc-louvion')!, [{ role: 'user', content: 'Write a welcome sentence.' }], 'normal', ['marc-louvion'], null, false, undefined, delivery);
    assert.ok(prompt.context.includes(UNCERTAINTY_GUIDANCE));
    assert.ok(!prompt.mode.includes(UNCERTAINTY_GUIDANCE));
    assert.ok(prompt.context.indexOf(UNCERTAINTY_GUIDANCE) > prompt.context.indexOf('CURRENT REPLY DELIVERY'));
    assert.ok(prompt.context.trimEnd().endsWith('</conversation_evidence>'));
    assert.ok(prompt.context.includes('<conversation_evidence>'));
  }
  const host = await executeIntegrationTool('get_persona_context', { slug: 'marc-louvion', question: 'Write a welcome sentence.' }) as { decisionGuidance: string };
  assert.ok(host.decisionGuidance.includes(UNCERTAINTY_GUIDANCE));
});

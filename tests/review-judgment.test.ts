import { mockAuditFetch } from './helpers/claim-audit';
import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../src/app/api/chat/route';
import { MODES } from '../src/lib/modes';
import { REVIEW_JUDGMENT } from '../src/lib/review-judgment';
import { REPLY_STYLE, replyStyle } from '../src/lib/reply-style';
import { APPLE_POLICY_PRIORITY } from '../src/lib/apple-guidelines';
import { followupSuggestions } from '../src/lib/chat-followups';

test('review judgment reaches founders and independent experts after their templates in every mode, with or without uploads', async () => {
  const original = globalThis.fetch;
  let payload: { messages: { role: string; content: string }[] };
  globalThis.fetch = mockAuditFetch(async (url, init) => {
    if (String(url).startsWith('https://developer.apple.com/')) throw new Error('isolated test: checked policy fallback');
    const incoming = JSON.parse(String(init?.body));
    const incomingSystem = incoming.messages.find((m: { role: string }) => m.role === 'system').content as string;
    if (incomingSystem.startsWith('You are the evidence editor')) {
      const reference = JSON.parse(incomingSystem.match(/<mentor_reference>\n([\s\S]*?)\n<\/mentor_reference>/)![1]);
      const draftSystem = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
      assert.ok(draftSystem.includes(reference.persona), 'Review retains the complete original persona as reference');
      assert.ok(draftSystem.includes(reference.mode), 'Review retains the complete original mode as reference');
    } else payload = incoming; // Delivery-order assertions below apply to the original author prompt.
    return new Response('data: {"choices":[{"delta":{"content":"Based on what you shared, I would keep it."},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  });
  const image = { id: 'screen', name: 'paywall.png', mediaType: 'image/png', dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
  try {
    for (const slug of ['marc-louvion', 'alex-slater', 'julia-pintar', 'ilias-ism', 'adapty', 'adapty-subscriptions', 'apple-reviewer']) {
      for (const [index, mode] of MODES.entries()) {
        const response = await POST(new Request('http://localhost/api/chat', {
          method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
          body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug, mode: mode.id,
            messages: [{ role: 'user', content: 'Review this proven winner. Is any change justified?', ...(index % 2 ? { images: [image] } : {}) }] }),
        }));
        assert.equal(response.status, 200);
        assert.match(await response.text(), /"type":"done"/);
        const system = payload!.messages.filter(m => m.role === 'system').map(m => m.content).join('\n');
        assert.ok(system.includes(REVIEW_JUDGMENT), `${slug}: ${mode.id}`);
        assert.ok(system.includes(REPLY_STYLE), `${slug}: ${mode.id} natural voice`);
        assert.ok(system.includes(replyStyle(slug)), `${slug}: own casing rules reach provider`);
        assert.ok(system.includes(mode.instructions), `${slug}: ${mode.id} full mode reaches provider without an expert downgrade`);
        const deliveryCue = system.indexOf(`CURRENT REPLY DELIVERY: ${mode.label}.`);
        assert.ok(deliveryCue > system.indexOf(mode.instructions), `${slug}: current delivery is reinforced after the full mode`);
        assert.equal((system.match(/PERSONA WRITING STYLE:/g) ?? []).length, 1, `${slug}: no voice leakage`);
        assert.ok(system.indexOf(REPLY_STYLE) < system.lastIndexOf('Current conversation mode:'), 'Writing rules stay in the stable cache prefix');
        assert.ok(system.indexOf(REPLY_STYLE) < system.indexOf(REVIEW_JUDGMENT));
        assert.ok(system.indexOf('Mode changes delivery and depth, not the evidence or verdict.') > system.lastIndexOf('Current conversation mode:'), 'Dynamic mode preserves evidence and verdict while allowing explanatory depth');
        assert.ok(system.includes('APPLE APP REVIEW') ? system.includes(APPLE_POLICY_PRIORITY) && system.lastIndexOf(APPLE_POLICY_PRIORITY) > deliveryCue : !system.includes('MARKETING CLAIMS CHECK'), `${slug}: Apple priority follows source and delivery templates when rules apply`);
        if (index % 2) assert.ok(deliveryCue > system.indexOf('VISUAL REVIEW GUIDANCE') && system.includes('VISUAL REVIEW GUIDANCE'), 'Current mode survives the appended visual context');
        if (slug === 'adapty') assert.ok(system.indexOf(REVIEW_JUDGMENT) > system.indexOf('=== END SKILL ==='));
        if (slug === 'adapty-subscriptions') assert.ok(system.indexOf(REVIEW_JUDGMENT) > system.indexOf('=== END SOURCE SKILL ==='));
      }
    }
  } finally { globalThis.fetch = original; }
});

test('saved positive reviews without model questions get neutral fallbacks instead of assumed flaws', () => {
  for (const topic of ['paywall', 'onboarding', 'UGC video', 'pricing', 'SEO search intent']) {
    const questions = followupSuggestions([
      { role: 'user', content: `Should I change this ${topic}?` },
      { role: 'assistant', content: `Based on what you shared, keep this ${topic} as it is. No meaningful change is supported.` },
    ]);
    assert.equal(questions.length, 3);
    assert.ok(questions.every(q => !/which (?:change|issue)|biggest friction|should I (?:change|simplify)|effect of this change/i.test(q)), topic);
  }
});

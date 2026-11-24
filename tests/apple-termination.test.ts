import test from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../src/app/api/chat/route';
import { getFounder } from '../src/lib/founders';
import { KNOWLEDGE } from '../src/data/knowledge.generated';
import { retrieveKnowledge } from '../src/lib/knowledge';
import { followupSuggestions } from '../src/lib/chat-followups';

test('termination starter surfaces immediately and retrieves official process, payment terms and both dates of David’s account', () => {
  assert.equal(getFounder('apple-reviewer')!.starters[0], 'My account got terminated. What now?');
  const docs = KNOWLEDGE['apple-reviewer'];
  const initial = retrieveKnowledge(docs, 'My account got terminated. What now?').map(d => d.id);
  for (const id of ['apple-account-appeal', 'apple-account-reinstatement', 'apple-account-agreement']) assert.ok(initial.includes(id), id);
  const david = retrieveKnowledge(docs, 'What did David david_attisaas say about Stoppr termination?').map(d => d.id);
  for (const id of ['david-stoppr-termination-2025', 'david-stoppr-reassessment-2026', 'david-paywall-reminders-2026']) assert.ok(david.includes(id), id);
  assert.ok(!retrieveKnowledge(KNOWLEDGE['marc-louvion'], 'My account got terminated. What now?').some(d => d.id.startsWith('david-stoppr')));
});

test('actual chat request carries account workflow and evidence-based purchase-journey checks for text, images and video', async () => {
  const original = globalThis.fetch;
  let payload = '';
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith('https://developer.apple.com/')) throw new Error('isolated test: policy fallback');
    payload = String(init?.body);
    return new Response('data: {"choices":[{"delta":{"content":"Review the notice and the actual purchase journey."}}]}\n\ndata: [DONE]\n\n', { headers: { 'content-type': 'text/event-stream' } });
  };
  const image = { id: 'test-screen', name: 'paywall.png', mediaType: 'image/png', dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j5XcAAAAASUVORK5CYII=' };
  const video = { id: 'test-video', name: 'onboarding.mp4', duration: 8, width: 360, height: 640, times: [0, 4, 7.95], frames: [image, image, image], transcript: '', transcriptSource: 'none', reviewType: 'onboarding' };
  try {
    for (const [index, media] of [{}, { images: [image] }, { video }].entries()) {
      const response = await POST(new Request('http://localhost/api/chat', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
        body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug: 'apple-reviewer', mode: index ? 'roast' : 'normal', messages: [{ role: 'user', content: index ? 'Check my free trial reminder and what happens when I cancel payment.' : 'My account got terminated. What now?', ...media }] }),
      }));
      assert.equal(response.status, 200);
      assert.match(await response.text(), /"type":"done"/);
      assert.match(payload, /contact\/request\/app-review\/termination/);
      assert.match(payload, /45-day payment cycle is not a termination-hold deadline/);
      assert.match(payload, /only the App Review Guidelines are fetched per request/);
      assert.match(payload, /do not declare all secondary offers or hard paywalls prohibited/);
      assert.match(payload, /ask whether it is actually sent, by which channel and when/);
      assert.match(payload, /visibly in the reply/);
      if (index) assert.match(payload, /VISUAL REVIEW GUIDANCE/);
      if (index === 2) assert.match(payload, /VIDEO EVIDENCE/);
    }
    const response = await POST(new Request('http://localhost/api/chat', {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-sauce-key': 'test-only-key' },
      body: JSON.stringify({ provider: 'deepseek', model: 'deepseek-flash', slug: 'marc-louvion', mode: 'normal', messages: [{ role: 'user', content: 'Review this iOS paywall.', images: [image] }] }),
    }));
    assert.equal(response.status, 200); await response.text();
    assert.match(payload, /Marc Louvion/);
    assert.match(payload, /do not declare all secondary offers or hard paywalls prohibited/);
    assert.match(payload, /ask whether it is actually sent/);
  } finally { globalThis.fetch = original; }
});

test('saved termination replies get relevant follow-ups even when no model footer was stored', () => {
  const questions = followupSuggestions([
    { role: 'user', content: 'My developer account got terminated. What now?' },
    { role: 'assistant', content: 'Check the notice, preserve the evidence and use the correct reinstatement route. Your paywall may need review.' },
  ], ['App Review', 'Subscriptions']);
  assert.equal(questions.length, 3);
  assert.ok(questions.some(q => /reinstatement/.test(q)));
  assert.ok(questions.some(q => /unpaid proceeds/.test(q)));
  assert.ok(questions.every(q => !/test.*paywall|keep this paywall/.test(q)));
  const social = followupSuggestions([
    { role: 'user', content: 'My X account was banned. What now?' },
    { role: 'assistant', content: 'Use X’s account appeal process.' },
  ], ['X growth']);
  assert.ok(social.every(q => !/Apple|unpaid proceeds|reinstatement/.test(q)));
  // A used iPhone that cannot create an Apple Account is phone setup, not a developer termination,
  // even when the answer mentions a banned TikTok account (yanme live check, November 24, 2026).
  const phone = followupSuggestions([
    { role: 'user', content: 'My second-hand iPhone says Could Not Create Apple ID. Is it useless?' },
    { role: 'assistant', content: 'No. iOS limits new Apple accounts per device; sign in with an Apple account you already own. A phone that carried a banned account may stay flagged after a reset.' },
  ], ['iPhone farm']);
  assert.ok(phone.every(q => !/pending termination|unpaid proceeds|reinstatement/.test(q)), phone.join(' | '));
});

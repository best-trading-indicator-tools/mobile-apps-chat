import { claimAuditPassages } from '../../src/lib/claim-audit';
import { REVIEW_TASK } from '../../src/lib/answer-review-policy';
import type { streamChat } from '../../src/lib/providers';

// Transport fixtures specify a desired answer, not a real model judgment. Adapt
// those fixtures to the audit protocol. Semantic quality is evaluated live.
export function mockAuditOutput(input: unknown, answer: string): string {
  function payload(value: unknown): { passages: {id:number; text:string}[] } | undefined {
    if (typeof value === 'string' && value.startsWith(REVIEW_TASK)) return JSON.parse(value.slice(REVIEW_TASK.length));
    if (Array.isArray(value)) return value.map(payload).find(Boolean);
    if (value && typeof value === 'object') return Object.values(value).map(payload).find(Boolean);
  }
  const audit = payload(input);
  if (!audit || !answer.trim() || answer.length > 16000 || /^<followups>/.test(answer)) return answer;
  const draft = audit.passages.map(p => p.text).join('');
  return JSON.stringify({ passages: claimAuditPassages(draft).map(p => ({ id:p.id, basis:'Synthetic transport fixture, not semantic evaluation', issues: p.id === 0 && answer !== draft ? [{ quote: draft, reason: 'Synthetic transport fixture correction', replacement: answer }] : [] })) });
}

export function mockAuditStream(stream: typeof streamChat): typeof streamChat {
  return async function* (provider, input) {
    if (!input.messages.at(-1)?.content.startsWith(REVIEW_TASK)) { yield* stream(provider, input); return; }
    let answer = '';
    for await (const text of stream(provider, input)) answer += text;
    yield mockAuditOutput(input, answer);
  };
}

export function mockAuditFetch(fetcher: typeof fetch): typeof fetch {
  return async (url, init) => {
    const response = await fetcher(url, init);
    if (!response.ok || !String(init?.body).includes(REVIEW_TASK.replace('\n', '\\n'))) return response;
    const body = await response.text();
    const chunks = body.split('\n\n');
    const events = chunks.map(chunk => {
      const data = chunk.split('\n').find(line => line.startsWith('data: '))?.slice(6);
      try { return data ? JSON.parse(data) : undefined; } catch { return undefined; }
    });
    if (!events.some(e => e?.type === 'response.completed' || e?.type === 'message_stop' || e?.choices?.[0]?.finish_reason === 'stop')) return new Response(body, response);
    const texts = events.map(e => e?.type === 'response.output_text.delta' ? e.delta : e?.type === 'content_block_delta' && e.delta?.type === 'text_delta' ? e.delta.text : e?.choices?.[0]?.delta?.content || '');
    const answer = texts.join('');
    const output = mockAuditOutput(JSON.parse(String(init?.body)), answer);
    if (output === answer) return new Response(body, response);
    let first = true;
    const updated = chunks.map((chunk, i) => {
      if (!texts[i]) return chunk;
      const e = events[i]; const text = first ? output : ''; first = false;
      if (e.type === 'response.output_text.delta') e.delta = text;
      else if (e.type === 'content_block_delta') e.delta.text = text;
      else e.choices[0].delta.content = text;
      return chunk.split('\n').map(line => line.startsWith('data: ') ? 'data: ' + JSON.stringify(e) : line).join('\n');
    }).join('\n\n');
    return new Response(updated, response);
  };
}


/** Capture author prompts separately from the independent audit in transport tests. */
export function isClaimAuditRequest(input: unknown): boolean {
  if (typeof input === 'string') {
    if (input.startsWith(REVIEW_TASK)) return true;
    try { return isClaimAuditRequest(JSON.parse(input)); } catch { return false; }
  }
  if (Array.isArray(input)) return input.some(isClaimAuditRequest);
  return !!input && typeof input === 'object' && Object.values(input).some(isClaimAuditRequest);
}

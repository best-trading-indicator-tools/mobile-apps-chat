import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

test('local speech detects each turn language within one transcription pass and forces transcription, not translation', async () => {
  const source = (await readFile(new URL('../public/call-speech-worker.js', import.meta.url), 'utf8')).replace(/^import .*;$/m, '');
  type Options = { language?: string; task?: string; max_new_tokens?: number; decoder_input_ids?: number[]; begin_suppress_tokens?: null;
    logits_processor?: ((ids: bigint[][], logits: { data: Float32Array; dims: number[] }) => unknown)[] };
  const calls: Options[] = [];
  const messages: { type: string; text?: string; language?: string }[] = [];
  let running = 0, maxRunning = 0;
  const recognizer = Object.assign(async (audio: Float32Array, options: Options) => {
    calls.push(options); running++; maxRunning = Math.max(maxRunning, running);
    await new Promise(resolve => setTimeout(resolve, 5)); running--;
    if (options.max_new_tokens === 1) return { text: '' };
    if (options.language) {
      assert.equal(options.language, 'fr');
      assert.equal(options.task, 'transcribe');
      return { text: 'Je dicte en français.' };
    }
    assert.equal(options.decoder_input_ids?.[0], 50258);
    assert.equal(options.begin_suppress_tokens, null);
    const prefix = options.logits_processor![0];
    const scores = new Float32Array(100), ids = [BigInt(50258)];
    scores[audio[0] === 1 ? 2 : 1] = 10;
    scores[99] = 100; // Non-language tokens must not win language detection.
    prefix([ids], { data: scores, dims: [1, 100] });
    const languageToken = scores.findIndex(score => score === 0);
    assert.equal(languageToken, audio[0] === 1 ? 2 : 1);
    assert.equal(scores[99], -Infinity);
    ids.push(BigInt(languageToken));
    for (const expected of [3, 4]) {
      scores.fill(10); prefix([ids], { data: scores, dims: [1, 100] });
      assert.equal(scores[expected], 0); assert.equal(scores[99], -Infinity);
      ids.push(BigInt(expected));
    }
    scores.fill(10); prefix([ids], { data: scores, dims: [1, 100] });
    assert.equal(scores[5], -Infinity); assert.equal(scores[6], 10);
    ids.push(BigInt(6)); scores.fill(10); prefix([ids], { data: scores, dims: [1, 100] });
    assert.equal(scores[5], 10); // Beginning-only suppression does not affect later text.
    return { text: languageToken === 2 ? 'Bonjour, comment trouver mes premiers clients ?' : 'How do I find my first customers?' };
  }, {
    model: { generation_config: { decoder_start_token_id: 50258, lang_to_id: { '<|en|>': 1, '<|fr|>': 2 }, task_to_id: { transcribe: 3, translate: 7 }, no_timestamps_token_id: 4, begin_suppress_tokens: [5] } },
  });
  let finish: () => void = () => {};
  const done = new Promise<void>(resolve => { finish = resolve; });
  const self = {
    onmessage: (_event: { data: object }) => { void _event; },
    postMessage(message: { type: string; text?: string; language?: string }) { if (message.type === 'progress') return; messages.push(message); if (messages.length === 4) finish(); },
  };
  runInNewContext(source, { self, env: { backends: { onnx: { wasm: {} } } }, pipeline: async () => recognizer });
  self.onmessage({ data: { type: 'init', id: 0 } });
  self.onmessage({ data: { type: 'transcribe', id: 1, audio: new Float32Array([1]) } });
  self.onmessage({ data: { type: 'transcribe', id: 2, audio: new Float32Array([0]) } });
  self.onmessage({ data: { type: 'transcribe', id: 3, audio: new Float32Array([0]), language: 'fr' } });
  let timeout: ReturnType<typeof setTimeout>;
  try {
    await Promise.race([done, new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('Worker did not finish')), 2000); })]);
    assert.equal(messages[0].type, 'ready');
    assert.equal(messages[1].language, 'fr'); assert.match(messages[1].text!, /^Bonjour/);
    assert.equal(messages[2].language, 'en'); assert.match(messages[2].text!, /^How/);
    assert.equal(messages[3].language, 'fr'); assert.equal(messages[3].text, 'Je dicte en français.');
    assert.equal(calls[0].max_new_tokens, 1);
    assert.equal(calls.length, 4); // One warmup, then exactly one pipeline call per turn.
    assert.equal(maxRunning, 1);
  } finally { clearTimeout(timeout!); }
});

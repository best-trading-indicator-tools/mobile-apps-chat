import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

test('local speech detects each turn language and explicitly transcribes instead of defaulting to English', async () => {
  const source = (await readFile(new URL('../public/call-speech-worker.js', import.meta.url), 'utf8')).replace(/^import .*;$/m, '');
  const calls: { language: string; task: string }[] = [];
  const messages: { type: string; text?: string; language?: string }[] = [];
  let disposed = 0, running = 0, maxRunning = 0;
  class Tensor {
    constructor(_type: string, public data: ArrayLike<number | bigint>, public dims: number[]) {}
    dispose() { disposed++; }
  }
  const recognizer = Object.assign(async (_audio: Float32Array, options: { language: string; task: string }) => {
    calls.push(options); running++; maxRunning = Math.max(maxRunning, running);
    await new Promise(resolve => setTimeout(resolve, 5)); running--;
    return { text: options.language === 'fr' ? 'Bonjour, comment trouver mes premiers clients ?' : 'How do I find my first customers?' };
  }, {
    processor: async (audio: Float32Array) => ({ input_features: new Tensor('float32', audio, [1, audio.length]) }),
    model: Object.assign(async ({ input_features, decoder_input_ids }: { input_features: Tensor; decoder_input_ids: Tensor }) => {
      assert.equal(decoder_input_ids.data[0], BigInt(50258));
      const scores = new Float32Array(100);
      scores[input_features.data[0] === 1 ? 2 : 1] = 10;
      scores[99] = 100; // A non-language token must never win language detection.
      return { logits: new Tensor('float32', scores, [1, 1, 100]), cache: { key: new Tensor('float32', [0], [1]) } };
    }, { generation_config: { decoder_start_token_id: 50258, lang_to_id: { '<|en|>': 1, '<|fr|>': 2 } } }),
  });
  let finish: () => void = () => {};
  const done = new Promise<void>(resolve => { finish = resolve; });
  const self = {
    onmessage: (_event: { data: object }) => { void _event; },
    postMessage(message: { type: string; text?: string; language?: string }) { messages.push(message); if (messages.length === 3) finish(); },
  };
  runInNewContext(source, { self, Tensor, env: { backends: { onnx: { wasm: {} } } }, pipeline: async () => recognizer });
  self.onmessage({ data: { type: 'init', id: 0 } });
  self.onmessage({ data: { type: 'transcribe', id: 1, audio: new Float32Array([1]) } });
  self.onmessage({ data: { type: 'transcribe', id: 2, audio: new Float32Array([0]) } });
  let timeout: ReturnType<typeof setTimeout>;
  try {
    await Promise.race([done, new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('Worker did not finish')), 2000); })]);
    assert.equal(messages[0].type, 'ready');
    assert.equal(messages[1].language, 'fr'); assert.match(messages[1].text!, /^Bonjour/);
    assert.equal(messages[2].language, 'en'); assert.match(messages[2].text!, /^How/);
    assert.deepEqual(calls.map(({ language, task }) => ({ language, task })), [{ language: 'fr', task: 'transcribe' }, { language: 'en', task: 'transcribe' }]);
    assert.equal(maxRunning, 1); assert.equal(disposed, 8);
  } finally { clearTimeout(timeout!); }
});

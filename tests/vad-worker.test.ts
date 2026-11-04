import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as ort from 'onnxruntime-web';

test('the actual speech detector rejects silence, harmonic tones and steady noise before Whisper runs', async () => {
  ort.env.wasm.numThreads = 1;
  const code = await readFile(new URL('../public/vad-worker.js', import.meta.url), 'utf8');
  let seed = 123;
  const signals = [
    new Float32Array(16000 * 2),
    Float32Array.from({ length: 16000 * 8 }, (_, i) => [220, 330, 440].reduce((sum, hz) => sum + 0.1 * Math.sin(2 * Math.PI * hz * i / 16000), 0)),
    Float32Array.from({ length: 16000 * 3 }, () => { seed = (1664525 * seed + 1013904223) >>> 0; return (seed / 2 ** 32 - 0.5) * 0.2; }),
  ];
  for (const audio of signals) {
    let result: { type: string; segments: unknown[] } | undefined;
    const scope = {
      ort: {
        Tensor: ort.Tensor,
        env: { wasm: {} },
        InferenceSession: { create: () => ort.InferenceSession.create(fileURLToPath(new URL('../node_modules/@ricky0123/vad-web/dist/silero_vad_v6.onnx', import.meta.url)), { executionProviders: ['wasm'] }) },
      },
      postMessage: (message: typeof result) => { result = message; },
      onmessage: undefined as unknown as (event: { data: { audio: Float32Array } }) => Promise<void>,
    };
    vm.runInNewContext(code, { self: scope, importScripts: () => {}, Float32Array });
    await scope.onmessage({ data: { audio } });
    assert.equal(result?.type, 'done');
    assert.equal(result?.segments.length, 0, 'Non-speech must not trigger a transcript');
  }
});

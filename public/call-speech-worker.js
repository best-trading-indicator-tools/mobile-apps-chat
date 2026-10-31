/* global self */
import { pipeline, env, Tensor } from './speech/transformers.min.js';
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = '/speech/';
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
let model;
let loading;
async function ready() {
  if (!loading) loading = pipeline('automatic-speech-recognition', 'onnx-community/whisper-base', {
    device: 'wasm', dtype: 'q8', progress_callback: p => {
      if (p.status === 'progress') self.postMessage({ type: 'progress', text: `Preparing local speech recognition… ${Math.round(p.progress || 0)}%` });
    },
  }).then(result => { model = result; return result; });
  return loading;
}
async function handle(data) {
  try {
    await ready();
    if (data.type === 'init') { self.postMessage({ type: 'ready' }); return; }
    const language = await detectLanguage(data.audio);
    const result = await model(data.audio, { chunk_length_s: 30, stride_length_s: 5, task: 'transcribe', language });
    self.postMessage({ type: 'transcript', id: data.id, text: result.text || '', language });
  } catch { self.postMessage({ type: 'error', id: data.id, text: 'Local speech recognition could not finish. Try again or use the call text box.' }); }
}

// Transformers.js 4.3 defaults to English when language is omitted (its detector
// is still a TODO). Use Whisper's first decoder step, restricted to language
// tokens, then explicitly transcribe in that language. Detect each new turn so
// switching languages does not keep the previous turn's language locked in.
async function detectLanguage(audio) {
  const config = model.model.generation_config;
  const inputs = await model.processor(audio.subarray(0, 30 * 16000));
  const prefix = new Tensor('int64', [BigInt(config.decoder_start_token_id)], [1, 1]);
  let output;
  try {
    output = await model.model({ ...inputs, decoder_input_ids: prefix });
    const scores = output.logits.data;
    let best = -Infinity, language;
    for (const [token, id] of Object.entries(config.lang_to_id)) {
      if (scores[id] > best) { best = scores[id]; language = token.slice(2, -2); }
    }
    if (!language) throw new Error('Could not identify the spoken language.');
    return language;
  } finally {
    // The one-step detection cache is separate from the transcription cache.
    const seen = new Set();
    const dispose = value => {
      if (!value || typeof value !== 'object' || seen.has(value)) return;
      seen.add(value);
      if (value instanceof Tensor) value.dispose();
      else for (const item of Object.values(value)) dispose(item);
    };
    dispose(output); dispose(inputs); dispose(prefix);
  }
}
// Never run two ONNX inferences against the shared model at once.
let queue = Promise.resolve();
self.onmessage = ({ data }) => { queue = queue.then(() => handle(data)); };

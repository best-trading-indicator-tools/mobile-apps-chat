/* global self */
import { pipeline, env } from './speech/transformers.min.js';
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
  }).then(async result => {
    model = result;
    self.postMessage({ type: 'progress', text: 'Preparing on-device speech recognition…' });
    // Compile the first encoder/decoder run before announcing that we are listening.
    // One generated token is enough; never surface the silence probe as user speech.
    await model(new Float32Array(16000), { language: 'en', task: 'transcribe', max_new_tokens: 1 });
    return result;
  });
  return loading;
}
async function handle(data) {
  try {
    await ready();
    if (data.type === 'init') { self.postMessage({ type: 'ready' }); return; }
    if (data.language) {
      const result = await model(data.audio, { language: data.language, task: 'transcribe', chunk_length_s: 30, stride_length_s: 5 });
      self.postMessage({ type: 'transcript', id: data.id, text: result.text || '', language: data.language });
      return;
    }
    const config = model.model.generation_config;
    let language;
    const result = await model(data.audio, {
      chunk_length_s: 30, stride_length_s: 5,
      decoder_input_ids: [config.decoder_start_token_id],
      begin_suppress_tokens: null,
      logits_processor: [transcriptionPrefix(config, detected => { language = detected; })],
    });
    self.postMessage({ type: 'transcript', id: data.id, text: result.text || '', language });
  } catch { self.postMessage({ type: 'error', id: data.id, text: 'On-device speech recognition could not finish. Check your connection if the model is downloading, then try again.' }); }
}

// Transformers.js 4.3 defaults to English when language is omitted (its detector
// is still a TODO). Generate the language → transcribe → no-timestamps prefix
// in the SAME decoder run as the text. A separate detection pass re-encodes the
// entire 30-second window and adds several seconds on CPU. Each turn/chunk
// starts fresh, so switching languages never locks in the previous language.
function transcriptionPrefix(config, onLanguage) {
  return (inputIds, logits) => {
    for (let batch = 0; batch < inputIds.length; batch++) {
      const scores = logits.data.subarray(batch * logits.dims[1], (batch + 1) * logits.dims[1]);
      const length = inputIds[batch].length;
      let forced;
      if (length === 1) {
        let best = -Infinity, language;
        for (const [token, id] of Object.entries(config.lang_to_id)) {
          if (scores[id] > best) { best = scores[id]; forced = id; language = token.slice(2, -2); }
        }
        if (!language) throw new Error('Could not identify the spoken language.');
        onLanguage(language);
      } else if (length === 2) forced = config.task_to_id.transcribe;
      else if (length === 3) forced = config.no_timestamps_token_id;
      else if (length === 4) {
        // Apply Whisper's beginning-of-text suppression after our three tokens,
        // rather than at the language token where generate() would apply it.
        for (const token of config.begin_suppress_tokens || []) scores[token] = -Infinity;
      }
      if (forced !== undefined) { scores.fill(-Infinity); scores[forced] = 0; }
    }
    return logits;
  };
}
// Never run two ONNX inferences against the shared model at once.
let queue = Promise.resolve();
self.onmessage = ({ data }) => { queue = queue.then(() => handle(data)); };

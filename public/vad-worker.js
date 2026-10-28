/* global self, importScripts */
// Silero v6, using its documented 512-sample frame + 64-sample context interface.
// A separate worker isolates its runtime from Whisper and keeps inference off the UI thread.
importScripts('/speech/ort.wasm.min.js');
self.onmessage = async ({ data }) => {
  let session, state, sampleRate;
  try {
    const ort = self.ort;
    ort.env.wasm.wasmPaths = '/speech/'; ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false;
    session = await ort.InferenceSession.create('/speech/silero_vad_v6.onnx', { executionProviders: ['wasm'] });
    state = new ort.Tensor('float32', new Float32Array(256), [2, 1, 128]);
    sampleRate = new ort.Tensor('int64', [16000n]);
    let context = new Float32Array(64), start = -1, speechFrames = 0, quietFrames = 0;
    const segments = [];
    const endSegment = (end) => {
      // Require >=256 ms of confident speech; short tone transients are not a voice.
      if (start >= 0 && speechFrames >= 8) segments.push({ start: Math.max(0, start - 0.3), end: Math.min(data.audio.length / 16000, end + 0.2) });
      start = -1; speechFrames = 0; quietFrames = 0;
    };
    for (let offset = 0; offset < data.audio.length; offset += 512) {
      const frame = new Float32Array(512); frame.set(data.audio.subarray(offset, offset + 512));
      const input = new Float32Array(576); input.set(context); input.set(frame, 64); context = frame.slice(-64);
      const tensor = new ort.Tensor('float32', input, [1, 576]);
      let output;
      try { output = await session.run({ input: tensor, state, sr: sampleRate }); }
      finally { tensor.dispose(); }
      state.dispose(); state = output.stateN;
      const probability = output.output.data[0]; output.output.dispose();
      if (probability >= 0.65) {
        if (start < 0) start = offset / 16000;
        speechFrames++; quietFrames = 0;
      } else if (start >= 0 && probability < 0.35 && ++quietFrames >= 16) {
        endSegment((offset + 512) / 16000);
      }
    }
    endSegment(data.audio.length / 16000);
    self.postMessage({ type: 'done', segments });
  } catch { self.postMessage({ type: 'error' }); }
  finally { state?.dispose(); sampleRate?.dispose(); await session?.release(); }
};

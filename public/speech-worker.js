/* global self */
import { pipeline, env } from './speech/transformers.min.js';
env.allowLocalModels = false;
env.backends.onnx.wasm.wasmPaths = '/speech/';
env.backends.onnx.wasm.numThreads = 1;
env.backends.onnx.wasm.proxy = false;
self.onmessage = async ({ data }) => {
  try {
    const transcriber = await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{
      device:'wasm',dtype:'q8',
      progress_callback: (p) => {
        if(p.status === 'progress') self.postMessage({type:'progress',text:`Downloading speech model… ${Math.round(p.progress || 0)}% (${p.file || 'model'})`});
      },
    });
    self.postMessage({type:'progress',text:'Transcribing speech on your device…'});
    const lines = [];
    for (const [index, segment] of data.segments.entries()) {
      self.postMessage({type:'progress',text:`Transcribing speech automatically… ${index + 1}/${data.segments.length}`});
      const result = await transcriber(data.audio.subarray(Math.floor(segment.start * 16000), Math.ceil(segment.end * 16000)), {chunk_length_s:30,stride_length_s:5,return_timestamps:true,task:'transcribe'});
      const chunks = result.chunks?.length ? result.chunks : [{timestamp:[0],text:result.text || ''}];
      for (const chunk of chunks) {
        const seconds = segment.start + (chunk.timestamp[0] || 0);
        if (chunk.text.trim()) lines.push(`[${Math.floor(seconds/60)}:${String(Math.floor(seconds%60)).padStart(2,'0')}] ${chunk.text.trim()}`);
      }
    }
    self.postMessage({type:'done',text:lines.join('\n')});
    await transcriber.dispose();
  } catch { self.postMessage({type:'error'}); }
};

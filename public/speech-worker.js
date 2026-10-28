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
    const result=await transcriber(data.audio,{chunk_length_s:30,stride_length_s:5,return_timestamps:true,task:'transcribe'});
    self.postMessage({type:'done',text:result.chunks?.map(c=>`[${Math.floor((c.timestamp[0] || 0)/60)}:${String(Math.floor((c.timestamp[0] || 0)%60)).padStart(2,'0')}] ${c.text.trim()}`).join('\n') || result.text || ''});
    await transcriber.dispose();
  } catch { self.postMessage({type:'error'}); }
};

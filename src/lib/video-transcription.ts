import { MAX_TRANSCRIPT_CHARS } from './video-types';

export async function transcribeVideo(file: File, signal: AbortSignal, progress: (text:string)=>void): Promise<string> {
  progress('Decoding speech locally…');
  const context = new OfflineAudioContext(1,1,16000);
  let buffer: AudioBuffer;
  try { buffer=await context.decodeAudioData(await file.arrayBuffer()); }
  catch { throw new Error('Speech could not be decoded. Paste the spoken lines, or continue with the visual review.'); }
  signal.throwIfAborted();
  const audio=new Float32Array(buffer.length);
  for(let ch=0;ch<buffer.numberOfChannels;ch++) {
    const values=buffer.getChannelData(ch);
    for(let i=0;i<audio.length;i++) audio[i]+=values[i]/buffer.numberOfChannels;
  }
  // Avoid hallucinated Whisper text on a silent track. This is not a claim that other audio contains speech.
  let energy=0; for(const sample of audio) energy+=sample*sample;
  if(!audio.length || Math.sqrt(energy/audio.length)<0.0001) return '';
  progress('Loading speech model on your device (first use downloads about 100 MB)…');
  return new Promise<string>((resolve,reject)=>{
    const worker=new Worker('/speech-worker.js',{type:'module'});
    const finish=(text?:string,error?:Error)=>{clearTimeout(timeout);worker.terminate();signal.removeEventListener('abort',cancel);if(error) reject(error); else resolve(text || '');};
    const cancel=()=>finish(undefined,new DOMException('Cancelled','AbortError'));
    const timeout=setTimeout(()=>finish(undefined,new Error('Transcription took too long. Paste the spoken lines, or continue with the visual review.')),180000);
    signal.addEventListener('abort',cancel,{once:true});
    worker.onerror=()=>finish(undefined,new Error('Local transcription is unavailable. Paste the spoken lines, or continue with the visual review.'));
    worker.onmessage=({data})=>{
      if(data.type==='progress') progress(data.text);
      else if(data.type==='done') {
        if(typeof data.text!=='string' || data.text.length>MAX_TRANSCRIPT_CHARS) finish(undefined,new Error('Transcript is too long. Paste a shorter excerpt (up to 10,000 characters).'));
        else finish(data.text);
      } else finish(undefined,new Error('Could not transcribe speech. Paste the spoken lines, or continue with the visual review.'));
    };
    if(signal.aborted) cancel(); else worker.postMessage({audio},[audio.buffer]);
  });
}

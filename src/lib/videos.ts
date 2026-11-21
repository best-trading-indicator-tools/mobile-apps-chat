import { MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS, MAX_VIDEO_FRAME_BYTES, videoSampleTimes, videoTime, type PreparedVideo } from './video-types';
import type { ImageAttachment } from './chat-types';

export function waitForVideo(video: HTMLVideoElement, event: 'loadeddata' | 'seeked', signal: AbortSignal, action: () => void) {
  return new Promise<void>((resolve, reject) => {
    const finish = (error?: Error) => { clearTimeout(timer); video.removeEventListener(event, done); video.removeEventListener('error', failed); signal.removeEventListener('abort', cancelled); if (error) reject(error); else resolve(); };
    const done = () => finish();
    const failed = () => finish(new Error('This browser cannot decode this video. Export an MP4 with H.264 video and AAC audio, then try again.'));
    const cancelled = () => finish(new DOMException('Cancelled', 'AbortError'));
    const timer = setTimeout(() => finish(new Error('Video decoding timed out. Try a shorter MP4 export.')), 20000);
    video.addEventListener(event, done, { once: true }); video.addEventListener('error', failed, { once: true }); signal.addEventListener('abort', cancelled, { once: true });
    if (signal.aborted) cancelled(); else action();
  });
}
function canvas(width: number, height: number) {
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  const ctx = c.getContext('2d'); if (!ctx) throw new Error('This browser cannot prepare video frames.');
  ctx.fillStyle = '#08080a'; ctx.fillRect(0,0,width,height);
  return { c, ctx };
}
function encode(c: HTMLCanvasElement, name: string): ImageAttachment {
  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const dataUrl = c.toDataURL('image/jpeg',quality);
    if ((dataUrl.length-dataUrl.indexOf(',')-1)*0.75 <= MAX_VIDEO_FRAME_BYTES) return { id:crypto.randomUUID(),name,mediaType:'image/jpeg',dataUrl };
  }
  // Bound request size even for visually noisy footage.
  const smaller = canvas(Math.round(c.width*0.75),Math.round(c.height*0.75));
  smaller.ctx.drawImage(c,0,0,smaller.c.width,smaller.c.height);
  if (smaller.c.width < 200) throw new Error('Video frames are too large. Try a shorter or lower-resolution export.');
  return encode(smaller.c,name);
}

export async function prepareVideo(file: File, signal: AbortSignal, progress: (text:string)=>void): Promise<PreparedVideo> {
  if (!/^video\/(mp4|quicktime|webm|x-m4v)$/.test(file.type) && !/\.(mp4|mov|m4v|webm)$/i.test(file.name)) throw new Error('Use an MP4, MOV or WebM video.');
  if (!file.size || file.size > MAX_VIDEO_BYTES) throw new Error('Choose a video under 250 MB.');
  const previewUrl = URL.createObjectURL(file);
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.preload = 'auto';
  try {
    progress('Opening video…');
    await waitForVideo(video,'loadeddata',signal,()=>{video.src=previewUrl;video.load();});
    const { duration, videoWidth: width, videoHeight: height } = video;
    if (!width || !height || !Number.isFinite(duration) || duration <= 0) throw new Error('Video metadata could not be read. Try an MP4 export.');
    if (duration > MAX_VIDEO_SECONDS) throw new Error('Trim this video to 5 minutes or less.');
    const times = videoSampleTimes(duration), frames: ImageAttachment[] = [];
    const tileW = width < height ? 300 : 480;
    const tileH = Math.min(540,Math.round(tileW*height/width));
    const sheets = Array.from({length:Math.ceil(times.length/6)},(_,i)=>canvas(tileW*2,(tileH+28)*Math.ceil(Math.min(6,times.length-i*6)/2)));
    for (let i=0;i<times.length;i++) {
      signal.throwIfAborted();
      if (Math.abs(video.currentTime-times[i])>0.001) await waitForVideo(video,'seeked',signal,()=>{video.currentTime=times[i];});
      const sheet = sheets[Math.floor(i/6)], index=i%6, x=(index%2)*tileW, y=Math.floor(index/2)*(tileH+28);
      // Letterbox unusual aspect ratios instead of stretching them.
      const scale=Math.min(tileW/width,tileH/height), dw=width*scale, dh=height*scale;
      sheet.ctx.drawImage(video,x+(tileW-dw)/2,y+28+(tileH-dh)/2,dw,dh);
      sheet.ctx.font='16px monospace'; sheet.ctx.fillStyle='#fff'; sheet.ctx.fillText(videoTime(times[i]),x+8,y+20);
      if (i<2) {
        const s=Math.min(1,1280/Math.max(width,height)); const hook=canvas(Math.round(width*s),Math.round(height*s)+28);
        hook.ctx.drawImage(video,0,28,hook.c.width,hook.c.height-28); hook.ctx.fillStyle='#fff'; hook.ctx.font='18px monospace'; hook.ctx.fillText(videoTime(times[i]),8,21);
        frames.push(encode(hook.c,`Opening at ${videoTime(times[i])}`));
      }
      progress(`Reading video frames… ${Math.round((i+1)/times.length*100)}%`);
    }
    frames.push(...sheets.map((s,i)=>encode(s.c,`Timeline sheet ${i+1}`)));
    signal.throwIfAborted();
    return {id:crypto.randomUUID(),name:file.name.slice(0,160),duration,width,height,times,frames,transcript:'',transcriptSource:'none',reviewType:'auto',previewUrl,file};
  } catch(error) { URL.revokeObjectURL(previewUrl); throw error; }
  finally { video.removeAttribute('src'); video.load(); }
}

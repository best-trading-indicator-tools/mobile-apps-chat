import { storeVideoUrl, youtubePreviewUrl } from './store-preview-types';
import { cleanAppContext } from './app-profile';
import { MAX_IMAGE_BYTES, MAX_VISUAL_IMAGES, MAX_TOTAL_IMAGE_BYTES, type ChatTurn, type ImageAttachment } from './chat-types';
import { MAX_VIDEO_SECONDS, MAX_VIDEO_IMAGES, MAX_VIDEO_FRAME_BYTES, MAX_TRANSCRIPT_CHARS, VIDEO_REVIEW_TYPES, type VideoAttachment } from './video-types';
import { getFounder } from './founders';
import { cleanAudioEvidence } from './audio-validation';
import { cleanWebLookup } from './web-lookup';

function cleanImage(img: unknown, maxBytes = MAX_IMAGE_BYTES): ImageAttachment {
  if (!img || typeof img !== 'object') throw new Error('Invalid image attachment.');
  const value = img as Record<string, unknown>;
  if (typeof value.dataUrl !== 'string' || typeof value.name !== 'string' || value.dataUrl.length > maxBytes*1.34+100) throw new Error('An attachment is invalid or too large. Reattach it using the upload button.');
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value.dataUrl);
  if (!match || match[1] !== value.mediaType || match[2].length%4 !== 0) throw new Error('Use a PNG, JPEG or WebP image.');
  const bytes = Buffer.from(match[2],'base64');
  const valid = match[1] === 'image/jpeg' ? bytes.subarray(0,3).equals(Buffer.from([255,216,255]))
    : match[1] === 'image/png' ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
    : bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
  if (!valid || bytes.length > maxBytes) throw new Error('An attachment is invalid or too large. Reattach it using the upload button.');
  return {id:typeof value.id === 'string' ? value.id.slice(0,100) : 'image',name:value.name.slice(0,160),mediaType:match[1] as ImageAttachment['mediaType'],dataUrl:value.dataUrl};
}

export function cleanVideo(raw: unknown): VideoAttachment {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid video attachment.');
  const v=raw as VideoAttachment;
  if (typeof v.name !== 'string' || !Number.isFinite(v.duration) || v.duration<=0 || v.duration>MAX_VIDEO_SECONDS
    || !Number.isInteger(v.width) || v.width<1 || v.width>16384 || !Number.isInteger(v.height) || v.height<1 || v.height>16384
    || !Array.isArray(v.times) || v.times.length<2 || v.times.length>36
    || v.times.some((t,i)=>!Number.isFinite(t) || t<0 || t>v.duration || (i>0 && t<=v.times[i-1]))
    || !Array.isArray(v.frames) || v.frames.length !== 2+Math.ceil(v.times.length/6) || v.frames.length>MAX_VIDEO_IMAGES
    || typeof v.transcript !== 'string' || v.transcript.length>MAX_TRANSCRIPT_CHARS
    || !['automatic','provided','none'].includes(v.transcriptSource) || !VIDEO_REVIEW_TYPES.includes(v.reviewType)) throw new Error('Invalid video evidence. Reattach a video up to 5 minutes long.');
  return {id:typeof v.id==='string'?v.id.slice(0,100):'video',name:v.name.slice(0,160),duration:v.duration,width:v.width,height:v.height,
    times:v.times,frames:v.frames.map(f=>cleanImage(f,MAX_VIDEO_FRAME_BYTES)),transcript:v.transcript.trim(),transcriptSource:v.transcript.trim()?v.transcriptSource:'none',reviewType:v.reviewType,...(storeVideoUrl(v.storePreviewUrl) || youtubePreviewUrl(v.storePreviewUrl) ? { storePreviewUrl: storeVideoUrl(v.storePreviewUrl) || youtubePreviewUrl(v.storePreviewUrl) } : {}),...(v.audio ? {audio:cleanAudioEvidence(v.audio,v.duration)} : {})};
}

export function cleanMessages(raw: unknown, allowedFinalMentors: string[] = []): ChatTurn[] {
  if (!Array.isArray(raw) || !raw.length || raw.length>40) throw new Error('Send between 1 and 40 messages.');
  const turns: ChatTurn[]=[];
  let totalBytes=0,imageCount=0,videoCount=0;
  for (const m of raw) {
    if (!m || (m.role!=='user' && m.role!=='assistant') || typeof m.content!=='string' || m.content.length>12000) throw new Error('Each message must contain at most 12,000 characters.');
    if (m.images !== undefined && (!Array.isArray(m.images) || m.images.length>MAX_VISUAL_IMAGES || (m.role!=='user' && m.images.length))) throw new Error(`Attach pictures only to user messages, with at most ${MAX_VISUAL_IMAGES} images across the request.`);
    if (m.personaSlug !== undefined && (m.role !== 'assistant' || typeof m.personaSlug !== 'string' || !getFounder(m.personaSlug))) throw new Error('Unknown reply persona.');
    if (m.appContext !== undefined && m.role !== 'user') throw new Error('Only user messages can supply app context.');
    const appContext = m.appContext === undefined ? undefined : cleanAppContext(m.appContext);
    if (m.contextAppId !== undefined && (m.role !== 'user' || typeof m.contextAppId !== 'string' || !/^[\w-]{1,100}$/.test(m.contextAppId) || (appContext && m.contextAppId !== appContext.id))) throw new Error('Invalid app context identity.');
    const contextAppId = m.contextAppId as string | undefined;
    const webLookup = cleanWebLookup(m.webLookup);
    if (m.webLookup !== undefined && (m.role !== 'user' || !webLookup)) throw new Error('Invalid web lookup evidence.');
    if (appContext && appContext.attachedScreenshots.length > (m.images?.length || 0)) throw new Error('App screenshots must include image pixels.');
    const images: ImageAttachment[]=(m.images || []).map((img:unknown)=>cleanImage(img));
    if (m.video !== undefined && m.role!=='user') throw new Error('Only user messages can contain videos.');
    const video=m.video===undefined?undefined:cleanVideo(m.video);
    if(video) videoCount++;
    imageCount+=images.length + (video?.frames.length || 0);
    for(const img of [...images,...(video?.frames || [])]) totalBytes+=Buffer.from(img.dataUrl.split(',')[1],'base64').length;
    if(totalBytes>MAX_TOTAL_IMAGE_BYTES || imageCount>MAX_VISUAL_IMAGES || videoCount>2) throw new Error('This chat has too much visual media. Start a new chat or attach fewer images/videos.');
    const content=m.content.trim();
    if(!content && !images.length && !video) continue;
    const previous=turns.at(-1);
    if(previous && previous.role===m.role && previous.personaSlug===m.personaSlug && previous.contextAppId===contextAppId && !previous.appContext && !appContext && !previous.webLookup && !webLookup) {
      if (previous.video && video) throw new Error('Send one video per user turn.');
      previous.content+=`\n\n${content}`;
      previous.images=[...(previous.images||[]),...images];
      if(video) previous.video=video;
    } else turns.push({role:m.role,content,...(contextAppId?{contextAppId}:{}),...(appContext?{appContext}:{}),...(webLookup?{webLookup}:{}),...(m.personaSlug ? {personaSlug:m.personaSlug} : {}),...(images.length?{images}:{}),...(video?{video}:{})});
  }
  if (turns[0]?.role !== 'user') throw new Error('The conversation must start and end with a user message.');
  // Within the current round, only completed earlier speakers in their requested order can be quoted.
  const replies = turns.slice(turns.findLastIndex(turn => turn.role === 'user') + 1);
  let previousSpeaker = -1;
  for (const reply of replies) {
    const index = allowedFinalMentors.indexOf(reply.personaSlug || '');
    if (index <= previousSpeaker) throw new Error('The conversation must start and end with a user message.');
    previousSpeaker = index;
  }
  return turns;
}

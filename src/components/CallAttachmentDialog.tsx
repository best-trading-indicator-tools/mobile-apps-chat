'use client';

import { ImageZoom } from './ChatImageViewer';
import { useEffect, useRef, useState } from 'react';
import type { HistoryMessage } from '@/lib/chat-history';
import type { AppProfile } from '@/lib/app-profile';
import { connectionHasImages, imageConnectionError, type ImageAttachment } from '@/lib/chat-types';
import { prepareChatImages } from '@/lib/chat-images';
import { prepareVideo } from '@/lib/videos';
import type { PreparedVideo } from '@/lib/video-types';
import type { CallAttachments } from '@/lib/voice-call';
import { VideoAttachmentEditor } from './VideoAttachmentEditor';
import { CallIcon } from './CallIcon';
import { trapDialogFocus } from './dialog-focus';

import { TurnStoreMedia } from './TurnStoreMedia';
import { turnStoreMedia, type StoreChoices } from '@/lib/turn-store-media';

export function CallAttachmentDialog({ history, appProfile, connection, initialText, error: callError, notice, fast, onSend, onCancelSend, onClose }: {
  history: HistoryMessage[]; appProfile?: AppProfile; connection: import('@/lib/chat-types').VisualConnection | null;
  initialText: string; error: string; notice: string; fast: boolean;
  onSend: (text: string, attachments: CallAttachments, onSent: () => void, progress: (text: string) => void) => Promise<void>;
  onCancelSend: () => void; onClose: (sent: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(initialText), [images, setImages] = useState<ImageAttachment[]>([]);
  const [choices, setChoices] = useState<StoreChoices>({});
  const requested = turnStoreMedia(text, choices);
  const hasStoreMedia = !!appProfile && (requested.screenshots || requested.preview);
  const [video, setVideo] = useState<PreparedVideo | null>(null);
  const [preparing, setPreparing] = useState(false), [transcribing, setTranscribing] = useState(false), [sending, setSending] = useState(false);
  const [status, setStatus] = useState(''), [error, setError] = useState(''), [dragging, setDragging] = useState(false);
  const operation = useRef<AbortController | null>(null), submitting = useRef(false), sent = useRef(false);
  const urls = useRef(new Set<string>());
  const vision = !!connection && connectionHasImages(connection);
  const busy = preparing || transcribing || sending;
  useEffect(() => {
    const element = dialog.current, ownedUrls = urls.current;
    element?.showModal();
    return () => { operation.current?.abort(); for (const url of ownedUrls) URL.revokeObjectURL(url); ownedUrls.clear(); element?.close(); };
  }, []);
  async function addMedia(files: File[]) {
    if (!files.length || operation.current || submitting.current || transcribing || !vision) return;
    const videos = files.filter(file => file.type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(file.name));
    if (videos.length + (video ? 1 : 0) > 1) { setError('Attach one video per message. Remove the current video to replace it.'); return; }
    const controller = new AbortController(); operation.current = controller;
    setPreparing(true); setStatus('Preparing attachments…'); setError('');
    let clip: PreparedVideo | null = null;
    try {
      clip = videos[0] ? await prepareVideo(videos[0], controller.signal, setStatus) : null;
      const prepared = await prepareChatImages([...images, ...files.filter(file => !videos.includes(file))], {
        history, video: clip || video, signal: controller.signal, onProgress: setStatus,
        reservedScreenshots: appProfile && requested.screenshots ? appProfile.selectedScreenshots.length : 0,
      });
      controller.signal.throwIfAborted(); setImages(prepared);
      if (clip) { urls.current.add(clip.previewUrl); setTranscribing(!clip.audio); setVideo(clip); }
    } catch (issue) {
      if (clip) URL.revokeObjectURL(clip.previewUrl);
      if (!controller.signal.aborted) setError((issue as Error).message);
    } finally { operation.current = null; setPreparing(false); setStatus(''); }
  }
  function removeVideo() {
    if (video) for (const url of [video.previewUrl, video.audioPreviewUrl]) if (url) { URL.revokeObjectURL(url); urls.current.delete(url); }
    setVideo(null); setTranscribing(false);
  }
  function close() {
    if (submitting.current && !sent.current) onCancelSend();
    onClose(false);
  }
  async function send() {
    if (busy || submitting.current || !vision || (!images.length && !video && !hasStoreMedia)) return;
    submitting.current = true; setSending(true); setError(''); setStatus('Sending to your mentor…');
    try {
      await onSend(text, { images, video, choices }, () => {
        // The parent chat now owns these previews until the conversation unmounts.
        sent.current = true; urls.current.clear(); onClose(true);
      }, setStatus);
    } catch (issue) { if (!sent.current) setError((issue as Error).message); }
    finally { submitting.current = false; setSending(false); setStatus(''); }
  }
  return <dialog ref={dialog} aria-labelledby="call-attachments-title"
    onCancel={event => { event.preventDefault(); event.stopPropagation(); close(); }}
    onKeyDown={event => { trapDialogFocus(event); event.stopPropagation(); }}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); setDragging(true); } }}
    onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
    onDrop={event => { event.preventDefault(); setDragging(false); void addMedia(Array.from(event.dataTransfer.files)); }}
    onPaste={event => { const files = Array.from(event.clipboardData.items).filter(item => item.type.startsWith('image/')).map(item => item.getAsFile()).filter((file): file is File => !!file); if (files.length) { event.preventDefault(); void addMedia(files); } }}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-[#35353c] bg-[#111113] p-5 text-zinc-100 backdrop:bg-[#0c0c0e] sm:p-7">
    <div className="flex items-start justify-between gap-4">
      <div><h2 id="call-attachments-title" className="text-xl font-medium">Show your mentor</h2><p className="mt-2 text-sm leading-relaxed text-zinc-400">Send pictures or a video, then talk it through.</p></div>
      <button type="button" aria-label="Close attachments" onClick={close} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg hover:bg-[#222225]"><CallIcon name="close" size={18} /></button>
    </div>
    <p className="mt-4 text-xs leading-relaxed text-zinc-400">Microphone paused while you prepare attachments.</p>
    {!vision && <p role="alert" className="mt-4 text-sm text-rose-300">{connection ? imageConnectionError(connection) : 'Connect a visual model to share pictures or video.'}</p>}
    <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm,.mov,.m4v" multiple className="hidden" aria-label="Choose call pictures or video" onChange={event => { void addMedia(Array.from(event.target.files || [])); event.target.value = ''; }} />
    <button type="button" disabled={busy || !vision} onClick={() => input.current?.click()} className={`mt-5 flex min-h-24 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-sm transition-colors hover:bg-[#222225] disabled:opacity-40 ${dragging ? 'border-zinc-100 bg-[#222225]' : 'border-[#424249] bg-[#151517]'}`}>
      <span className="flex items-center gap-2"><CallIcon name="attach" size={18} />Choose pictures or a video</span>
      <span className="text-xs text-zinc-400">Or drop files / paste a picture</span>
    </button>
    <p className="mt-2 text-xs leading-relaxed text-zinc-400">PNG, JPEG, WebP · 15 MB each<br />One MP4, MOV or WebM · up to 5 min / 250 MB</p>
    {appProfile && <TurnStoreMedia profile={appProfile} text={text} choices={choices} onChange={setChoices} disabled={busy || !vision} />}
    {images.length > 0 && <div className="mt-5"><p className="text-xs text-zinc-400">{images.length} picture{images.length === 1 ? '' : 's'} · sent in this order</p><div className="flex gap-3 overflow-x-auto py-3 pr-2">{images.map((image, index) => <div key={image.id} className="relative shrink-0 rounded-xl border border-[#35353c] bg-[#151517] p-1">
      <ImageZoom src={image.dataUrl} label={image.name} className="block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.dataUrl} alt={image.name} className="h-24 w-24 rounded-lg object-contain" />
      </ImageZoom>
      <span className="absolute bottom-1 left-1 rounded bg-[#111113] px-1.5 text-xs">{index + 1}</span>
      <button type="button" disabled={busy} aria-label={`Remove ${image.name}`} onClick={() => setImages(current => current.filter(item => item.id !== image.id))} className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full border border-[#424249] bg-[#222225] text-white disabled:opacity-40"><CallIcon name="close" size={14} /></button>
    </div>)}</div></div>}
    {video && <fieldset disabled={sending} className="mt-5 min-w-0"><VideoAttachmentEditor key={video.id} video={video} provider={connection?.device ? undefined : connection?.provider} onChange={next => { if (next.audioPreviewUrl) urls.current.add(next.audioPreviewUrl); setVideo(next); }} onRemove={removeVideo} onBusy={setTranscribing} /></fieldset>}
    {video && <p className="mb-4 text-xs leading-relaxed text-zinc-400">The mentor uses sampled frames and available audio evidence, not continuous video playback.</p>}
    <label className="mt-5 block text-sm" htmlFor="call-attachment-message">What should they look at? <span className="text-zinc-400">(optional)</span></label>
    <textarea id="call-attachment-message" value={text} maxLength={12000} disabled={sending} onChange={event => setText(event.target.value)} placeholder="How could I improve this?" rows={2} className="mt-2 w-full resize-y rounded-xl border border-[#35353c] bg-[#19191c] px-3 py-3 text-sm outline-none focus:border-zinc-400" />
    {(error || callError) && <p role="alert" className="mt-3 text-sm text-rose-300">{error || callError}</p>}
    {notice && <p role="status" className="mt-4 text-sm leading-relaxed text-zinc-200">“{notice}”</p>}
    {(preparing || sending) && <div className="mt-3 flex items-center gap-3 text-xs text-zinc-400"><p role="status">{status}</p>{preparing && <button type="button" onClick={() => operation.current?.abort()} className="min-h-10 px-2 text-white">Cancel</button>}</div>}
    <button type="button" onClick={() => void send()} disabled={busy || !vision || (!images.length && !video && !hasStoreMedia)} className="mt-5 min-h-11 w-full rounded-full bg-zinc-100 px-5 py-3 text-sm font-medium text-zinc-900 hover:bg-white disabled:bg-[#222225] disabled:text-zinc-500">{sending ? 'Sending…' : 'Send to call'}</button>
    {fast && <p className="mt-3 text-center text-xs leading-relaxed text-zinc-500">Fish transcription bills connected time, including this pause.</p>}
  </dialog>;
}

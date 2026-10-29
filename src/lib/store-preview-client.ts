import { normalizeStoreTrack } from './store-preview-mp4';
import { type StorePreview, storeVideoUrl, youtubePreviewUrl } from './store-preview-types';
import { MAX_VIDEO_BYTES, type PreparedVideo } from './video-types';
import { prepareVideo } from './videos';

async function download(url: string, name: string, signal: AbortSignal, request: typeof fetch, normalize = false): Promise<File> {
  if (!storeVideoUrl(url)) throw new Error('This store preview address is unavailable.');
  const res = await request(`/api/app-profile/preview?url=${encodeURIComponent(url)}`, { signal });
  if (!res.ok) { const data = await res.json().catch(() => ({})); throw new Error(data.error || 'The preview could not be downloaded. Upload its video file instead.'); }
  const blob = await res.blob();
  if (!blob.size || blob.size > MAX_VIDEO_BYTES) throw new Error('Choose a store preview under 250 MB.');
  return new File([normalize ? normalizeStoreTrack(await blob.arrayBuffer()) : blob], name, { type: 'video/mp4' });
}
export async function prepareStorePreview(preview: StorePreview, appName: string, signal: AbortSignal, progress: (text: string) => void,
  request: typeof fetch = fetch, prepare: typeof prepareVideo = prepareVideo): Promise<PreparedVideo> {
  if (!preview.mediaUrl) throw new Error('This preview is linked only. Upload the original video file to analyze it.');
  progress('Finding the store preview…');
  const response = await request('/api/app-profile/preview', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url: preview.mediaUrl }) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Store preview unavailable. Upload its video file instead.');
  progress('Downloading the store preview…');
  const normalize = new URL(preview.mediaUrl).pathname.endsWith('.m3u8');
  const file = await download(data.videoUrl, `${appName} - ${youtubePreviewUrl(preview.url) ? "Google Play store clip" : preview.label}.mp4`, signal, request, normalize);
  let audioFile: File | undefined;
  if (data.audioUrl) {
    try { audioFile = await download(data.audioUrl, `${appName} - preview audio.mp4`, signal, request, normalize); }
    catch { signal.throwIfAborted(); }
  }
  const clip = await prepare(file, signal, progress);
  if (signal.aborted) { URL.revokeObjectURL(clip.previewUrl); signal.throwIfAborted(); }
  return { ...clip, storePreviewUrl: preview.url, reviewType: 'aso', ...(audioFile ? { audioFile, audioPreviewUrl: URL.createObjectURL(audioFile) } : {}) };
}

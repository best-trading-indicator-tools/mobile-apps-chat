import { MAX_IMAGE_BYTES, MAX_TOTAL_IMAGE_BYTES, MAX_VISUAL_IMAGES, type ImageAttachment } from './chat-types';
import type { HistoryMessage } from './chat-history';
import { pastTurnMedia } from './turn-store-media';
import { prepareImage } from './images';
import type { VideoAttachment } from './video-types';

export function imageBytes(image: ImageAttachment): number {
  const base64 = image.dataUrl.slice(image.dataUrl.indexOf(',') + 1);
  return base64.length * 0.75 - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);
}

type Options = {
  history: HistoryMessage[];
  video?: VideoAttachment | null;
  reservedScreenshots?: number;
  signal: AbortSignal;
  onProgress?: (message: string) => void;
};

/** Fit the entire draft, including later imports. Never truncate a selection or mutate old turns. */
export async function prepareChatImages(sources: (File | ImageAttachment)[], {
  history, video, reservedScreenshots = 0, signal, onProgress,
}: Options, resize: typeof prepareImage = prepareImage): Promise<ImageAttachment[]> {
  signal.throwIfAborted();
  // Earlier store screenshots are metadata-only in mentorRequestHistory.
  const retained = [...pastTurnMedia(history).flatMap(m => [...(m.images || []), ...(m.video?.frames || [])]), ...(video?.frames || [])];
  if (retained.length + sources.length + reservedScreenshots > MAX_VISUAL_IMAGES) {
    throw new Error(`This review exceeds ${MAX_VISUAL_IMAGES} pictures, store screenshots and video frames combined. Start a new chat or remove some attachments. Nothing was added or sent.`);
  }
  let bytesLeft = MAX_TOTAL_IMAGE_BYTES - retained.reduce((sum, image) => sum + imageBytes(image), 0);
  if (bytesLeft < 0) throw new Error('These pictures and video frames exceed the media size limit. Try a shorter video or a new chat. Nothing was added or sent.');
  const result: ImageAttachment[] = [];
  // Only decode two files at a time, even when a full screen flow is selected.
  for (let start = 0; start < sources.length; start += 2) {
    signal.throwIfAborted();
    const share = Math.min(MAX_IMAGE_BYTES, Math.floor(bytesLeft / (sources.length - start + reservedScreenshots)));
    if (share < 12_000) throw new Error('These pictures cannot fit alongside the existing media. Try a smaller batch or a new chat. Nothing was added or sent.');
    const batch = await Promise.all(sources.slice(start, start + 2).map(async source => {
      if ('dataUrl' in source && imageBytes(source) <= share) return source;
      let file: File;
      if ('dataUrl' in source) {
        const bytes = Uint8Array.from(atob(source.dataUrl.split(',')[1]), char => char.charCodeAt(0));
        file = new File([bytes], source.name, { type: source.mediaType });
      } else file = source;
      try {
        const image = await resize(file, { maxBytes: share, minDimension: 1280 });
        signal.throwIfAborted();
        if (imageBytes(image) > share) throw new Error('Image exceeds its budget.');
        return 'dataUrl' in source ? { ...image, id: source.id } : image;
      } catch (error) {
        signal.throwIfAborted();
        throw new Error(`${error instanceof Error ? error.message : 'A picture could not be prepared.'} Try fewer pictures in this batch. Nothing was added or sent.`);
      }
    }));
    signal.throwIfAborted();
    result.push(...batch);
    bytesLeft -= batch.reduce((sum, image) => sum + imageBytes(image), 0);
    onProgress?.(`Preparing pictures… ${result.length}/${sources.length}`);
  }
  return result;
}

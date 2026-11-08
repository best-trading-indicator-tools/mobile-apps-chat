import { cleanAppProfile, type AppContext, type AppProfile } from './app-profile';
import { MAX_IMAGE_BYTES, MAX_VISUAL_IMAGES, MAX_TOTAL_IMAGE_BYTES, connectionHasImages, type ImageAttachment } from './chat-types';
import type { HistoryMessage } from './chat-history';
import { prepareImage } from './images';
import { pastTurnMedia } from './turn-store-media';
import { imageBytes } from './chat-images';

/** Include every selected screenshot in store order. Fail visibly instead of quietly dropping evidence. */
export async function prepareAppContext(raw: AppProfile, history: HistoryMessage[], connection: import('@/lib/chat-types').VisualConnection, signal: AbortSignal,
  request: typeof fetch = fetch, resize: typeof prepareImage = prepareImage): Promise<{ appContext: AppContext; appImages: ImageAttachment[] }> {
  const profile = cleanAppProfile(raw);
  delete profile.documents;
  const appContext: AppContext = { ...profile, attachedScreenshots: [], screenshotNote: 'No store screenshot pixels are attached.' };
  const appImages: ImageAttachment[] = [];
  if (!profile.includeScreenshots || !profile.selectedScreenshots.length) return { appContext, appImages };
  if (!connectionHasImages(connection)) {
    appContext.screenshotNote = 'Text context only: this model does not support pictures. No store screenshot pixels are attached.';
    return { appContext, appImages };
  }
  const previous = pastTurnMedia(history.slice(0, -1));
  const existing = [...previous, ...history.slice(-1)].flatMap(m => [...(m.images || []), ...(m.video?.frames || [])]);
  if (existing.length + profile.selectedScreenshots.length > MAX_VISUAL_IMAGES) throw new Error('These screenshots and video frames exceed the model’s image limit. Split the review into separate messages or deselect some screenshots in Edit app. Nothing has been sent.');
  let bytesLeft = MAX_TOTAL_IMAGE_BYTES - existing.reduce((sum, img) => sum + imageBytes(img), 0);
  for (let start = 0; start < profile.selectedScreenshots.length; start += 4) {
    signal.throwIfAborted();
    const share = Math.min(MAX_IMAGE_BYTES, Math.floor(bytesLeft / (profile.selectedScreenshots.length - start)));
    if (share < 12_000) throw new Error('There isn’t enough room to keep every selected screenshot readable alongside these uploads. Send the video separately, start a new chat, or deselect screenshots in Edit app. Nothing has been sent.');
    const urls = profile.selectedScreenshots.slice(start, start + 4);
    const batch = await Promise.all(urls.map(async (url, offset) => {
      try {
        const response = await request('/api/app-profile/image', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
        if (!response.ok) throw new Error('Screenshot unavailable');
        const blob = await response.blob();
        const image = await resize(new File([blob], `${profile.name} - store screenshot ${start + offset + 1}`, { type: blob.type }), { maxBytes: share });
        signal.throwIfAborted();
        if (imageBytes(image) > share) throw new Error('Screenshot cannot fit legibly');
        return image;
      } catch {
        signal.throwIfAborted();
        throw new Error(`Store screenshot ${start + offset + 1} could not be prepared. Refresh the listing or deselect it in Edit app and retry. Nothing has been sent; no selected screenshot was silently skipped.`);
      }
    }));
    appImages.push(...batch); appContext.attachedScreenshots.push(...urls);
    bytesLeft -= batch.reduce((sum, image) => sum + imageBytes(image), 0);
  }
  appContext.screenshotNote = `All ${appImages.length} selected ASO screenshots are attached in store order, after user-uploaded pictures. Copies are compressed to fit this request. These are store marketing assets, not proof of the live onboarding. Only attached pixels can be visually reviewed.`;
  return { appContext, appImages };
}

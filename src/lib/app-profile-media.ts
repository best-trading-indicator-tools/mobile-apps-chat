import { cleanAppProfile, type AppContext, type AppProfile } from './app-profile';
import { MAX_IMAGES_PER_MESSAGE, MAX_TOTAL_IMAGE_BYTES, supportsImages, type ImageAttachment } from './chat-types';
import type { HistoryMessage } from './chat-history';
import { prepareImage } from './images';

const imageBytes = (image: ImageAttachment) => Math.ceil((image.dataUrl.split(',')[1]?.length || 0) * 0.75);
/** Add public screenshot pixels only to the current turn, within the existing upload budget. */
export async function prepareAppContext(raw: AppProfile, history: HistoryMessage[], connection: { provider: string; model: string }, signal: AbortSignal,
  request: typeof fetch = fetch, resize: typeof prepareImage = prepareImage): Promise<{ appContext: AppContext; appImages: ImageAttachment[] }> {
  const profile = cleanAppProfile(raw);
  const appContext: AppContext = { ...profile, attachedScreenshots: [], screenshotNote: 'No store screenshot pixels are attached.' };
  const appImages: ImageAttachment[] = [];
  if (!profile.includeScreenshots || !profile.selectedScreenshots.length) return { appContext, appImages };
  if (!supportsImages(connection.provider, connection.model)) {
    appContext.screenshotNote = 'Text context only: this model does not support pictures. No store screenshot pixels are attached.';
    return { appContext, appImages };
  }
  const allImages = history.flatMap(m => m.images || []);
  let slots = Math.max(0, Math.min(MAX_IMAGES_PER_MESSAGE - (history.at(-1)?.images?.length || 0), 8 - allImages.length));
  let bytesLeft = MAX_TOTAL_IMAGE_BYTES - [...allImages, ...history.flatMap(m => m.video?.frames || [])].reduce((sum, img) => sum + imageBytes(img), 0);
  let failed = 0, skipped = 0;
  for (const url of profile.selectedScreenshots) {
    signal.throwIfAborted();
    if (!slots || bytesLeft < 20_000) { skipped++; continue; }
    try {
      const response = await request('/api/app-profile/image', { method: 'POST', signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ url }) });
      if (!response.ok) throw new Error('Screenshot unavailable');
      const blob = await response.blob();
      const image = await resize(new File([blob], `${profile.name} - store screenshot ${profile.selectedScreenshots.indexOf(url) + 1}`, { type: blob.type }));
      signal.throwIfAborted();
      const size = imageBytes(image);
      if (size > bytesLeft) { skipped++; continue; }
      appImages.push(image); appContext.attachedScreenshots.push(url); slots--; bytesLeft -= size;
    } catch { signal.throwIfAborted(); failed++; }
  }
  appContext.screenshotNote = `${appImages.length} selected ASO screenshot(s) attached after any user-uploaded pictures. These are store marketing assets.${skipped ? ` ${skipped} omitted to leave room for your uploads.` : ''}${failed ? ` ${failed} could not be loaded. Ask for upload if needed.` : ''} Only attached pixels can be visually reviewed.`;
  return { appContext, appImages };
}

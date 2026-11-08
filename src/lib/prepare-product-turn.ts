import type { AppProfile } from './app-profile';
import { prepareAppContext } from './app-profile-media';
import type { HistoryMessage } from './chat-history';
import { prepareChatImages } from './chat-images';
import { connectionHasImages, imageConnectionError, type ImageAttachment, type VisualConnection } from './chat-types';
import { prepareStorePreview } from './store-preview-client';
import { pastTurnMedia, resolveStorePreview, turnStoreMedia, type StoreChoices } from './turn-store-media';
import { reviewVideoAudio } from './video-audio-review';
import { videoForRequest, type PreparedVideo } from './video-types';

type Turn = {
  text: string; profile?: AppProfile; choices?: StoreChoices; history: HistoryMessage[]; images?: ImageAttachment[];
  video?: PreparedVideo | null; connection: VisualConnection & { apiKey: string }; signal: AbortSignal; progress: (text: string) => void;
};

export async function prepareProductTurn({ text, profile, choices, history, images = [], video, connection, signal, progress }: Turn): Promise<HistoryMessage> {
  const media = turnStoreMedia(text, choices);
  const screenshots = !!profile && media.screenshots;
  const preview = !!profile && media.preview;
  const user: HistoryMessage = { role: 'user', content: text };
  let clip = video?.storePreviewUrl && !preview ? null : video;
  if ((screenshots || preview || images.length || clip || pastTurnMedia(history).some(m => m.images?.length || m.video)) && !connectionHasImages(connection)) throw new Error(imageConnectionError(connection));
  if (screenshots && !profile!.selectedScreenshots.length) throw new Error('No saved ASO screenshots are selected. Select screenshots in Edit product or attach pictures.');
  if (preview && video && !video.storePreviewUrl) throw new Error('One video fits in a message. Remove the upload or turn off App preview.');
  let imported: PreparedVideo | undefined;
  try {
    const asset = preview ? resolveStorePreview(profile!, choices?.previewUrl || clip?.storePreviewUrl) : undefined;
    if (asset && clip?.storePreviewUrl !== asset.url) {
      imported = await prepareStorePreview(asset, profile!.name, signal, progress);
      clip = imported;
    }
    if (images.length) user.images = await prepareChatImages(images, { history, video: clip, signal, onProgress: progress, reservedScreenshots: screenshots ? profile!.selectedScreenshots.length : 0 });
    if (clip) {
      const result = await reviewVideoAudio(clip, connection, signal, progress);
      user.video = { ...videoForRequest(result), previewUrl: result.previewUrl, audioPreviewUrl: result.audioPreviewUrl };
    }
    if (profile) {
      if (screenshots) progress('Preparing ASO screenshots…');
      Object.assign(user, await prepareAppContext({ ...profile, includeScreenshots: screenshots }, [...history, user], connection, signal));
    }
    signal.throwIfAborted();
    return user;
  } catch (error) {
    if (imported) for (const url of [imported.previewUrl, imported.audioPreviewUrl]) if (url) URL.revokeObjectURL(url);
    throw error;
  }
}

/** Stored chats retain the exact screenshot list and preview URL, but not their pixels. */
export async function restoreProductMedia(user: HistoryMessage, history: HistoryMessage[], connection: Turn['connection'], signal: AbortSignal, progress: Turn['progress']) {
  const profile = user.appContext;
  signal.throwIfAborted();
  const visualRetry = user.images?.length || user.appImages?.length || user.video || user.videoSourceUrl || profile?.attachedScreenshots.length || pastTurnMedia(history).some(m => m.images?.length || m.video);
  if (visualRetry && !connectionHasImages(connection)) throw new Error(imageConnectionError(connection));
  if (!profile) return user;
  const selected = profile.attachedScreenshots;
  const url = user.video?.storePreviewUrl || user.videoSourceUrl;
  let restored = user;
  if (url && !user.video) {
    const prepared = await prepareProductTurn({ text: user.content, profile, choices: { preview: true, previewUrl: url, screenshots: false }, history, connection, signal, progress });
    restored = { ...user, video: prepared.video };
  }
  try {
    if (!selected.length || user.appImages?.length === selected.length) return restored;
    const context = await prepareAppContext({ ...profile, selectedScreenshots: selected, includeScreenshots: true }, [...history, restored], connection, signal);
    return { ...restored, ...context };
  } catch (error) {
    if (restored.video !== user.video) for (const url of [restored.video?.previewUrl, restored.video?.audioPreviewUrl]) if (url) URL.revokeObjectURL(url);
    throw error;
  }
}

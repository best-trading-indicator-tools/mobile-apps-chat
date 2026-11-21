// A screen recording of an onboarding, cut into its distinct screens in the browser. The video is read frame
// by frame at a fixed step; a screen is kept once it differs from the last kept one and has stopped moving
// (two samples in a row look the same), so transitions and animations are skipped. Nothing is uploaded.
import type { ImageAttachment } from './chat-types';
import { MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS, videoTime } from './video-types';
import { waitForVideo } from './videos';

const SIG_W = 160;
/** Mean absolute difference of two grayscale signatures, 0 (same) to 1. Pure, so tests pin it. */
export function signatureDiff(a: Uint8Array, b: Uint8Array): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
  return a.length ? sum / a.length / 255 : 0;
}

/**
 * Share of pixels that changed by more than `tol` gray levels, 0 to 1. Mostly white screens (a question
 * that swaps its text and options) barely move the mean, but change a clear share of their pixels.
 */
export function changedShare(a: Uint8Array, b: Uint8Array, tol = 18): number {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > tol) n++;
  return a.length ? n / a.length : 0;
}

/** The sample step: every 0.4 s, wider for long videos so a recording costs at most ~300 seeks. */
export const sampleStep = (duration: number) => Math.max(0.4, duration / 300);

export type Sample = { t: number; sig: Uint8Array };
/**
 * Indexes of the samples to keep. `change`: the share of pixels that must differ from the last kept screen;
 * `still`: the most that may differ from the previous sample (the screen has settled). Then, while over `max`, the screen
 * closest to the one before it is dropped. A screen that keeps animating is kept after 2.5 s.
 */
export function pickScreens(samples: Sample[], max: number, change = 0.002, still = 0.001): number[] {
  const kept: number[] = [];
  let moving: number | null = null;
  for (let i = 0; i < samples.length; i++) {
    // Settled: the screen looks the same as the sample before it (the first sample, as the one after it).
    const near = i > 0 ? samples[i - 1] : samples[1];
    const settled = !near || changedShare(samples[i].sig, near.sig) <= still;
    const last = kept.length ? samples[kept[kept.length - 1]] : null;
    const fresh = !last || changedShare(samples[i].sig, last.sig) > change;
    // A screen that keeps animating never settles: keep it once it has stayed new for 2.5 seconds.
    if (fresh && !settled && last) moving ??= i; else moving = null;
    if (fresh && (settled || (moving !== null && samples[i].t - samples[moving].t >= 2.5))) { kept.push(i); moving = null; }
  }
  if (!kept.length && samples.length) kept.push(0);
  while (kept.length > max) {
    let drop = 1, least = Infinity;
    for (let k = 1; k < kept.length; k++) {
      const d = signatureDiff(samples[kept[k]].sig, samples[kept[k - 1]].sig);
      if (d < least) { least = d; drop = k; }
    }
    kept.splice(drop, 1);
  }
  return kept;
}

function encodeScreen(video: HTMLVideoElement, width: number, height: number, time: number, maxBytes: number): ImageAttachment {
  let w = Math.min(420, width), quality = 0.78;
  for (let attempt = 0; attempt < 6; attempt++) {
    const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(w * height / width);
    const ctx = c.getContext('2d'); if (!ctx) throw new Error('This browser cannot prepare video frames.');
    ctx.drawImage(video, 0, 0, c.width, c.height);
    const dataUrl = c.toDataURL('image/jpeg', quality);
    if ((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75 <= maxBytes || attempt === 5) return { id: crypto.randomUUID(), name: `At ${videoTime(time)}`, mediaType: 'image/jpeg', dataUrl };
    w *= 0.85; quality = Math.max(0.5, quality - 0.06);
  }
  throw new Error('Video frames are too large.');
}

/** Reads a screen recording and returns its distinct screens in order, with their times. */
export async function videoScreens(file: File, signal: AbortSignal, progress: (pct: number) => void, max = 24): Promise<{ screens: ImageAttachment[]; times: number[]; duration: number; checked: number }> {
  if (!/^video\/(mp4|quicktime|webm|x-m4v)$/.test(file.type) && !/\.(mp4|mov|m4v|webm)$/i.test(file.name)) throw new Error('Use an MP4, MOV or WebM screen recording.');
  if (!file.size || file.size > MAX_VIDEO_BYTES) throw new Error('Choose a recording under 250 MB.');
  const url = URL.createObjectURL(file);
  const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.preload = 'auto';
  try {
    await waitForVideo(video, 'loadeddata', signal, () => { video.src = url; video.load(); });
    const { duration, videoWidth: width, videoHeight: height } = video;
    if (!width || !height || !Number.isFinite(duration) || duration <= 0) throw new Error('This recording could not be read. Try an MP4 export.');
    if (duration > MAX_VIDEO_SECONDS) throw new Error('Trim the recording to 5 minutes or less: from launch to the paywall or first result.');
    const step = sampleStep(duration), sigH = Math.max(8, Math.round(SIG_W * height / width));
    const small = document.createElement('canvas'); small.width = SIG_W; small.height = sigH;
    const sctx = small.getContext('2d', { willReadFrequently: true }); if (!sctx) throw new Error('This browser cannot read video frames.');
    const samples: Sample[] = [];
    for (let t = 0; t <= duration - 0.05; t += step) {
      signal.throwIfAborted();
      await waitForVideo(video, 'seeked', signal, () => { video.currentTime = t; });
      sctx.drawImage(video, 0, 0, SIG_W, sigH);
      const px = sctx.getImageData(0, 0, SIG_W, sigH).data, sig = new Uint8Array(SIG_W * sigH);
      for (let i = 0; i < sig.length; i++) sig[i] = Math.round(px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114);
      samples.push({ t, sig });
      progress(Math.min(90, Math.round(t / duration * 90)));
    }
    const kept = pickScreens(samples, max);
    const screens: ImageAttachment[] = [];
    for (const [k, i] of kept.entries()) {
      await waitForVideo(video, 'seeked', signal, () => { video.currentTime = samples[i].t; });
      screens.push(encodeScreen(video, width, height, samples[i].t, 95_000));
      progress(90 + Math.round((k + 1) / kept.length * 10));
    }
    return { screens, times: kept.map(i => samples[i].t), duration, checked: samples.length };
  } finally { video.removeAttribute('src'); video.load(); URL.revokeObjectURL(url); }
}

import 'server-only';
import { storeVideoUrl } from './store-preview-types';
import { MAX_VIDEO_BYTES, MAX_VIDEO_SECONDS } from './video-types';

export async function fetchStoreVideo(url: string, signal: AbortSignal, request: typeof fetch = fetch): Promise<Response> {
  let current = url;
  for (let redirect = 0; redirect < 3; redirect++) {
    if (!storeVideoUrl(current)) throw new Error('Unsupported store preview address.');
    const res = await request(current, { signal, redirect: 'manual', cache: 'no-store' });
    if ([301, 302, 303, 307, 308].includes(res.status)) {
      const location = res.headers.get('location'); await res.body?.cancel();
      if (!location) throw new Error('Store preview redirect has no destination.');
      current = new URL(location, current).href; continue;
    }
    if (!res.ok || !res.body) { await res.body?.cancel(); throw new Error('This store preview is unavailable. Refresh the listing or upload its video file.'); }
    return res;
  }
  throw new Error('Too many store preview redirects.');
}
async function manifest(url: string, signal: AbortSignal, request: typeof fetch): Promise<string> {
  const res = await fetchStoreVideo(url, signal, request), reader = res.body!.getReader();
  const chunks: Uint8Array[] = []; let size = 0;
  try {
    while (true) { const { done, value } = await reader.read(); if (done) break; size += value.length; if (size > 250_000) throw new Error('Store preview playlist is too large.'); chunks.push(value); }
  } finally { await reader.cancel().catch(() => {}); }
  const text = new TextDecoder().decode(Buffer.concat(chunks));
  if (!text.trimStart().startsWith('#EXTM3U') || /#EXT-X-KEY:/.test(text)) throw new Error('This store preview requires a video file upload.');
  return text;
}
function attr(line: string, name: string) { return new RegExp(`(?:^|[,:])${name}=(?:"([^"]*)"|([^,\\r\\n]*))`).exec(line)?.slice(1).find(v => v !== undefined) || ''; }
async function fileFromPlaylist(url: string, signal: AbortSignal, request: typeof fetch): Promise<string> {
  const text = await manifest(url, signal, request);
  if (!text.includes('#EXT-X-ENDLIST')) throw new Error('Only finished store previews can be analyzed.');
  const duration = [...text.matchAll(/#EXTINF:([\d.]+)/g)].reduce((sum, m) => sum + Number(m[1]), 0);
  if (!duration || duration > MAX_VIDEO_SECONDS) throw new Error('Store previews must be at most five minutes long.');
  const urls = text.split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
  const map = text.split(/\r?\n/).find(s => s.startsWith('#EXT-X-MAP:'));
  if (map) urls.push(attr(map, 'URI'));
  const files = [...new Set(urls.map(s => new URL(s, url).href))];
  // Apple's byte-range playlists expose one complete MP4 per track. Never guess sibling URLs.
  if (files.length !== 1 || !storeVideoUrl(files[0]) || !/\.(mp4|m4v)$/i.test(new URL(files[0]).pathname)) throw new Error('This preview uses an unsupported stream. Upload the original video to analyze it.');
  return files[0];
}
export async function resolveStorePreview(url: string, signal: AbortSignal, request: typeof fetch = fetch): Promise<{ videoUrl: string; audioUrl?: string }> {
  if (!storeVideoUrl(url)) throw new Error('This preview is linked only. Upload its video file for analysis.');
  if (!new URL(url).pathname.endsWith('.m3u8')) return { videoUrl: url };
  const text = await manifest(url, signal, request), lines = text.split(/\r?\n/);
  const variants = lines.flatMap((line, i) => {
    if (!line.startsWith('#EXT-X-STREAM-INF:')) return [];
    const next = lines.slice(i + 1).find(s => s.trim() && !s.startsWith('#'));
    const [width, height] = attr(line, 'RESOLUTION').split('x').map(Number);
    if (!next || !/avc1/.test(attr(line, 'CODECS'))) return [];
    return [{ url: new URL(next.trim(), url).href, edge: Math.max(width || 0, height || 0), bandwidth: Number(attr(line, 'BANDWIDTH')) || 0, audio: attr(line, 'AUDIO') }];
  });
  if (!variants.length) return { videoUrl: await fileFromPlaylist(url, signal, request) };
  const candidates = variants.filter(v => v.edge <= 1920);
  const selected = (candidates.length ? candidates : variants).sort((a, b) => Math.abs(a.edge - 1280) - Math.abs(b.edge - 1280) || a.bandwidth - b.bandwidth)[0];
  const videoUrl = await fileFromPlaylist(selected.url, signal, request);
  const audio = lines.find(line => line.startsWith('#EXT-X-MEDIA:') && attr(line, 'TYPE') === 'AUDIO' && attr(line, 'GROUP-ID') === selected.audio && attr(line, 'DEFAULT') === 'YES')
    || lines.find(line => line.startsWith('#EXT-X-MEDIA:') && attr(line, 'TYPE') === 'AUDIO' && attr(line, 'GROUP-ID') === selected.audio);
  // Preserve accessible visuals even when the separate audio track is unavailable.
  let audioUrl: string | undefined;
  if (audio && attr(audio, 'URI')) {
    try { audioUrl = await fileFromPlaylist(new URL(attr(audio, 'URI'), url).href, signal, request); }
    catch { signal.throwIfAborted(); }
  }
  return { videoUrl, ...(audioUrl ? { audioUrl } : {}) };
}

/** Stream large MP4s without buffering them in the function or hitting a buffered response limit. */
export async function streamStorePreview(url: string, signal: AbortSignal, request: typeof fetch = fetch): Promise<ReadableStream<Uint8Array>> {
  if (!storeVideoUrl(url) || !/\.(mp4|m4v)$/i.test(new URL(url).pathname)) throw new Error('Use a video file exposed by the store.');
  const res = await fetchStoreVideo(url, signal, request);
  if (Number(res.headers.get('content-length')) > MAX_VIDEO_BYTES) { await res.body!.cancel(); throw new Error('This store preview is over 250 MB.'); }
  const reader = res.body!.getReader(); let size = 0;
  // Read enough of the first chunk to verify an MP4 signature before returning a successful response.
  const chunks: Uint8Array[] = []; let prefixSize = 0;
  try {
    while (prefixSize < 12) { const { done, value } = await reader.read(); if (done) throw new Error('This preview file is empty.'); chunks.push(value); prefixSize += value.length; }
    const prefix = Buffer.concat(chunks);
    if (prefix.toString('ascii', 4, 8) !== 'ftyp') throw new Error('The store did not return an MP4 video.');
  } catch (error) { await reader.cancel().catch(() => {}); throw error; }
  return new ReadableStream({
    async pull(controller) {
      try {
        signal.throwIfAborted();
        const first = chunks.shift();
        const { done, value } = first ? { done: false, value: first } : await reader.read();
        if (done) { controller.close(); return; }
        size += value.length;
        if (size > MAX_VIDEO_BYTES) throw new Error('This store preview is over 250 MB.');
        controller.enqueue(value);
      } catch (error) { await reader.cancel().catch(() => {}); controller.error(error); }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}

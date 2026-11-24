import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lookup } from 'node:dns/promises';
import { request } from 'node:https';
import { createHash } from 'node:crypto';
import { canonical, publicAddress, type Page } from './sources.mjs';
import { digest } from './budget.mjs';
import { MAX_VIDEO_SECONDS, TranscriptionUnavailable, type createTranscriber } from './transcription.mjs';

const exec = promisify(execFile);
const MAX_BYTES = 100_000_000;
export class MediaUnavailable extends Error {}
const INSTAGRAM_POST = /^(?:\/([\w.]{1,30}))?\/(reel|reels|p|tv)\/[\w-]+$/;
export function mediaPlatform(value: string): string | null {
  const u = new URL(canonical(value));
  if (u.hostname === 'x.com' && /^\/[\w]+\/status\/\d+$/.test(u.pathname)) return 'Twitter';
  if (u.hostname === 'youtube.com' && (u.pathname === '/watch' && /^[\w-]{11}$/.test(u.searchParams.get('v') || '') || /^\/(shorts|live)\/[\w-]{11}$/.test(u.pathname))) return 'Youtube';
  // Instagram links carry the account in the path as often as not: /<user>/reel/<code>.
  if (u.hostname === 'instagram.com' && INSTAGRAM_POST.test(u.pathname)) return 'Instagram';
  if (u.hostname === 'tiktok.com' && /^\/@[\w.-]+\/video\/\d+$/.test(u.pathname)) return 'TikTok';
  return null;
}
const cdns: Record<string, string[]> = {
  Twitter: ['video.twimg.com'], Youtube: ['googlevideo.com'], Instagram: ['cdninstagram.com', 'fbcdn.net'],
  TikTok: ['tiktokcdn.com', 'tiktokcdn-us.com', 'tiktokcdn-eu.com', 'tiktokv.com', 'byteoversea.com', 'ibytedtos.com', 'muscdn.com'],
};
export function allowedMediaUrl(value: string, platform: string) {
  try { const u = new URL(canonical(value)); return (cdns[platform] || []).some(d => u.hostname === d || u.hostname.endsWith('.' + d)); }
  catch { return false; }
}
// No credentials reach extractors or media utilities. No cookies, logins or generic URL extractor.
const childEnv = () => ({ PATH: process.env.PATH, NODE_ENV: 'production' as const, LANG: 'C.UTF-8', SYSTEMROOT: process.env.SYSTEMROOT });
async function command(bin: string, args: string[], timeout = 60000) {
  return exec(bin, args, { timeout, encoding: 'utf8', maxBuffer: 4_000_000, env: childEnv() });
}
type Format = { url?: string; protocol?: string; vcodec?: string; acodec?: string; height?: number; tbr?: number; filesize?: number; fragments?: unknown };
export type MediaInfo = { webpage_url: string; extractor_key: string; title: string; description?: string; uploader?: string; uploader_id?: string;
  upload_date?: string; timestamp?: number; duration: number; formats: Format[]; entries?: unknown; is_live?: boolean; channel?: string };
export function validateMediaInfo(value: MediaInfo, source: string, platform: string) {
  // Instagram reels come without a declared duration: the downloaded file's probed duration is used instead.
  const undeclared = platform === 'Instagram' && value?.duration == null;
  if (!value || value.entries || value.is_live || value.extractor_key !== platform || canonical(value.webpage_url) !== canonical(source)
    || (!undeclared && (!Number.isFinite(value.duration) || value.duration <= 0 || value.duration > MAX_VIDEO_SECONDS)) || !Array.isArray(value.formats)) throw new MediaUnavailable('Media identity, duration or single-video metadata unavailable');
  if (platform === 'Twitter' && value.uploader_id?.toLowerCase() !== new URL(source).pathname.split('/')[1].toLowerCase()) throw new MediaUnavailable('Post uploader did not match original URL');
  const account = platform === 'Instagram' ? INSTAGRAM_POST.exec(new URL(canonical(source)).pathname)?.[1] : undefined;
  if (account && value.channel?.toLowerCase() !== account.toLowerCase()) throw new MediaUnavailable('Post account did not match original URL');
  return value;
}
export function selectFormat(info: MediaInfo, platform: string) {
  // Progressive HTTPS only: never let ffmpeg fetch remote manifests or file URLs.
  const formats = info.formats.filter(f => f.url && f.protocol === 'https' && !f.fragments && f.vcodec !== 'none'
    && f.acodec !== 'none' && (!f.filesize || f.filesize <= MAX_BYTES) && allowedMediaUrl(f.url, platform));
  formats.sort((a, b) => Math.abs((a.height || 720) - 720) - Math.abs((b.height || 720) - 720) || (a.tbr || 0) - (b.tbr || 0));
  if (!formats[0]?.url) throw new MediaUnavailable('No bounded public video file with audio; provider/login/manifest gap');
  return formats[0].url;
}
async function download(value: string, platform: string): Promise<Buffer> {
  let url = value;
  for (let redirect = 0; redirect < 5; redirect++) {
    if (!allowedMediaUrl(url, platform)) throw new MediaUnavailable('Unapproved media redirect');
    const addresses = await lookup(new URL(url).hostname, { all: true });
    if (!addresses.length || addresses.some(a => !publicAddress(a.address))) throw new MediaUnavailable('Non-public media address');
    const address = addresses.find(a => a.family === 4) || addresses[0];
    const result = await new Promise<{ status: number; location?: string; data: Buffer }>((resolve, reject) => {
      const req = request(url, { headers: { 'User-Agent': 'Mozilla/5.0' },
        lookup: (_host, options, cb) => options.all ? cb(null, [address]) : cb(null, address.address, address.family),
      }, res => {
        const chunks: Buffer[] = []; let bytes = 0;
        res.on('data', (chunk: Buffer) => { bytes += chunk.length; if (bytes > MAX_BYTES) req.destroy(new Error('Media too large')); else chunks.push(chunk); });
        res.on('end', () => resolve({ status: res.statusCode || 0, location: res.headers.location, data: Buffer.concat(chunks) }));
        res.on('error', reject);
      });
      const timer = setTimeout(() => req.destroy(new Error('Media download timeout')), 90000);
      req.on('error', reject); req.on('close', () => clearTimeout(timer)); req.end();
    });
    if ([301, 302, 303, 307, 308].includes(result.status) && result.location) { url = new URL(result.location, url).href; continue; }
    if (result.status !== 200 || result.data.length < 100) throw new MediaUnavailable('Public video download unavailable');
    return result.data;
  }
  throw new MediaUnavailable('Too many media redirects');
}
export function frameTimes(seconds: number) {
  const count = Math.min(12, Math.max(2, Math.ceil(seconds / 2)));
  return Array.from({ length: count }, (_, i) => Math.round(i * Math.max(0, seconds - 0.5) / (count - 1) * 10) / 10);
}
export function videoPage(source: string, info: MediaInfo, audio: string, frames: { time: number; text: string; image: string }[], transcribed: boolean): Page {
  const published = info.upload_date?.match(/^\d{8}$/) ? `${info.upload_date.slice(0, 4)}-${info.upload_date.slice(4, 6)}-${info.upload_date.slice(6)}`
    : info.timestamp ? new Date(info.timestamp * 1000).toISOString().slice(0, 10) : 'unknown';
  const text = `Original public video URL: ${source}\nUploader: ${info.uploader || 'unknown'} (@${(info.extractor_key === 'Instagram' && info.channel) || info.uploader_id || 'unknown'})\nTitle: ${info.title}\nPublished: ${published}\nPost description (NOT spoken audio): ${(info.description || '').slice(0, 8000)}\n\nAutomatic transcript of the complete ${info.duration.toFixed(1)}-second audio (may contain errors; speakers are NOT diarized):\n${audio || '[No intelligible speech transcribed]'}\n\nSampled on-screen text (OCR may contain errors; confirm against supplied frames):\n${frames.map(f => `[Frame ${f.time}s]\n${f.text}`).join('\n\n')}`;
  if (text.length > 100000) throw new MediaUnavailable('Video transcript exceeds evidence limit; not silently truncated');
  return { url: canonical(source), title: info.title, text, hash: digest({ text, images: frames.map(f => digest(f.image)) }), links: [],
    coverage: `${transcribed ? 'Full audio automatically transcribed' : 'No audio track available'}; ${frames.length} frames sampled at ${frames.map(f => f.time + 's').join(', ')}. Automatic speech/OCR can err. Speaker identity requires source context; not a complete visual viewing or human review.`,
    media: { duration: info.duration, transcribed, frameTimes: frames.map(f => f.time) }, images: frames.map(f => f.image) };
}
export async function readVideo(source: string, transcribe: ReturnType<typeof createTranscriber>): Promise<Page | null> {
  const platform = mediaPlatform(source); if (!platform) return null;
  let info: MediaInfo;
  try {
    const result = await command('yt-dlp', ['--ignore-config', '--no-plugin-dirs', '--no-playlist', '--no-warnings', '--skip-download', '--socket-timeout', '20', '--retries', '0',
      '--extractor-retries', '0', '--use-extractors', platform, '--dump-single-json', '--', canonical(source)], 90000);
    info = validateMediaInfo(JSON.parse(result.stdout), source, platform);
  } catch (e) {
    // Text-only X posts are normal. Other failures remain explicit video gaps.
    if (platform === 'Twitter' && /No video could be found|No video in this tweet|does not contain any video/i.test((e as {stderr?: string}).stderr || '')) return null;
    throw new MediaUnavailable('Original video metadata inaccessible, unsupported or over the 30-minute limit');
  }
  const dir = await mkdtemp(join(tmpdir(), 'sauce-source-'));
  try {
    const mediaFile = join(dir, 'source.mp4');
    try { await writeFile(mediaFile, await download(selectFormat(info, platform), platform)); }
    catch { throw new MediaUnavailable('Original public media could not be downloaded within size/time limits'); }
    let probe: { format: { duration: string }; streams: { codec_type: string }[] };
    try { probe = JSON.parse((await command('ffprobe', ['-v', 'error', '-show_format', '-show_streams', '-of', 'json', mediaFile])).stdout); }
    catch { throw new MediaUnavailable('Downloaded media is not readable'); }
    const duration = Number(probe.format.duration);
    if (!Number.isFinite(duration) || duration <= 0 || duration > MAX_VIDEO_SECONDS || (info.duration != null && Math.abs(duration - info.duration) > 5)) throw new MediaUnavailable('Incomplete video or duration mismatch');
    info.duration = duration;
    const frames: {time: number; text: string; image: string}[] = [];
    for (const time of frameTimes(duration)) {
      const file = join(dir, `frame-${time}.jpg`);
      try {
        await command('ffmpeg', ['-v', 'error', '-nostdin', '-ss', String(time), '-i', mediaFile, '-frames:v', '1', '-vf', 'scale=960:1280:force_original_aspect_ratio=decrease', '-q:v', '4', '-y', file]);
        const data = await readFile(file); if (data.length > 500000) throw new Error('Oversized frame');
        const ocr = await command('tesseract', [file, 'stdout', '--psm', '11']);
        frames.push({ time, text: ocr.stdout.trim().slice(0, 6000), image: `data:image/jpeg;base64,${data.toString('base64')}` });
      } catch { throw new MediaUnavailable('Video frame inspection failed; no complete media note created'); }
    }
    let transcript = ''; const hasAudio = probe.streams.some(s => s.codec_type === 'audio');
    if (hasAudio) {
      const file = join(dir, 'audio.mp3');
      try { await command('ffmpeg', ['-v', 'error', '-nostdin', '-i', mediaFile, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k', '-y', file], 120000); }
      catch { throw new MediaUnavailable('Audio extraction failed'); }
      const bytes = await readFile(file);
      if (bytes.length > 24_000_000) throw new MediaUnavailable('Audio exceeds transcription upload limit');
      // Budget, pricing and usage errors propagate and stop the run. A failed upload is never
      // retried: the video is recorded as a gap and only its post text is read.
      try { transcript = await transcribe(canonical(source), file, createHash('sha256').update(bytes).digest('hex'), duration); }
      catch (e) { if (e instanceof TranscriptionUnavailable) throw new MediaUnavailable(e.message); throw e; }
    }
    return videoPage(source, info, transcript, frames, hasAudio);
  } finally { await rm(dir, { recursive: true, force: true }); }
}

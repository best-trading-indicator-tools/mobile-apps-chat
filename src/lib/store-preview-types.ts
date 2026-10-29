export type StorePreview = { url: string; mediaUrl?: string; poster?: string; label: string };

/** Public store-owned media only. Every server-side redirect is checked again. */
export function storeVideoUrl(value: unknown): string {
  try {
    if (typeof value !== 'string' || value.length > 2000) return '';
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return '';
    if (u.hostname === 'apptrailers.itunes.apple.com' && u.pathname.startsWith('/itunes-assets/') && /\.(m3u8|mp4|m4v)$/i.test(u.pathname)) return u.href;
    if (u.hostname === 'play-games.googleusercontent.com' && /^\/vp\/mp4\/\d+x\d+\/[\w-]+\.mp4$/.test(u.pathname)) return u.href;
    return '';
  } catch { return ''; }
}
export function youtubePreviewUrl(value: unknown): string {
  try {
    if (typeof value !== 'string' || value.length > 2000) return '';
    const u = new URL(value);
    if (u.protocol !== 'https:' || u.username || u.password || u.port || !['www.youtube.com', 'youtube.com', 'youtu.be'].includes(u.hostname)) return '';
    const id = u.hostname === 'youtu.be' ? u.pathname.slice(1) : u.pathname === '/watch' ? u.searchParams.get('v') : /^\/embed\/([\w-]+)$/.exec(u.pathname)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube.com/watch?v=${id}` : '';
  } catch { return ''; }
}
export function cleanStorePreviews(raw: unknown, platform: 'apple' | 'google'): StorePreview[] {
  if (!Array.isArray(raw)) return [];
  const previews: StorePreview[] = [];
  for (const value of raw) {
    if (!value || typeof value !== 'object') continue;
    const url = platform === 'apple' ? storeVideoUrl(value.url) : youtubePreviewUrl(value.url);
    if (!url || (platform === 'apple' && new URL(url).hostname !== 'apptrailers.itunes.apple.com') || previews.some(p => p.url === url)) continue;
    const media = storeVideoUrl(value.mediaUrl);
    // A Play-hosted rendition must identify the same YouTube video, never a recommendation.
    const mediaUrl = platform === 'apple' ? url : media && new URL(media).pathname.endsWith(`/${new URL(url).searchParams.get('v')}.mp4`) ? media : '';
    const poster = typeof value.poster === 'string' && /^https:\/\/[a-z0-9-]+\.mzstatic\.com\//.test(value.poster) ? value.poster.slice(0, 2000) : '';
    previews.push({ url, ...(mediaUrl ? { mediaUrl } : {}), ...(poster ? { poster } : {}), label: typeof value.label === 'string' ? value.label.slice(0, 120) : `Store preview ${previews.length + 1}` });
  }
  return previews;
}

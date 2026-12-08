import 'server-only';
import { socialIntent, type LiveSocial, type SocialIntent, type SocialPlatform, type SocialPost } from './live-social';

// Monid (monid.ai) on Sauce's own key (MONID_API_KEY). Free `sft` endpoints only: every run carries
// maxCost 0, so Monid refuses anything that would charge the wallet. The free tier is shared by the
// whole site (50 calls an hour, 200 a day), so results are cached for six hours per search.
const ENDPOINTS: Record<SocialPlatform, { endpoint: string; limit: number }> = {
  tiktok: { endpoint: '/free/tiktok/search', limit: 20 },
  youtube: { endpoint: '/free/youtube/search', limit: 10 },
  x: { endpoint: '/free/x/search', limit: 20 },
};
const CACHE_MS = 6 * 60 * 60 * 1000;
const cache = new Map<string, { at: number; posts: SocialPost[] }>();

type Raw = { url?: string; author?: string | { handle?: string; displayName?: string }; channel?: string | { name?: string };
  text?: string | null; title?: string | null; views?: number; likes?: number; postedAt?: string };

function firstArray(output: unknown): Raw[] {
  if (Array.isArray(output)) return output as Raw[];
  if (output && typeof output === 'object') for (const v of Object.values(output)) if (Array.isArray(v)) return v as Raw[];
  return [];
}

class QuotaUsed extends Error {}
class KeyRefused extends Error {}

async function search(platform: SocialPlatform, query: string, signal: AbortSignal, apiKey: string): Promise<SocialPost[]> {
  const key = `${platform}|${query.toLowerCase()}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.posts;
  const { endpoint, limit } = ENDPOINTS[platform];
  const res = await fetch('https://api.monid.ai/v1/run', {
    method: 'POST', signal,
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'sft', endpoint, input: { body: { query, limit } }, maxCost: 0, tag: 'sauce-live-social' }),
  });
  if (res.status === 401 || res.status === 403) throw new KeyRefused();
  if (res.status === 429 || res.status === 402) throw new QuotaUsed();
  if (!res.ok) throw new Error(`monid-${res.status}`);
  const data = await res.json() as { status?: string; output?: unknown; providerResponse?: { httpStatus?: number } };
  const http = data.providerResponse?.httpStatus;
  if (http === 429 || data.status === 'BLOCKED') throw new QuotaUsed();
  const posts = http === 404 ? [] : data.status !== 'COMPLETED' || (http && http >= 400) ? null : firstArray(data.output).flatMap(r => {
    if (typeof r.url !== 'string' || typeof r.postedAt !== 'string' || !Number.isFinite(Date.parse(r.postedAt))) return [];
    const author = typeof r.author === 'string' ? r.author : r.author?.handle || r.author?.displayName
      || (typeof r.channel === 'string' ? r.channel : r.channel?.name) || '';
    return [{ platform, url: r.url, author, text: (r.title || r.text || '').replace(/\s+/g, ' ').trim(),
      views: typeof r.views === 'number' ? r.views : null, likes: typeof r.likes === 'number' ? r.likes : null, postedAt: r.postedAt }];
  });
  if (!posts) throw new Error('monid-failed');
  cache.set(key, { at: Date.now(), posts });
  return posts;
}

// The visitor's own Monid key when they added one (it spares Sauce's shared quota), else Sauce's.
export async function liveSocialFor(intent: SocialIntent, signal: AbortSignal, visitorKey?: string): Promise<LiveSocial> {
  const base = { checkedAt: new Date().toISOString(), query: intent.query, platforms: intent.platforms, days: intent.days };
  const apiKey = visitorKey || process.env.MONID_API_KEY;
  if (!apiKey) return { ...base, status: 'unavailable', posts: [], reason: 'quota', note: 'Add your own free Monid key in Settings to search TikTok, YouTube and X live.' };
  const since = Date.now() - intent.days * 86_400_000;
  const results = await Promise.allSettled(intent.platforms.map(p => search(p, intent.query, signal, apiKey)));
  const errors = results.flatMap(r => r.status === 'rejected' ? [r.reason] : []);
  if (errors.length === results.length && errors.some(e => e instanceof KeyRefused) && visitorKey)
    return { ...base, status: 'unavailable', posts: [], reason: 'own-key', note: 'Monid refused your key. Check it in Settings.' };
  if (errors.length === results.length && errors.some(e => e instanceof QuotaUsed)) return visitorKey
    ? { ...base, status: 'unavailable', posts: [], reason: 'own-key', note: 'Your Monid key reached its free limit for now (50 an hour, 200 a day). Try again later or fund your Monid wallet.' }
    : { ...base, status: 'unavailable', posts: [], reason: 'quota', note: 'Sauce’s free live-social quota is used up for now. Add your own free Monid key in Settings to keep searching TikTok, YouTube and X live.' };
  const posts = results.flatMap(r => r.status === 'fulfilled' ? r.value : [])
    .filter(p => Date.parse(p.postedAt) >= since)
    .sort((a, b) => (b.views ?? b.likes ?? 0) - (a.views ?? a.likes ?? 0))
    .slice(0, 10);
  const failed = results.filter(r => r.status === 'rejected').length;
  if (failed === results.length) return { ...base, status: 'unavailable', posts: [], note: 'Live social lookup is unavailable right now. Answers use existing research.' };
  return posts.length ? { ...base, status: 'found', posts }
    : { ...base, status: 'empty', posts: [], note: `No ${intent.platforms.join('/')} posts for "${intent.query}" in the last ${intent.days} days.` };
}

export async function liveSocialLookup(question: string, app: { name?: string; category?: string } | undefined, signal: AbortSignal, visitorKey?: string) {
  const intent = socialIntent(question, app);
  return intent ? liveSocialFor(intent, signal, visitorKey) : null;
}

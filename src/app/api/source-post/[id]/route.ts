import { fetchTweet } from 'react-tweet/api';
import { parseSourcePost, SOURCE_POST_ID } from '@/lib/source-post';

/** Public post ID only. Incoming cookies, chat context and provider keys are never forwarded. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const unavailable = (status: number) => Response.json({ error: 'This post is unavailable here. You can still open the original.' },
    { status, headers: { 'Cache-Control': 'no-store' } });
  if (!SOURCE_POST_ID.test(id)) return unavailable(400);
  try {
    const { data, tombstone, notFound } = await fetchTweet(id, {
      credentials: 'omit', redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000),
    });
    if (tombstone || notFound) return unavailable(404);
    const post = parseSourcePost(data, id);
    if (!post) return unavailable(404);
    // Cache only successful public previews for five minutes; no stale fallback after removal.
    return Response.json({ post }, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } });
  } catch {
    return unavailable(503);
  }
}

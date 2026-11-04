import { z } from 'zod';
import { publicMediaUrl } from './reply-visuals';

export const SOURCE_POST_ID = /^[1-9]\d{0,19}$/;
export type SourcePostMedia = { type: 'photo' | 'video'; url: string; poster?: string; alt: string; width: number; height: number };
export type SourcePost = {
  id: string; url: string; author: { name: string; handle: string; avatar?: string };
  text: string; publishedAt: string; truncated: boolean; media: SourcePostMedia[];
};

/** Only X's fixed media hosts may supply pixels; no model-supplied asset URLs. */
export function sourceMediaUrl(value: unknown, video = false): string | undefined {
  const url = publicMediaUrl(value);
  if (!url) return;
  const allowed = video ? ['video.twimg.com'] : ['pbs.twimg.com', 'abs.twimg.com'];
  return allowed.includes(new URL(url).hostname) ? url : undefined;
}

const media = z.object({
  type: z.enum(['photo', 'video', 'animated_gif']), media_url_https: z.string(), ext_alt_text: z.string().optional(),
  original_info: z.object({ width: z.number().int().positive().max(16384), height: z.number().int().positive().max(16384) }),
  video_info: z.object({ variants: z.array(z.object({ content_type: z.string(), url: z.string(), bitrate: z.number().optional() })).max(20) }).optional(),
});
const source = z.object({
  __typename: z.literal('Tweet'), id_str: z.string().regex(SOURCE_POST_ID), text: z.string().max(50000),
  created_at: z.string().refine(value => Number.isFinite(Date.parse(value))),
  display_text_range: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional(),
  user: z.object({ name: z.string().max(200), screen_name: z.string().regex(/^\w{1,15}$/), profile_image_url_https: z.string().optional() }),
  mediaDetails: z.array(media).max(4).optional(), note_tweet: z.object({ id: z.string() }).optional(), possibly_sensitive: z.boolean().optional(),
});

/** Normalize the public provider response, never HTML or scripts, for our native card. */
export function parseSourcePost(value: unknown, expectedId: string): SourcePost | null {
  const result = source.safeParse(value);
  if (!result.success || result.data.id_str !== expectedId || result.data.possibly_sensitive) return null;
  const data = result.data;
  const media: SourcePostMedia[] = (data.mediaDetails || []).flatMap<SourcePostMedia>(item => {
    const poster = sourceMediaUrl(item.media_url_https);
    const size = { width: item.original_info.width, height: item.original_info.height };
    if (item.type === 'photo') return poster ? [{ type: 'photo' as const, url: poster, alt: item.ext_alt_text || 'Image attached to the source post', ...size }] : [];
    const video = item.video_info?.variants.filter(variant => variant.content_type === 'video/mp4' && sourceMediaUrl(variant.url, true))
      .sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
    return video ? [{ type: 'video' as const, url: video.url, poster, alt: item.ext_alt_text || 'Video attached to the source post', ...size }] : [];
  });
  const range = data.display_text_range;
  const text = range && range[1] > range[0] ? Array.from(data.text).slice(range[0], range[1]).join('') : data.text;
  return { id: data.id_str, url: `https://x.com/${data.user.screen_name}/status/${data.id_str}`,
    author: { name: data.user.name, handle: data.user.screen_name, avatar: sourceMediaUrl(data.user.profile_image_url_https) },
    text: text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'),
    publishedAt: data.created_at, truncated: !!data.note_tweet, media };
}

import { z } from 'zod';
import { publicMediaUrl } from './reply-visuals';

// Saved chats retain public library references, never image pixels or user attachment URLs.
const callVisualSchema = z.object({
  title: z.string().min(1).max(300),
  url: z.string().max(512).regex(/^https:\/\/gimmethesauce\.com\/research\/(?:[a-z0-9_-]+\/)+[a-z0-9_-]+\.(?:webp|png|jpe?g)$/i),
  caption: z.string().max(2000),
  credit: z.string().min(1).max(500),
  sourceUrl: z.string().refine(url => !!publicMediaUrl(url)),
  timestampSeconds: z.number().int().nonnegative().optional(),
});
export type CallVisual = z.infer<typeof callVisualSchema>;
export function cleanCallVisual(value: unknown): CallVisual | undefined {
  return callVisualSchema.safeParse(value).data;
}

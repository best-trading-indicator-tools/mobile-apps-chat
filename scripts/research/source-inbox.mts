import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import { canonical } from './sources.mjs';
const schema = z.object({ version: z.literal(1), sources: z.array(z.object({
  slug: z.string(), url: z.string(), addedAt: z.iso.date(), reason: z.string().max(500),
}).strict()) }).strict();
export type InboxSource = z.infer<typeof schema>['sources'][number];
export async function readSourceInbox(root: string, people: {slug: string}[]) {
  let value;
  try { value = JSON.parse(await readFile(join(root, 'content/research/source-inbox.json'), 'utf8')); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []; throw e; }
  return schema.parse(value).sources.map(row => {
    if (!people.some(p => p.slug === row.slug)) throw new Error('Unknown founder in source inbox');
    return { ...row, url: canonical(row.url) };
  });
}
export function pendingInboxUrls(rows: InboxSource[], slug: string, current: {url: string}[], history: {url: string; outcome: string; mediaGap?: string}[]) {
  const complete = new Set([...current.map(c => c.url), ...history.filter(c => ['video-evidence-checked', 'already-in-library'].includes(c.outcome) && !c.mediaGap).map(c => c.url)]);
  return [...new Set(rows.filter(r => r.slug === slug).map(r => r.url))].filter(u => !complete.has(u));
}

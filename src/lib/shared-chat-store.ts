import 'server-only';
import { createHash } from 'node:crypto';
import { get, put } from '@vercel/blob';
import { z } from 'zod';
import { getFounder } from './founders';
import { type ChatSnapshot, type PublishedChat, SHARE_ID } from './shared-chat';

const mentor = z.string().max(80).refine(slug => !!getFounder(slug));
const text = z.string().min(1).max(200_000);
export const snapshotSchema = z.strictObject({
  host: mentor,
  turns: z.array(z.discriminatedUnion('role', [
    z.strictObject({ role: z.literal('user'), text }),
    z.strictObject({ role: z.literal('assistant'), text, mentor }),
  ])).min(1).max(1000).refine(turns => turns.at(-1)?.role === 'assistant'),
});

export function ownerShareId(key: string) {
  if (!/^[a-f0-9]{64}$/.test(key)) return null;
  return createHash('sha256').update('sauce/share/v1/' + key).digest('hex').slice(0, 32);
}

type RecordValue = PublishedChat | { removed: true };
const path = (id: string) => `shared-chats/v1/${id}.json`;
const store = {
  async read(id: string): Promise<RecordValue | null> {
    const result = await get(path(id), { access: 'private', useCache: false, abortSignal: AbortSignal.timeout(8000) });
    if (!result) return null;
    if (result.statusCode !== 200) throw new Error('Snapshot unavailable');
    return new Response(result.stream).json();
  },
  async write(id: string, record: RecordValue, overwrite: boolean) {
    await put(path(id), JSON.stringify(record), { access: 'private', allowOverwrite: overwrite,
      addRandomSuffix: false, contentType: 'application/json', abortSignal: AbortSignal.timeout(8000) });
  },
};

export async function readSharedChat(id: string, storage = store) {
  if (!SHARE_ID.test(id)) return null;
  const record = await storage.read(id);
  return record && !('removed' in record) ? record : null;
}

// Retries and simultaneous creates return the original snapshot. A removed ID stays retired.
export async function publishSharedChat(id: string, snapshot: ChatSnapshot, storage = store): Promise<boolean> {
  const record = await storage.read(id);
  if (record) return !('removed' in record);
  try {
    await storage.write(id, { ...snapshot, sharedAt: new Date().toISOString() }, false);
    return true;
  } catch (error) {
    const existing = await storage.read(id);
    if (!existing) throw error;
    return !('removed' in existing);
  }
}

export async function removeSharedChat(id: string, storage = store) {
  const record = await storage.read(id);
  if (record && !('removed' in record)) await storage.write(id, { removed: true }, true);
}

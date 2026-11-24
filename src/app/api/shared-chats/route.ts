import { checkBotId } from 'botid/server';
import { MAX_SHARE_BYTES } from '@/lib/shared-chat';
import { ownerShareId, publishSharedChat, readSharedChat, removeSharedChat, snapshotSchema } from '@/lib/shared-chat-store';
import { smallJson } from '@/lib/small-json';
import { getFounder } from '@/lib/founders';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' };
const reply = (value: unknown, status = 200) => Response.json(value, { status, headers });
const unavailable = () => reply({ error: 'Sharing is temporarily unavailable. Try again.' }, 503);

export async function GET(request: Request) {
  try {
    const record = await readSharedChat(new URL(request.url).searchParams.get('id') || '');
    if (!record) return reply({ error: 'This link is unavailable.' }, 404);
    const people = [...new Set([record.host, ...record.turns.flatMap(turn => turn.mentor ? [turn.mentor] : [])])];
    const mentors = people.map(slug => {
      const founder = getFounder(slug);
      // Mentors removed from the roster stay readable but can't be invited to a new chat.
      return { slug, name: founder?.name || 'AI mentor', avatar: founder?.avatar, available: Boolean(founder) };
    });
    return reply({ ...record, mentors });
  } catch { return unavailable(); }
}

function owner(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return null;
  const token = request.headers.get('authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
  return token ? ownerShareId(token) : null;
}

export async function POST(request: Request) {
  const id = owner(request);
  if (!id) return reply({ error: 'Open Share from your Sauce chat.' }, 403);
  let body;
  try { body = await smallJson(request, MAX_SHARE_BYTES); }
  catch { return reply({ error: 'This conversation exceeds the sharing limit.' }, 413); }
  const snapshot = snapshotSchema.safeParse(body);
  if (!snapshot.success) return reply({ error: 'This conversation cannot be shared as a snapshot.' }, 400);
  try {
    if (process.env.VERCEL === '1') {
      const bot = await checkBotId({ advancedOptions: { checkLevel: 'basic' } });
      if (!bot.isHuman || bot.isBot || bot.isVerifiedBot || bot.bypassed)
        return reply({ error: 'Reload Sauce in your browser and try sharing again.' }, 403);
    }
    if (!await publishSharedChat(id, snapshot.data)) return reply({ error: 'This link was removed. Create a new link.' }, 410);
    return reply({ id });
  } catch { return unavailable(); }
}

export async function DELETE(request: Request) {
  const id = owner(request);
  if (!id) return reply({ error: 'Open Share from your Sauce chat.' }, 403);
  try { await removeSharedChat(id); return reply({ removed: true }); }
  catch { return unavailable(); }
}

import { connection } from 'next/server';
import { upgradeWebSocket } from '@vercel/functions';
import { fishRelay, RELAY_MAX_BYTES, sameSocketOrigin } from '@/lib/fish-relay';

export const maxDuration = 800;
export async function GET(request: Request) {
  await connection();
  if (!sameSocketOrigin(request)) return new Response('Forbidden', { status: 403 });
  if (request.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response('WebSocket required', { status: 426 });
  return upgradeWebSocket(ws => { fishRelay(ws); }, { maxPayload: RELAY_MAX_BYTES });
}

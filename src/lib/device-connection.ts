import { isProvider, type ProviderId } from './provider-catalog';
import { chatReplyEvents } from './call-visual-stream';
import type { CallVisual } from './call-visual';

const localOrigin = 'http://127.0.0.1:48765';
export type DeviceConnection = { provider: ProviderId; model: string; token: string };
export function validDevice(value: unknown): value is DeviceConnection {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<DeviceConnection>;
  return isProvider(v.provider) && typeof v.model === 'string' && v.model.length > 0 && v.model.length <= 120 && typeof v.token === 'string' && /^[0-9a-f]{64}$/.test(v.token);
}

async function devicePost(path: string, body: unknown, signal: AbortSignal, token?: string, request = fetch) {
  let response;
  try {
    response = await request(localOrigin + path, { method: 'POST', signal, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
  } catch (e) {
    signal.throwIfAborted();
    throw new Error('Sauce Connect didn’t answer. Check that its terminal says “Sauce Connect is ready” and that your browser allows local network access.', { cause: e });
  }
  const data = await response.json();
  if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : 'The computer connection failed.');
  return data;
}
export async function pairDevice(provider: ProviderId, signal: AbortSignal): Promise<DeviceConnection> {
  const value = await devicePost('/pair', { provider }, signal);
  if (!validDevice(value) || value.provider !== provider) throw new Error('The connector returned an invalid pairing. Download the current version and retry.');
  return value;
}
export async function disconnectDevice(device: DeviceConnection) {
  await devicePost('/disconnect', {}, AbortSignal.timeout(3000), device.token);
}

export async function deviceMentorReply(device: DeviceConnection, body: string, signal: AbortSignal, request = fetch) {
  const prepared = await request('/api/chat/device', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal });
  if (!prepared.ok) return prepared;
  const { prompt, question, visuals, apple } = await prepared.json() as { prompt: string; question: string; visuals?: CallVisual[]; apple?: unknown };
  const result = await devicePost('/reply', { provider: device.provider, prompt, question }, signal, device.token, request);
  if (typeof result.text !== 'string' || !result.text.trim()) throw new Error('Your agent returned an empty reply.');
  const events: object[] = [];
  if (apple) events.push({ type: 'apple-policy', check: apple });
  for await (const event of chatReplyEvents((async function* () { yield result.text; })(), visuals)) events.push(event);
  events.push({ type: 'done' });
  return new Response(events.map(event => JSON.stringify(event) + '\n').join(''), { headers: { 'Content-Type': 'application/x-ndjson' } });
}

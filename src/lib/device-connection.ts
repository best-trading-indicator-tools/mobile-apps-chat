import { isProvider, type ProviderId } from './provider-catalog';
import { chatReplyEvents } from './call-visual-stream';
import type { CallVisual } from './call-visual';

const cliOrigin = 'http://127.0.0.1:48765', macOrigin = 'http://127.0.0.1:48766';
export type DeviceConnection = { provider: ProviderId; model: string; token: string; client?: 'mac'; capabilities?: { images: boolean; web: boolean } };
export function validDevice(value: unknown): value is DeviceConnection {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<DeviceConnection>;
  if (v.client !== undefined && v.client !== 'mac') return false;
  if (v.capabilities !== undefined && (!v.capabilities || typeof v.capabilities.images !== 'boolean' || typeof v.capabilities.web !== 'boolean')) return false;
  return isProvider(v.provider) && typeof v.model === 'string' && v.model.length > 0 && v.model.length <= 120 && typeof v.token === 'string' && /^[0-9a-f]{64}$/.test(v.token);
}

class DeviceRequestError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

async function devicePost(path: string, body: unknown, signal: AbortSignal, token?: string, request = fetch, client?: 'mac') {
  let response;
  try {
    response = await request((client === 'mac' ? macOrigin : cliOrigin) + path, { method: 'POST', signal, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify(body) });
  } catch (e) {
    signal.throwIfAborted();
    throw new Error('Sauce Connect didn’t answer. Open Sauce Connect on this computer and allow local network access in your browser.', { cause: e });
  }
  const data = await response.json();
  if (!response.ok) throw new DeviceRequestError(response.status, typeof data.error === 'string' ? data.error : 'The computer connection failed.');
  return data;
}
export async function pairDevice(provider: ProviderId, signal: AbortSignal, nonce?: string, client?: 'mac'): Promise<DeviceConnection> {
  const target = nonce ? 'mac' : client;
  const value = await devicePost('/pair', { provider, ...(nonce ? { nonce } : {}) }, signal, undefined, fetch, target);
  if (!validDevice(value) || value.provider !== provider || value.client !== target) throw new Error('The connector returned an invalid pairing. Download the current version and retry.');
  return value;
}
export async function disconnectDevice(device: DeviceConnection) {
  try {
    const result = await devicePost('/disconnect', {}, AbortSignal.timeout(5000), device.token, fetch, device.client);
    if (result.disconnected !== true) throw new Error('Sauce Connect did not confirm disconnection.');
  } catch (error) {
    // A replaced or already revoked grant is also safe to forget.
    if (!(error instanceof DeviceRequestError && error.status === 401)) throw error;
  }
}

export async function deviceMentorReply(device: DeviceConnection, body: string, signal: AbortSignal, request = fetch) {
  const prepared = await request('/api/chat/device', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal });
  if (!prepared.ok) return prepared;
  const { prompt, question, visuals, apple, images = [], effort, review } = await prepared.json() as { prompt: string; question: string; images?: import('./chat-types').ImageAttachment[]; visuals?: CallVisual[]; apple?: unknown; effort?: 'low' | 'medium'; review?: boolean };
  if (images.length && !device.capabilities?.images) throw new Error(device.capabilities ? 'This paired model does not accept images.' : 'Update Sauce Connect in Settings and pair again to send pictures and video.');
  const { deviceWebMode } = JSON.parse(body);
  const result = await devicePost('/reply', { provider: device.provider, prompt, question, ...(images.length ? { images } : {}), webMode: device.capabilities?.web ? deviceWebMode : 'off', ...(effort ? { effort } : {}), ...(review === false ? { review: false } : {}) }, signal, device.token, request, device.client);
  if (typeof result.text !== 'string' || !result.text.trim()) throw new Error('Your agent returned an empty reply.');
  const events: object[] = [];
  if (apple) events.push({ type: 'apple-policy', check: apple });
  for await (const event of chatReplyEvents((async function* () { yield result.text; })(), visuals)) events.push(event);
  events.push({ type: 'done' });
  return new Response(events.map(event => JSON.stringify(event) + '\n').join(''), { headers: { 'Content-Type': 'application/x-ndjson' } });
}

/** A free-tool roast on the visitor's paired plan: the site's prompt and images in, the agent's raw JSON text out. */
export async function deviceRoastReply(device: DeviceConnection, prompt: { system: string; text: string; images: import('./chat-types').ImageAttachment[] }, signal: AbortSignal, request = fetch): Promise<string> {
  if (prompt.images.length && !device.capabilities?.images) throw new Error(device.capabilities ? 'This paired model does not accept images.' : 'Update Sauce Connect in Settings and pair again to send pictures and video.');
  const result = await devicePost('/reply', { provider: device.provider, prompt: prompt.system, question: prompt.text, ...(prompt.images.length ? { images: prompt.images } : {}), webMode: 'off' }, signal, device.token, request, device.client);
  if (typeof result.text !== 'string' || !result.text.trim()) throw new Error('Your agent returned an empty reply.');
  return result.text;
}

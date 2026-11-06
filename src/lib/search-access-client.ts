import type { ProviderId } from './provider-catalog';

// A refresh hint only: the server still verifies the signed proof, provider,
// key, human check and budget before allowing any embedding request.
function fresh(token: string | undefined, now: number) {
  try {
    const data = JSON.parse(atob(token!.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')));
    return Number.isSafeInteger(data.expires) && data.expires > now + 60_000;
  } catch { return false; }
}
type Connection = { provider: ProviderId; apiKey: string; searchAccess?: string };
const refreshed = new Map<ProviderId, { key: string; token?: string; nextAttempt: number; pending?: Promise<string | undefined> }>();

/** Refresh verification without changing the user's saved key or model. */
export async function refreshSearchAccess(connection: Connection, signal: AbortSignal, request: typeof fetch = fetch, now = Date.now()): Promise<string | undefined> {
  if (fresh(connection.searchAccess, now)) return connection.searchAccess;
  const old = refreshed.get(connection.provider);
  if (old?.key === connection.apiKey) {
    if (old.pending) return old.pending;
    if (fresh(old.token, now) || now < old.nextAttempt) return old.token;
  }
  const entry = { key: connection.apiKey, nextAttempt: now + 600_000 } as NonNullable<typeof old>;
  refreshed.set(connection.provider, entry);
  entry.pending = (async () => {
    try {
      const result = await request('/api/models', { method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${connection.apiKey}` },
        body: JSON.stringify({ provider: connection.provider }), signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]) });
      if (!result.ok) return undefined;
      const data = await result.json();
      if (typeof data.searchAccess === 'string' && data.searchAccess.length <= 1000 && fresh(data.searchAccess, now)) entry.token = data.searchAccess;
      return entry.token;
    } catch { return undefined; }
    finally { delete entry.pending; }
  })();
  return entry.pending;
}

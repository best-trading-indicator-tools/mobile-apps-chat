import 'server-only';

export function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || !secret) throw new Error('Advertiser reporting is not configured.');
  return { url, key, secret };
}
export async function supabase<T>(path: string, options: { token?: string; service?: boolean; method?: string; body?: unknown; prefer?: string } = {}): Promise<T> {
  const { url, key, secret } = supabaseConfig();
  const response = await fetch(`${url}${path}`, {
    method: options.method || 'GET', cache: 'no-store', signal: AbortSignal.timeout(15000),
    headers: { apikey: options.service ? secret : key, Authorization: `Bearer ${options.service ? secret : options.token || key}`,
      'Content-Type': 'application/json', ...(options.prefer ? { Prefer: options.prefer } : {}) },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  if (!response.ok) throw new Error('Advertiser service request failed.');
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}
export const rest = <T>(table: string, query = '', token?: string) => supabase<T>(`/rest/v1/${table}${query ? `?${query}` : ''}`, { token });
export const write = <T>(table: string, body: unknown, query = '') => supabase<T>(`/rest/v1/${table}${query ? `?${query}` : ''}`, { service: true, method: 'POST', body, prefer: 'resolution=merge-duplicates,return=representation' });
export const privateHeaders = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' };

import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { checkBotId } from 'botid/server';
import { budgetDay, type SearchActors } from './budget';

const TTL = 24 * 60 * 60 * 1000;
const mac = (value: string, secret: string) => createHmac('sha256', secret).update(value).digest('hex');
export function issueSearchAccess(provider: string, key: string, now = Date.now(), secret = process.env.SAUCE_RETRIEVAL_SECRET): string | undefined {
  if (!secret) return undefined;
  const data = Buffer.from(JSON.stringify({ purpose: 'search-access-v1', provider, key: mac(`key:${provider}:${key}`, secret), expires: now + TTL })).toString('base64url');
  return `${data}.${mac(data, secret)}`;
}
export function validSearchAccess(token: unknown, provider: string, key: string, now = Date.now(), secret = process.env.SAUCE_RETRIEVAL_SECRET): boolean {
  if (!secret || typeof token !== 'string' || token.length > 1000) return false;
  try {
    const [data, signature, extra] = token.split('.');
    const expected = mac(data, secret);
    if (extra || !signature || signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
    const value = JSON.parse(Buffer.from(data, 'base64url').toString());
    return value.purpose === 'search-access-v1' && value.provider === provider && value.key === mac(`key:${provider}:${key}`, secret)
      && Number.isSafeInteger(value.expires) && value.expires > now && value.expires <= now + TTL;
  } catch { return false; }
}
export function networkIdentity(ip: string): string | null {
  const version = isIP(ip);
  if (version === 4) return ip;
  if (version !== 6 || ip.includes('%')) return null;
  // Canonicalize IPv6 and group privacy-address rotation within a /64.
  const canonical = new URL(`http://[${ip}]`).hostname.slice(1, -1);
  const [left, right = ''] = canonical.split('::');
  const a = left ? left.split(':') : [], b = right ? right.split(':') : [];
  const groups = canonical.includes('::') ? [...a, ...Array(8 - a.length - b.length).fill('0'), ...b] : a;
  if (groups.slice(0, 5).every(g => parseInt(g, 16) === 0) && parseInt(groups[5], 16) === 65535) {
    const tail = groups.slice(6).map(g => parseInt(g, 16));
    return `${tail[0] >> 8}.${tail[0] & 255}.${tail[1] >> 8}.${tail[1] & 255}`;
  }
  return groups.slice(0, 4).map(g => parseInt(g, 16).toString(16)).join(':') + '::/64';
}
export function searchActors(headers: Headers, provider: string, key: string, now = Date.now(), secret = process.env.SAUCE_RETRIEVAL_SECRET): SearchActors | null {
  if (!secret) return null;
  // Only Vercel's overwritten client-IP header is trusted in production.
  // No client-supplied x-real-ip / x-forwarded-for fallback.
  const ip = process.env.VERCEL === '1' ? networkIdentity(headers.get('x-vercel-forwarded-for') || '')
    : process.env.NODE_ENV !== 'production' ? 'local-development' : null;
  if (!ip) return null;
  const day = budgetDay(now);
  return { key: mac(`${day}:key:${provider}:${key}`, secret), ip: mac(`${day}:ip:${ip}`, secret) };
}
// An injectable wrapper keeps route tests offline. Production always performs
// Basic validation; never enable billable Deep Analysis through this code.
export const browserCheck = { verify: () => checkBotId({ advancedOptions: { checkLevel: 'basic' } }) };
export async function authorizeSearch(request: Request, provider: string, key: string): Promise<SearchActors | null> {
  // BotID strips the standard authorization header from its verification payload.
  // Older clients can still chat, but must not send a custom key header to BotID.
  if (request.headers.has('x-sauce-key') || request.headers.get('authorization') !== `Bearer ${key}`) return null;
  if (!validSearchAccess(request.headers.get('x-sauce-search-access'), provider, key)) return null;
  const actors = searchActors(request.headers, provider, key);
  if (!actors) return null;
  try {
    const result = await browserCheck.verify();
    return result.isHuman && !result.isBot && !result.isVerifiedBot && !result.bypassed ? actors : null;
  } catch { return null; }
}

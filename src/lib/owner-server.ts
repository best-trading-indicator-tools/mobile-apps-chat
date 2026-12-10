import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';
import { OWNER_COOKIE } from './owner';

const digest = (value: string) => createHash('sha256').update(value).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

// The cookie holds a hash of the key, never the key itself.
export function ownerCookieValue(key = process.env.OWNER_KEY): string | null {
  return key && key.length >= 24 ? createHash('sha256').update('owner:' + key).digest('hex') : null;
}

export function isOwnerKey(candidate: string | null | undefined, key = process.env.OWNER_KEY): boolean {
  return !!candidate && !!key && key.length >= 24 && same(candidate, key);
}

// Website requests carry the cookie. Assistants carry the key in the connector
// URL (?owner=…) or an X-Sauce-Owner header, since they cannot keep cookies.
export function isOwnerRequest(request: Request, key = process.env.OWNER_KEY): boolean {
  const expected = ownerCookieValue(key);
  if (!expected) return false;
  try {
    if (isOwnerKey(new URL(request.url).searchParams.get('owner'), key)) return true;
  } catch { /* An unparsable URL is not the owner. */ }
  if (isOwnerKey(request.headers.get('x-sauce-owner'), key)) return true;
  const cookie = (request.headers.get('cookie') ?? '').split(/;\s*/).find(part => part.startsWith(OWNER_COOKIE + '='));
  return !!cookie && same(cookie.slice(OWNER_COOKIE.length + 1), expected);
}

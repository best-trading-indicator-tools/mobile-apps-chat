import { isOwnerKey, ownerCookieValue } from '@/lib/owner-server';
import { OWNER_COOKIE, OWNER_FLAG } from '@/lib/owner';

// Marks (or unmarks with ?off=1) this browser as the site owner's, so its visits,
// chats and tool use are never counted in DataFast, Vercel Analytics or /stats.
const headers = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' };

export function GET(request: Request) {
  const url = new URL(request.url);
  if (!isOwnerKey(url.searchParams.get('key'))) return new Response('Not found', { status: 404, headers });
  const off = url.searchParams.get('off') === '1';
  const cookie = off ? `${OWNER_COOKIE}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax`
    : `${OWNER_COOKIE}=${ownerCookieValue()}; Path=/; Max-Age=315360000; Secure; HttpOnly; SameSite=Lax`;
  const script = off
    ? `localStorage.removeItem('${OWNER_FLAG}');localStorage.removeItem('datafast_ignore');`
    : `localStorage.setItem('${OWNER_FLAG}','1');localStorage.setItem('datafast_ignore','true');`;
  const message = off ? 'This browser is counted again.' : 'Done. This browser is no longer counted in any Sauce stats.';
  const body = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Sauce owner</title>`
    + `<body style="font:16px system-ui;padding:40px;background:#16120f;color:#f3e9da"><p>${message}</p><p><a style="color:#efbc55" href="/">Back to Sauce</a></p>`
    + `<script>try{${script}}catch(e){document.body.insertAdjacentHTML('beforeend','<p>Storage is blocked in this browser.</p>')}</script></body></html>`;
  return new Response(body, { headers: { ...headers, 'Set-Cookie': cookie } });
}

import { SAUCE_ORIGIN } from './catalog';

export function allowedOrigin(request: Request): string | null {
  const origin = request.headers.get('origin');
  if (!origin) return null;
  const origins = new Set([SAUCE_ORIGIN, 'https://sauce-peach.vercel.app', 'https://chatgpt.com', 'https://claude.ai',
    ...(process.env.SAUCE_MCP_ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean)]);
  const url = new URL(request.url);
  if (['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) origins.add(url.origin);
  return origins.has(origin) ? origin : '';
}

export function integrationHeaders(origin: string | null): Record<string, string> {
  return {
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin',
    ...(origin ? { 'Access-Control-Allow-Origin': origin } : {}),
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version, MCP-Session-Id, MCP-Method, MCP-Name',
    'Access-Control-Expose-Headers': 'MCP-Protocol-Version',
  };
}

export function integrationGuard(request: Request): Response | null {
  if (allowedOrigin(request) === '') return Response.json({ error: 'Origin not allowed.' }, { status: 403, headers: integrationHeaders(null) });
  return null;
}

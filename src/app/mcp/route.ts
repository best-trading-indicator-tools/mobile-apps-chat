import { createMcpHandler } from '@modelcontextprotocol/server';
import { createSauceMcpServer } from '@/lib/integrations/mcp';
import { allowedOrigin, integrationGuard, integrationHeaders } from '@/lib/integrations/http';
import { INTEGRATION_TOOLS } from '@/lib/integrations/tools';
import { countServerUsage, mcpToolNames } from '@/lib/usage-server';

export const maxDuration = 20;

// Per-request instances also support older initialize-based Streamable HTTP clients.
const handler = createMcpHandler(createSauceMcpServer, {
  legacy: 'stateless', maxRequestBodySize: 16_384, maxSubscriptions: 0,
});

export async function POST(request: Request) {
  const blocked = integrationGuard(request);
  if (blocked) return blocked;
  const tools = await mcpToolNames(request, INTEGRATION_TOOLS);
  const response = await handler.fetch(request);
  if (response.ok) for (const tool of tools) countServerUsage(request, 'Integration Tool', { tool, via: 'mcp' });
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(integrationHeaders(allowedOrigin(request)))) headers.set(key, value);
  return new Response(response.body, { status: response.status, headers });
}

export function GET(request: Request) {
  return integrationGuard(request) || Response.json({ error: 'Use an MCP client to POST here. Setup: https://gimmethesauce.com/connect' }, {
    status: 405, headers: { ...integrationHeaders(allowedOrigin(request)), Allow: 'POST, OPTIONS' },
  });
}

export function DELETE(request: Request) { return GET(request); }
export function OPTIONS(request: Request) {
  return integrationGuard(request) || new Response(null, { status: 204, headers: integrationHeaders(allowedOrigin(request)) });
}

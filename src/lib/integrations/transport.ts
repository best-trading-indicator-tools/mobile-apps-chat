import { createMcpHandler } from '@modelcontextprotocol/server';
import { createDirectoryServer, createSauceMcpServer } from '@/lib/integrations/mcp';
import { allowedOrigin, integrationGuard, integrationHeaders } from '@/lib/integrations/http';
import { DIRECTORY_TOOLS, INTEGRATION_TOOLS } from '@/lib/integrations/tools';
import { countServerUsage, countSponsorDelivery, mcpRequestInfo } from '@/lib/usage-server';

export async function handleMcpPost(request: Request, directory: boolean) {
  const blocked = integrationGuard(request);
  if (blocked) return blocked;
  const { tools, client } = await mcpRequestInfo(request, directory ? DIRECTORY_TOOLS : INTEGRATION_TOOLS);
  // The observer belongs to this request, including streamed/batched tool results.
  const handler = createMcpHandler(directory ? createDirectoryServer : () => createSauceMcpServer((tool, result) => countSponsorDelivery(request, tool, result, 'mcp')), {
    legacy: 'stateless', maxRequestBodySize: 16_384, maxSubscriptions: 0,
  });
  const response = await handler.fetch(request);
  if (response.ok) for (const tool of tools) countServerUsage(request, 'Integration Tool', { tool, via: directory ? 'directory' : 'mcp' });
  if (response.ok && client) countServerUsage(request, 'MCP Connect', { client, via: directory ? 'directory' : 'mcp' });
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(integrationHeaders(allowedOrigin(request)))) headers.set(key, value);
  return new Response(response.body, { status: response.status, headers });
}

export function GET(request: Request) {
  return integrationGuard(request) || Response.json({ error: 'Use an MCP client to POST here.' }, {
    status: 405, headers: { ...integrationHeaders(allowedOrigin(request)), Allow: 'POST, OPTIONS' },
  });
}

export function DELETE(request: Request) { return GET(request); }
export function OPTIONS(request: Request) {
  return integrationGuard(request) || new Response(null, { status: 204, headers: integrationHeaders(allowedOrigin(request)) });
}

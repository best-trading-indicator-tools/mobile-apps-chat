import { z } from 'zod';
import { executeIntegrationTool, integrationCapabilities } from '@/lib/integrations/tools';
import { listPersonas, SAUCE_MCP_URL } from '@/lib/integrations/catalog';
import { allowedOrigin, integrationGuard, integrationHeaders } from '@/lib/integrations/http';
import { smallJson } from '@/lib/small-json';
import { countServerUsage, countSponsorDelivery } from '@/lib/usage-server';

export const maxDuration = 20;
const callSchema = z.object({ tool: z.string().max(40), arguments: z.record(z.string(), z.unknown()).default({}) }).strict();

export async function GET(request: Request) {
  return integrationGuard(request) || Response.json({ mcp: SAUCE_MCP_URL, ...listPersonas(), capabilities: await integrationCapabilities() }, { headers: integrationHeaders(allowedOrigin(request)) });
}

export async function POST(request: Request) {
  const blocked = integrationGuard(request);
  if (blocked) return blocked;
  const headers = integrationHeaders(allowedOrigin(request));
  if (!request.headers.get('content-type')?.includes('application/json')) return Response.json({ error: 'Use application/json.' }, { status: 415, headers });
  try {
    const call = callSchema.parse(await smallJson(request, 16_384));
    const result = await executeIntegrationTool(call.tool, call.arguments, request.signal);
    const response = Response.json(result, { headers });
    countServerUsage(request, 'Integration Tool', { tool: call.tool, via: 'http' });
    countSponsorDelivery(request, call.tool, result, 'http');
    return response;
  } catch (error) {
    const message = error instanceof z.ZodError ? 'Invalid arguments. See /connect for the tool schemas.'
      : error instanceof Error && /^(Unknown |Request is too large|Invalid request)/.test(error.message) ? error.message : 'Unable to read this request.';
    return Response.json({ error: message }, { status: 400, headers });
  }
}

export function OPTIONS(request: Request) {
  return integrationGuard(request) || new Response(null, { status: 204, headers: integrationHeaders(allowedOrigin(request)) });
}

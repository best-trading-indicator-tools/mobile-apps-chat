import 'server-only';
import { after } from 'next/server';
import { track } from '@vercel/analytics/server';
import { sponsorDeliveryId } from './integrations/sponsor';

// Server-side aggregate counts (tool names, download format), never arguments or
// request bodies. Only Vercel deployments send them, after the response is finished.
export function countServerUsage(request: Request, name: string, props: Record<string, string>) {
  if (process.env.VERCEL !== '1') return;
  after(() => track(name, props, { request }).catch(() => {}));
}

// Delivery means the server produced a footer for the host. It cannot observe
// rendering or clicks in another app; never emit website Sponsor Shown events here.
export function countSponsorDelivery(request: Request, tool: string, result: object, via: 'mcp' | 'http', count = countServerUsage) {
  const campaign = sponsorDeliveryId(tool, result);
  if (campaign) count(request, 'Sponsor Delivered to Host', { campaign, via });
}

// Reads tool names from an MCP JSON-RPC request (single or batch) without consuming it.
export async function mcpToolNames(request: Request, known: Record<string, unknown>): Promise<string[]> {
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 16_384) return [];
  try {
    const body: unknown = await request.clone().json();
    return (Array.isArray(body) ? body : [body]).flatMap(call => {
      const name = (call as { method?: unknown; params?: { name?: unknown } })?.method === 'tools/call'
        ? (call as { params?: { name?: unknown } }).params?.name : undefined;
      return typeof name === 'string' && Object.hasOwn(known, name) ? [name] : [];
    });
  } catch { return []; }
}

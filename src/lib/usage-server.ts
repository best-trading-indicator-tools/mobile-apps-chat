import 'server-only';
import { after } from 'next/server';
import { track } from '@vercel/analytics/server';
import { sponsorDeliveryId } from './integrations/sponsor';
import { isOwnerRequest } from './owner-server';

// Server-side aggregate counts (tool names, download format), never arguments or
// request bodies. Only Vercel deployments send them, after the response is finished.
export function countServerUsage(request: Request, name: string, props: Record<string, string>) {
  if (process.env.VERCEL !== '1' || isOwnerRequest(request)) return;
  after(() => track(name, props, { request }).catch(() => {}));
}

// Delivery means the server produced a footer for the host. It cannot observe
// rendering or clicks in another app; never emit website Sponsor Shown events here.
export function countSponsorDelivery(request: Request, tool: string, result: object, via: 'mcp' | 'http', count = countServerUsage) {
  const campaign = sponsorDeliveryId(tool, result);
  if (campaign) count(request, 'Sponsor Delivered to Host', { campaign, via });
}

// The assistant that opened an MCP session, as one fixed label. The raw clientInfo
// name never leaves this function. Order matters: "claude-code" before "claude".
export const MCP_CLIENTS = ['claude-code', 'claude', 'codex', 'chatgpt', 'cursor', 'vscode', 'windsurf', 'gemini', 'zed', 'other'] as const;
export type McpClient = typeof MCP_CLIENTS[number];
export function mcpClientLabel(name: unknown): McpClient {
  const n = typeof name === 'string' ? name.toLowerCase() : '';
  if (/claude[\s_-]?code/.test(n)) return 'claude-code';
  if (n.includes('claude') || n.includes('anthropic')) return 'claude';
  if (n.includes('codex')) return 'codex';
  if (n.includes('openai') || n.includes('chatgpt')) return 'chatgpt';
  if (n.includes('cursor')) return 'cursor';
  if (n.includes('visual studio') || n.includes('vscode') || n.includes('copilot')) return 'vscode';
  if (n.includes('windsurf') || n.includes('codeium')) return 'windsurf';
  if (n.includes('gemini')) return 'gemini';
  if (n.includes('zed')) return 'zed';
  return 'other';
}

// Reads tool names and, on `initialize`, the client label from an MCP JSON-RPC
// request (single or batch) without consuming it.
export async function mcpRequestInfo(request: Request, known: Record<string, unknown>): Promise<{ tools: string[]; client?: McpClient }> {
  const size = Number(request.headers.get('content-length'));
  if (!size || size > 16_384) return { tools: [] };
  try {
    const body: unknown = await request.clone().json();
    const calls = (Array.isArray(body) ? body : [body]) as { method?: unknown; params?: { name?: unknown; clientInfo?: { name?: unknown } } }[];
    const tools = calls.flatMap(call => {
      const name = call?.method === 'tools/call' ? call.params?.name : undefined;
      return typeof name === 'string' && Object.hasOwn(known, name) ? [name] : [];
    });
    const init = calls.find(call => call?.method === 'initialize');
    return init ? { tools, client: mcpClientLabel(init.params?.clientInfo?.name) } : { tools };
  } catch { return { tools: [] }; }
}

export async function mcpToolNames(request: Request, known: Record<string, unknown>): Promise<string[]> {
  return (await mcpRequestInfo(request, known)).tools;
}

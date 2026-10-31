import 'server-only';
import { McpServer } from '@modelcontextprotocol/server';
import { listPersonas } from './catalog';
import { INTEGRATION_INSTRUCTIONS } from './context';
import { INTEGRATION_TOOLS } from './tools';

export function createSauceMcpServer(onResult?: (tool: string, result: object) => void) {
  const server = new McpServer({ name: 'sauce', title: 'Sauce founder mentors', version: '1.2.0', websiteUrl: 'https://gimmethesauce.com/connect' }, { instructions: INTEGRATION_INSTRUCTIONS });
  for (const [name, tool] of Object.entries(INTEGRATION_TOOLS)) {
    server.registerTool(name, { title: tool.title, description: tool.description, inputSchema: tool.schema,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: tool.external } },
    async (input, context) => {
      const result = await tool.run(input, context.mcpReq.signal);
      const text = JSON.stringify(result);
      try { if (!context.mcpReq.signal.aborted) onResult?.(name, result); } catch { /* Analytics must not break retrieval. */ }
      return { content: [{ type: 'text' as const, text }], ...(name === 'get_sponsored_footer' ? { structuredContent: result as Record<string, unknown> } : {}) };
    });
  }
  server.registerResource('personas', 'sauce://personas', { title: 'Sauce persona directory', mimeType: 'application/json' }, async uri => ({ contents: [{ uri: uri.href, text: JSON.stringify(listPersonas()) }] }));
  return server;
}

import 'server-only';
import { McpServer } from '@modelcontextprotocol/server';
import { listPersonas } from './catalog';
import { INTEGRATION_INSTRUCTIONS } from './context';
import type { SupabaseClient } from '@supabase/supabase-js';
import { DIRECTORY_TOOLS, INTEGRATION_TOOLS, WORKSPACE_TOOLS } from './tools';

export function createSauceMcpServer(onResult?: (tool: string, result: object) => void) {
  const server = new McpServer({ name: 'sauce', title: 'Sauce founder mentors', version: '1.2.0', websiteUrl: 'https://gimmethesauce.com/connect' }, { instructions: INTEGRATION_INSTRUCTIONS });
  registerTools(server, INTEGRATION_TOOLS, onResult);
  server.registerResource('personas', 'sauce://personas', { title: 'Sauce persona directory', mimeType: 'application/json' }, async uri => ({ contents: [{ uri: uri.href, text: JSON.stringify(listPersonas()) }] }));
  return server;
}

export function createDirectoryServer() {
  const server = new McpServer({ name: 'gimmethesauce', title: 'GimmeTheSauce', version: '1.0.0', websiteUrl: 'https://gimmethesauce.com/directory' });
  registerTools(server, DIRECTORY_TOOLS);
  return server;
}

export function registerTools(server: McpServer, registry: typeof INTEGRATION_TOOLS, onResult?: (tool: string, result: object) => void, client?: SupabaseClient) {
  for (const [name, tool] of Object.entries(registry)) {
    server.registerTool(name, { title: tool.title, description: tool.description, inputSchema: tool.schema,
      annotations: { title: tool.title, readOnlyHint: tool.readOnly, destructiveHint: false, idempotentHint: true, openWorldHint: tool.external } },
    async (input, context) => {
      const result = await tool.run(input, context.mcpReq.signal, client);
      const text = JSON.stringify(result);
      try { if (!context.mcpReq.signal.aborted) onResult?.(name, result); } catch { /* Analytics must not break retrieval. */ }
      return { content: [{ type: 'text' as const, text }], ...(name === 'get_sponsored_footer' ? { structuredContent: result as Record<string, unknown> } : {}) };
    });
  }
}

export function createWorkspaceMcpServer(client: SupabaseClient) {
  const server = new McpServer({name:'sauce-workspace',title:'Sauce workspace',version:'1.0.0',websiteUrl:'https://gimmethesauce.com/workspace'}, {instructions:'Use public research as usual. Only save a planned experiment, change its email check-ins or record its result when the user asks. Call list_workspace_products to resolve the destination. Never transfer an entire conversation or provider credentials. Return the saved test link.'});
  registerTools(server,{...INTEGRATION_TOOLS,...WORKSPACE_TOOLS},undefined,client);return server;
}

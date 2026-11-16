import { DIRECTORY_TOOLS, integrationToolCatalog } from '@/lib/integrations/tools';
import { SAUCE_MCP_URL, SAUCE_ORIGIN } from '@/lib/integrations/catalog';
import { MCP_CLIENTS } from '@/lib/seo/mcp-clients';

// A static description of the public MCP server for crawlers, registries and agents
// that look for /.well-known/mcp/server-card.json before connecting.
export function GET() {
  const tools = integrationToolCatalog();
  const card = {
    protocolVersion: '2025-06-18',
    serverInfo: { name: 'sauce', title: 'Sauce founder mentors', version: '1.2.0' },
    description: 'Founder and specialist AI mentors for app and SaaS builders, with sourced research, paywall and Meta ads benchmarks, Apple App Review guidance and prompt examples. Public tools are free, read-only and need no sign-in.',
    iconUrl: `${SAUCE_ORIGIN}/brand/gimmethesauce-icon.png`,
    documentationUrl: `${SAUCE_ORIGIN}/connect/tools`,
    websiteUrl: `${SAUCE_ORIGIN}/connect`,
    transport: { type: 'streamable-http', endpoint: SAUCE_MCP_URL },
    authentication: { required: false },
    capabilities: { tools: { listChanged: false } },
    tools: tools.filter(t => t.authentication === 'none').map(t => ({ name: t.name, title: t.title, description: t.description, annotations: { readOnlyHint: t.readOnly } })),
    related: {
      workspace: { endpoint: `${SAUCE_ORIGIN}/mcp/workspace`, authentication: 'oauth', tools: tools.filter(t => t.authentication !== 'none').map(t => t.name) },
      directory: { endpoint: `${SAUCE_MCP_URL}/directory`, tools: Object.keys(DIRECTORY_TOOLS) },
      skill: `${SAUCE_ORIGIN}/api/integrations/skill`,
      installGuides: MCP_CLIENTS.map(c => `${SAUCE_ORIGIN}/connect/${c.id}`),
    },
  };
  return Response.json(card, { headers: { 'Cache-Control': 'public, max-age=3600', 'Access-Control-Allow-Origin': '*' } });
}

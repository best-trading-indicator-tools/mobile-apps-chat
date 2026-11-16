import { agentInstructions, MARKDOWN_HEADERS } from '@/lib/seo/agent-index';

export function GET() {
  return new Response(agentInstructions(), { headers: MARKDOWN_HEADERS });
}

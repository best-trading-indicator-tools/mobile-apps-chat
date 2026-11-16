import { llmsTxt, MARKDOWN_HEADERS } from '@/lib/seo/agent-index';

export async function GET() {
  return new Response(await llmsTxt(), { headers: MARKDOWN_HEADERS });
}

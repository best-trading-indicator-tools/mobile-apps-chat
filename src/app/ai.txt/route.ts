import { llmsTxt, MARKDOWN_HEADERS } from '@/lib/seo/agent-index';

// Same index as /llms.txt for crawlers that look for ai.txt.
export async function GET() {
  return new Response(await llmsTxt(), { headers: MARKDOWN_HEADERS });
}

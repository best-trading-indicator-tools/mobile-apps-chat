import { llmsFullTxt, MARKDOWN_HEADERS } from '@/lib/seo/agent-index';

export async function GET() {
  return new Response(await llmsFullTxt(), { headers: MARKDOWN_HEADERS });
}

import { getFounder } from '@/lib/founders';
import { founderMarkdown, MARKDOWN_TWIN_HEADERS } from '@/lib/seo/agent-index';

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const founder = getFounder((await params).slug);
  if (!founder) return new Response('Not found. See https://gimmethesauce.com/llms.txt', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  return new Response(founderMarkdown(founder), { headers: { ...MARKDOWN_TWIN_HEADERS, Link: `<https://gimmethesauce.com/chat/${founder.slug}>; rel="canonical"` } });
}

import { getFounder, PERSONA_ROSTER } from '@/lib/founders';

// The dossier's source list, loaded when it opens instead of being inlined into the chat page.
export function generateStaticParams() {
  return PERSONA_ROSTER.map(f => ({ slug: f.slug }));
}

export async function GET(_request: Request, { params }: RouteContext<'/chat/[slug]/sources.json'>) {
  const founder = getFounder((await params).slug);
  if (!founder) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ library: founder.library ?? [] }, { headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } });
}

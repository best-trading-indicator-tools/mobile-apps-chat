import { smallJson } from '@/lib/small-json';
import { importStoreListing } from '@/lib/store-import';
export const maxDuration = 30;
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const body = await smallJson(request, 4000);
    const listing = await importStoreListing(body?.url, typeof body?.country === 'string' ? body.country : 'us', request.signal);
    return Response.json({ listing }, { headers });
  } catch (error) {
    return Response.json({ error: error instanceof Error && error.name !== 'SyntaxError' ? error.message : 'Paste a valid store link.' }, { status: 400, headers });
  }
}

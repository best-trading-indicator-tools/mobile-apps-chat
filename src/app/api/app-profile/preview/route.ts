import { smallJson } from '@/lib/small-json';
import { resolveStorePreview, streamStorePreview } from '@/lib/store-preview-fetch';
export const maxDuration = 120;
const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const failed = (error: unknown) => Response.json({ error: error instanceof Error ? error.message : 'Store preview unavailable. Upload the video file to review it.' }, { status: 400, headers });
export async function POST(request: Request) {
  try {
    const body = await smallJson(request, 3000);
    return Response.json(await resolveStorePreview(typeof body.url === 'string' ? body.url : '', AbortSignal.any([request.signal, AbortSignal.timeout(25_000)])), { headers });
  } catch (error) { return failed(error); }
}
export async function GET(request: Request) {
  try {
    const url = new URL(request.url).searchParams.get('url') || '';
    const stream = await streamStorePreview(url, AbortSignal.any([request.signal, AbortSignal.timeout(110_000)]));
    return new Response(stream, { headers: { ...headers, 'Content-Type': 'video/mp4' } });
  } catch (error) { return failed(error); }
}

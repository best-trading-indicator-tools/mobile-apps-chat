import { smallJson } from '@/lib/small-json';
import { boundedFetch } from '@/lib/store-import';
import { storeAssetUrl } from '@/lib/app-profile';
export const maxDuration = 20;
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  try {
    const body = await smallJson(request, 3000);
    const url = storeAssetUrl(body.url); if (!url) throw new Error('Use a screenshot from the imported store listing.');
    const { bytes, contentType } = await boundedFetch(url, AbortSignal.any([request.signal, AbortSignal.timeout(18_000)]), 'asset');
    const b = Buffer.from(bytes);
    const valid = contentType === 'image/png' ? b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
      : contentType === 'image/jpeg' ? b.subarray(0,3).equals(Buffer.from([255,216,255])) : contentType === 'image/webp' && b.toString('ascii',0,4) === 'RIFF' && b.toString('ascii',8,12) === 'WEBP';
    if (!valid) throw new Error('This store image format could not be read.');
    return new Response(b, { headers: { ...headers, 'Content-Type': contentType } });
  } catch { return Response.json({ error: 'This store screenshot could not be loaded. Refresh the listing or upload the image in chat.' }, { status: 400, headers }); }
}

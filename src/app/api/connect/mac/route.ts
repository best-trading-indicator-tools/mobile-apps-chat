import { get } from '@vercel/blob';

const prefix = 'sauce-connect/mac/';
const headers = { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' };

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const file = query.get('file'), version = query.get('version');
  try {
    // Only the release tool writes this manifest after Gatekeeper verification and notarization.
    const record = await get(prefix+'current.json', { access:'private', useCache:false });
    if (!record || record.statusCode !== 200) return unavailable(file);
    const manifest = await new Response(record.stream).json();
    if (typeof manifest.build !== 'string' || !/^[1-9]\d{0,9}$/.test(manifest.build)) return unavailable(file);
    if (!file) return Response.json({ available:true, version:manifest.version }, {headers});
    if (file === 'download') return Response.redirect(new URL('/api/connect/mac?file=build&version='+manifest.build,request.url),307);
    const name = file === 'updates' ? manifest.build+'/updates.xml' :
      file === 'build' && version && /^[1-9]\d{0,9}$/.test(version) ? version+'/SauceConnect-macOS.zip' : null;
    if (!name) return unavailable(file);
    const blob = await get(prefix+name, {access:'private',useCache:false,abortSignal:request.signal});
    if (!blob || blob.statusCode !== 200) return unavailable(file);
    return new Response(blob.stream,{headers:{...headers,'Content-Type':file === 'updates'?'application/rss+xml; charset=utf-8':'application/zip',
      'Content-Length':String(blob.blob.size),...(file === 'build'?{'Content-Disposition':'attachment; filename="SauceConnect-macOS.zip"'}:{})}});
  } catch { return unavailable(file); }
}
function unavailable(file: string | null) {
  return file ? new Response('No signed Mac release is available.',{status:404,headers}) : Response.json({available:false},{headers});
}

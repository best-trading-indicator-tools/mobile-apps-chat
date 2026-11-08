import { get, head } from '@vercel/blob';

const prefix = 'sauce-connect/mac/';
const headers = { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' };
const previewBuild = 2;
const previewName = 'SauceConnect-1.0.1-preview.zip';
// The publication job verifies the SHA-256 and stores these exact bytes without overwrites.
const previewPath = prefix + 'preview/67c7b38adac8d5bcc612bef316e9233f7ef7af60666dc0542486c9dfd84a49db.zip';

function matchesPreview(blob: { size: number | null }) {
  return blob.size === 38_568_617;
}

async function hasPreview(signal: AbortSignal) {
  try { return matchesPreview(await head(previewPath, { abortSignal: signal })); }
  catch { return false; }
}

async function pendingRelease(file: string | null, signal: AbortSignal) {
  if (!file) return Response.json({ available: false, preview: await hasPreview(signal) }, { headers });
  if (file !== 'preview') return unavailable(file);
  const blob = await get(previewPath, { access: 'private', useCache: false, abortSignal: signal });
  if (!blob || blob.statusCode !== 200) return unavailable(file);
  if (!matchesPreview(blob.blob)) {
    await blob.stream.cancel();
    return unavailable(file);
  }
  return new Response(blob.stream, { headers: {
    ...headers,
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachment; filename="${previewName}"`,
    'Content-Length': String(blob.blob.size),
  } });
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const file = query.get('file'), version = query.get('version');
  try {
    // Only the release tool writes this manifest after Gatekeeper verification and notarization.
    const record = await get(prefix+'current.json', { access:'private', useCache:false });
    if (!record) return await pendingRelease(file, request.signal);
    if (record.statusCode !== 200) return unavailable(file);
    const manifest = await new Response(record.stream).json();
    if (typeof manifest.build !== 'string' || !/^[1-9]\d{0,9}$/.test(manifest.build)) return unavailable(file);
    const newerPreview = Number(manifest.build) < previewBuild;
    if (!file) return Response.json({
      available: true, version: manifest.version, preview: newerPreview && await hasPreview(request.signal),
    }, { headers });
    if (file === 'preview' && newerPreview && await hasPreview(request.signal)) return await pendingRelease(file, request.signal);
    if (file === 'preview') return new Response(null, { status: 307, headers: {
      ...headers, Location: '/api/connect/mac?file=download',
    } });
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

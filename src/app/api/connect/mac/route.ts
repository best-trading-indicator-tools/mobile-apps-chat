import { get, head } from '@vercel/blob';

const prefix = 'sauce-connect/mac/';
const headers = { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff' };
// Unnotarized previews are off: Apple revoked the Developer ID over one. Ship notarized builds only.
const previewsEnabled = false;
type Preview = { path: string; size: number; name: string; build: number };
// The preview workflow verifies the Developer ID signature, stores the archive under its SHA-256
// without overwrites and then writes preview.json. The first 1.0.1 preview is the fallback.
const firstPreview: Preview = { build: 2, size: 38_568_617, name: 'SauceConnect-1.0.1-preview.zip',
  path: prefix + 'preview/67c7b38adac8d5bcc612bef316e9233f7ef7af60666dc0542486c9dfd84a49db.zip' };

async function currentPreview(signal: AbortSignal): Promise<Preview> {
  try {
    const record = await get(prefix + 'preview.json', { access: 'private', useCache: false, abortSignal: signal });
    if (!record || record.statusCode !== 200) return firstPreview;
    const entry = await new Response(record.stream).json();
    if (typeof entry.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(entry.sha256) || !Number.isSafeInteger(entry.size) || entry.size <= 0
      || typeof entry.version !== 'string' || !/^\d{1,4}\.\d{1,4}\.\d{1,4}$/.test(entry.version)
      || !Number.isSafeInteger(entry.build) || entry.build < 1) return firstPreview;
    return { build: entry.build, size: entry.size, name: `SauceConnect-${entry.version}-preview.zip`, path: prefix + 'preview/' + entry.sha256 + '.zip' };
  } catch { return firstPreview; }
}

async function hasPreview(preview: Preview, signal: AbortSignal) {
  if (!previewsEnabled) return false;
  try { return (await head(preview.path, { abortSignal: signal })).size === preview.size; }
  catch { return false; }
}

async function pendingRelease(file: string | null, preview: Preview, signal: AbortSignal) {
  if (!file) return Response.json({ available: false, preview: await hasPreview(preview, signal) }, { headers });
  if (file !== 'preview' || !previewsEnabled) return unavailable(file);
  const blob = await get(preview.path, { access: 'private', useCache: false, abortSignal: signal });
  if (!blob || blob.statusCode !== 200) return unavailable(file);
  if (blob.blob.size !== preview.size) {
    await blob.stream.cancel();
    return unavailable(file);
  }
  return new Response(blob.stream, { headers: {
    ...headers,
    'Content-Type': 'application/zip',
    'Content-Disposition': `attachment; filename="${preview.name}"`,
    'Content-Length': String(blob.blob.size),
  } });
}

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const file = query.get('file'), version = query.get('version');
  try {
    // Only the release tool writes this manifest after Gatekeeper verification and notarization.
    const preview = await currentPreview(request.signal);
    const record = await get(prefix+'current.json', { access:'private', useCache:false });
    if (!record) return await pendingRelease(file, preview, request.signal);
    if (record.statusCode !== 200) return unavailable(file);
    const manifest = await new Response(record.stream).json();
    if (typeof manifest.build !== 'string' || !/^[1-9]\d{0,9}$/.test(manifest.build)) return unavailable(file);
    const newerPreview = Number(manifest.build) < preview.build;
    if (!file) return Response.json({
      available: true, version: manifest.version, preview: newerPreview && await hasPreview(preview, request.signal),
    }, { headers });
    if (file === 'preview' && newerPreview && await hasPreview(preview, request.signal)) return await pendingRelease(file, preview, request.signal);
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

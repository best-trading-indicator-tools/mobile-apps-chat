import { decodeCertificate } from '@/lib/course-certificate';
import { certificateImage } from '@/lib/course-certificate-image';

/** The certificate as a 2400 × 1260 PNG. `?download=1` saves it as a file. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const cert = decodeCertificate((await params).id);
  if (!cert) return new Response('Certificate not found', { status: 404 });
  const download = new URL(request.url).searchParams.has('download');
  const file = `GimmeTheSauce certificate - ${cert.name.replace(/[^\p{L}\p{N} .'-]/gu, '').trim() || 'course'}.png`;
  return certificateImage(cert, { scale: 2, headers: {
    'Cache-Control': 'public, max-age=31536000, immutable',
    ...(download ? { 'Content-Disposition': `attachment; filename="certificate.png"; filename*=UTF-8''${encodeURIComponent(file)}` } : {}),
  } });
}

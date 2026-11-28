import { decodeCertificate } from '@/lib/course-certificate';
import { certificateImage } from '@/lib/course-certificate-image';

export const alt = 'A GimmeTheSauce course certificate of completion';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function CertificateOgImage({ params }: { params: Promise<{ id: string }> }) {
  const cert = decodeCertificate((await params).id);
  if (!cert) return new Response('Certificate not found', { status: 404 });
  return certificateImage(cert);
}

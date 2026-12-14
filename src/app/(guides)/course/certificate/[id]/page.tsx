import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { COURSE_STEPS } from '@/lib/course';
import { CERT_COURSE, certDate, certRef, decodeCertificate } from '@/lib/course-certificate';
import { Breadcrumb } from '@/components/seo/PageParts';
import { CertificateCard } from '@/components/course/Certificate';
import '@/components/course/course.css';

export async function generateMetadata({ params }: PageProps<'/course/certificate/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const cert = decodeCertificate(id);
  if (!cert) return { robots: { index: false } };
  const title = `${cert.name} completed ${CERT_COURSE}`;
  const description = `${cert.name} finished the ${COURSE_STEPS.length}-step app growth course on GimmeTheSauce on ${certDate(cert.date)}: ${cert.chapters} chapters, each passed with a quiz. Take the free course.`;
  // Certificates are learner-made pages: shareable, never indexed.
  return { title, description, robots: { index: false, follow: true }, alternates: { canonical: `/course/certificate/${id}` },
    openGraph: { title, description, url: `/course/certificate/${id}`, type: 'article' } };
}

export const instant = false;

export default async function CertificateViewPage({ params }: PageProps<'/course/certificate/[id]'>) {
  await connection();
  const { id } = await params;
  const cert = decodeCertificate(id);
  if (!cert) notFound();
  return <main className="course-page mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Course', href: '/course' }, { name: 'Certificate' }]} />
    <header className="cert-page-hero">
      <p className="course-eyebrow">Certificate of completion</p>
      <h1>{cert.name} finished the course.</h1>
      <p className="course-lede">{COURSE_STEPS.length} steps from an app idea to revenue, {cert.chapters} chapters, and a quiz passed at the end of every one.</p>
    </header>
    <div className="cert-stage"><CertificateCard cert={cert} refCode={certRef(id)} /></div>
    <div className="cert-actions" style={{ marginTop: 24 }}>
      <Link href="/course" className="course-primary">Take the free course <span aria-hidden="true">→</span></Link>
      <a href={`/course/certificate/${id}/image?download=1`} className="course-secondary">Download the image</a>
    </div>
    <p className="cert-note">GimmeTheSauce issues this certificate when every chapter quiz of the course has been passed. Progress is kept in the learner’s browser, so it shows completion of the course, not an exam taken under supervision.</p>
  </main>;
}

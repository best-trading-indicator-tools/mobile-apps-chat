import type { Metadata } from 'next';
import { COURSE_STEPS } from '@/lib/course';
import { courseMap } from '@/lib/course-server';
import { Breadcrumb } from '@/components/seo/PageParts';
import { CertificateClaim } from '@/components/course/CertificateClaim';
import '@/components/course/course.css';

const title = 'Your course certificate · From idea to revenue';
const description = `Finish the ${COURSE_STEPS.length} steps of the free app growth course and get a certificate to share on LinkedIn and X.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/course/certificate' }, openGraph: { title, description, url: '/course/certificate' } };

export default function CertificatePage() {
  const map = courseMap();
  return <main className="course-page mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Course', href: '/course' }, { name: 'Certificate' }]} />
    <header className="cert-page-hero">
      <p className="course-eyebrow">The finish line</p>
      <h1>Your certificate, <span className="font-serif font-normal italic sauce-text">earned quiz by quiz.</span></h1>
      <p className="course-lede">Pass the quiz of every chapter in the {COURSE_STEPS.length} steps and it unlocks here. Put your name on it, then post it on LinkedIn or X, add it to your profile, or download it.</p>
    </header>
    <CertificateClaim map={map} />
  </main>;
}

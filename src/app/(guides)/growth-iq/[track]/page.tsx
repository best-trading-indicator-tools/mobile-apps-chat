import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { publicQuestions } from '@/lib/growth-iq/questions';
import { TRACKS, TRACK_IDS, isTrack } from '@/lib/growth-iq/tracks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb } from '@/components/seo/PageParts';
import { GrowthIqQuiz } from '@/components/growth-iq/GrowthIqQuiz';

export function generateStaticParams() {
  return TRACK_IDS.map(track => ({ track }));
}

export async function generateMetadata({ params }: PageProps<'/growth-iq/[track]'>): Promise<Metadata> {
  const track = (await params).track;
  if (!isTrack(track)) return {};
  const t = TRACKS[track];
  const title = `Growth IQ: ${t.name} Quiz (${t.level})`;
  const description = `Ten questions on ${t.blurb.toLowerCase().replace(/\.$/, '')}, each answered from a published app benchmark. Free; 70% to pass.`;
  return { title, description, alternates: { canonical: '/growth-iq/' + track }, openGraph: { title, description, url: '/growth-iq/' + track } };
}

export default async function TrackPage({ params }: PageProps<'/growth-iq/[track]'>) {
  const track = (await params).track;
  if (!isTrack(track)) notFound();
  const t = TRACKS[track];
  const questions = publicQuestions(track);
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Growth IQ', path: '/growth-iq' }, { name: t.name, path: '/growth-iq/' + track }]),
      { '@type': 'Quiz', '@id': `${ORIGIN}/growth-iq/${track}`, name: `Growth IQ: ${t.name}`, educationalLevel: t.level, isAccessibleForFree: true,
        hasPart: questions.map(q => ({ '@type': 'Question', name: q.prompt, eduQuestionType: 'Multiple choice' })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Growth IQ', href: '/growth-iq' }, { name: t.name }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Growth IQ · {t.level}</p>
      <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{t.name}</h1>
      <p className="mt-3 text-muted">{t.blurb} 10 questions, 70% to pass. <Link href="/growth-iq#board" className="text-sauce underline underline-offset-4">Leaderboard ↗</Link></p>
    </header>
    <Suspense><GrowthIqQuiz track={track} name={t.name} questions={questions} /></Suspense>
  </main>;
}

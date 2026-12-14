import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { COURSE_STEPS, courseStep } from '@/lib/course';
import { courseMap } from '@/lib/course-server';
import { CHAPTERS, chapterOf, stepChapters } from '@/lib/course-chapters';
import { quizPassMark } from '@/lib/course-lessons';
import { lessonNotes } from '@/lib/course-lessons-server';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb } from '@/components/seo/PageParts';
import { Gate, OpenNotesOnHash, Quiz, StepRail } from '@/components/course/CourseClient';
import { LessonNotes, LessonView } from '@/components/course/LessonView';
import '@/components/course/course.css';

export function generateStaticParams() {
  return Object.entries(CHAPTERS).flatMap(([step, chapters]) => chapters.map(c => ({ step, chapter: c.id })));
}

export async function generateMetadata({ params }: PageProps<'/course/[step]/[chapter]'>): Promise<Metadata> {
  const { step: stepId, chapter: chapterId } = await params;
  const step = courseStep(stepId), chapter = chapterOf(stepId, chapterId);
  if (!step || !chapter) return {};
  const title = `${chapter.title} · Step ${COURSE_STEPS.indexOf(step) + 1}: ${step.short} · Free App Growth Course`;
  return { title, description: chapter.summary, alternates: { canonical: `/course/${step.id}/${chapter.id}` }, openGraph: { title, description: chapter.summary, url: `/course/${step.id}/${chapter.id}`, type: 'article' } };
}

export const instant = false;

/** Options in a stable order that does not follow how they were written, so the right answer's position says nothing. */
function shuffled(q: { q: string; options: string[]; answer: number }) {
  let h = 2166136261;
  for (const ch of q.q) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { h = Math.imul(h ^ i, 16777619) >>> 0; const j = h % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  return { options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) };
}

export default async function ChapterPage({ params }: PageProps<'/course/[step]/[chapter]'>) {
  await connection();
  const { step: stepId, chapter: chapterId } = await params;
  const step = courseStep(stepId), chapter = chapterOf(stepId, chapterId);
  if (!step || !chapter) notFound();
  const n = COURSE_STEPS.indexOf(step) + 1;
  const chapters = stepChapters(step.id);
  const k = chapters.indexOf(chapter);
  const map = courseMap();
  const notes = lessonNotes(chapter);
  const number = (t: string) => t.replace(/\[([a-z0-9-]+)\]/g, (_, key: string) => `[${notes.find(x => x.key === key)?.n ?? ''}]`);
  const nextChapter = chapters[k + 1];
  const nextStep = COURSE_STEPS[n];
  const next = nextChapter ? { href: `/course/${step.id}/${nextChapter.id}`, label: `Next chapter: ${nextChapter.title}` }
    : nextStep ? { href: `/course/${nextStep.id}`, label: `Step finished · go to step ${n + 1}` } : { href: '/course/certificate', label: 'Course finished · get your certificate' };
  return <main className="course-page mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Course', path: '/course' }, { name: `Step ${n}: ${step.short}`, path: '/course/' + step.id }, { name: chapter.title, path: `/course/${step.id}/${chapter.id}` }]),
      { '@type': 'LearningResource', '@id': `${ORIGIN}/course/${step.id}/${chapter.id}`, name: chapter.title, description: chapter.summary, url: `${ORIGIN}/course/${step.id}/${chapter.id}`,
        isPartOf: { '@id': `${ORIGIN}/course/${step.id}` }, position: k + 1, timeRequired: `PT${chapter.minutes}M`, isAccessibleForFree: true, learningResourceType: 'Lesson', inLanguage: 'en',
        hasPart: chapter.sections.map(s => ({ '@type': 'WebPageElement', name: s.h })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Course', href: '/course' }, { name: `Step ${n}: ${step.short}`, href: `/course/${step.id}` }, { name: `Chapter ${k + 1}` }]} />
    <StepRail map={map} current={step.id} />

    <header className="course-chapter-hero">
      <p className="course-eyebrow">Step {n} · {step.short} · Chapter {k + 1} of {chapters.length}</p>
      <h1>{chapter.title}</h1>
      <p className="course-lede">{chapter.summary}</p>
      <nav className="course-toc" aria-label="In this chapter">
        <span>{chapter.minutes} min · {chapter.sections.length} parts · quiz at the end</span>
        <ol>{chapter.sections.map((s, i) => <li key={s.h}><a href={`#part-${i + 1}`}>{s.h}</a></li>)}</ol>
      </nav>
    </header>

    <Gate map={map} step={step.id} chapter={chapter.id}>
      <LessonView lesson={chapter} notes={notes} />

      <section className="course-section course-quiz-section" aria-labelledby="quiz">
        <Quiz map={map} step={step.id} chapter={chapter.id} passMark={quizPassMark(chapter.quiz.length)} next={next}
          questions={chapter.quiz.map(q => ({ q: q.q, ...shuffled(q), why: number(q.why) }))} />
      </section>

      <LessonNotes notes={notes} />
      <OpenNotesOnHash />
    </Gate>

    <nav className="course-pager" aria-label="Chapters">
      {k > 0 ? <Link href={`/course/${step.id}/${chapters[k - 1].id}`}><small>← Chapter {k}</small>{chapters[k - 1].title}</Link> : <Link href={`/course/${step.id}`}><small>← Step {n}</small>{step.title}</Link>}
      <Link href={`/course/${step.id}`} className="is-next"><small>All chapters of step {n}</small>{chapters.length} chapters · {step.short}</Link>
    </nav>
  </main>;
}

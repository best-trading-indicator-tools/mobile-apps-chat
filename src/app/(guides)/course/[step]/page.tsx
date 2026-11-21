import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { COURSE_STEPS, courseStep } from '@/lib/course';
import { stepActions, stepLesson, stepTools } from '@/lib/course-server';
import { stepLessonText } from '@/lib/course-lessons-server';
import { TRACKS } from '@/lib/growth-iq/tracks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, MentorAction } from '@/components/seo/PageParts';
import { ToolArtCards } from '@/components/seo/PageVisuals';
import { OpenNotesOnHash, StepActions, StepRail, type StepRef } from '@/components/course/CourseClient';
import { LessonNotes, LessonView } from '@/components/course/LessonView';
import { StepVisual } from '@/components/course/CourseVisuals';
import '@/components/course/course.css';

export function generateStaticParams() {
  return COURSE_STEPS.map(s => ({ step: s.id }));
}

export async function generateMetadata({ params }: PageProps<'/course/[step]'>): Promise<Metadata> {
  const step = courseStep((await params).step);
  if (!step) return {};
  const n = COURSE_STEPS.indexOf(step) + 1;
  const title = `Step ${n}: ${step.title} · Free App Growth Course`;
  return { title, description: step.goal + ' ' + step.why, alternates: { canonical: '/course/' + step.id }, openGraph: { title, description: step.goal, url: '/course/' + step.id, type: 'article' } };
}

export const instant = false;

export default async function CourseStepPage({ params }: PageProps<'/course/[step]'>) {
  await connection();
  const step = courseStep((await params).step);
  if (!step) notFound();
  const i = COURSE_STEPS.indexOf(step), n = i + 1;
  const refs: StepRef[] = COURSE_STEPS.map((s, k) => ({ id: s.id, n: k + 1, short: s.short, title: s.title, roasts: s.roasts, goal: s.goal }));
  const actions = stepActions(step);
  const first = actions.find(a => a !== null);
  const tools = stepTools(step);
  // Tools already behind a move are not offered again as cards.
  const moreTools = tools.slice(1).filter(t => !actions.some(a => a?.href === `/tools/${t.slug}`));
  const { mentors } = stepLesson(step);
  const text = stepLessonText(step.id);
  const prev = refs[i - 1] ?? null, next = refs[i + 1] ?? null;
  const people = mentors.filter(m => m.kind !== 'expert');
  return <main className="course-page mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Course', path: '/course' }, { name: `Step ${n}: ${step.short}`, path: '/course/' + step.id }]),
      { '@type': 'LearningResource', '@id': `${ORIGIN}/course/${step.id}`, name: `Step ${n}: ${step.title}`, description: step.goal, url: `${ORIGIN}/course/${step.id}`,
        isPartOf: { '@id': ORIGIN + '/course' }, position: n, isAccessibleForFree: true, learningResourceType: 'Lesson', inLanguage: 'en' }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Course', href: '/course' }, { name: `Step ${n} of ${refs.length}` }]} />
    <StepRail steps={refs} current={step.id} />

    <div className="course-hero course-step-hero">
      <header>
        <p className="course-eyebrow">Step {n} of {refs.length} · {step.short}</p>
        <h1>{step.title}</h1>
        <p className="course-lede">{step.goal}</p>
        <div className="course-hero-actions">
          {first && <Link href={first.href} className="course-primary">{first.label} <span aria-hidden="true">→</span></Link>}
          <a href="#lesson" className={first ? 'course-secondary' : 'course-primary'}>Read the lesson <span aria-hidden="true">↓</span></a>
        </div>
      </header>
      <StepVisual id={step.id} tool={tools[0]} />
    </div>

    {text && <LessonView lesson={text.lesson} notes={text.notes} skip={tools[0] ? undefined : step.id === 'idea' ? 'ideas-receipts' : step.id === 'first-session' ? 'first-session-flow' : undefined} />}

    <section className="course-section" aria-labelledby="do">
      <h2 id="do">Do this on your app</h2>
      <StepActions step={refs[i]} moves={step.moves} actions={actions} done={step.done} next={next} total={refs.length} />
    </section>

    {(moreTools.length > 0 || step.links.length > 0) && <section className="course-section" aria-labelledby="tools">
      <h2 id="tools">{moreTools.length ? 'More tools and pages for this step' : 'Go deeper'}</h2>
      {moreTools.length > 0 && <ToolArtCards tools={moreTools} />}
      <ul className="course-links">{step.links.map(l => <li key={l.href}><Link href={l.href}><strong>{l.label}</strong><span>{l.note}</span></Link></li>)}</ul>
    </section>}

    {step.quiz && <section className="course-quiz" aria-labelledby="quiz">
      <div>
        <p className="course-eyebrow">Check yourself</p>
        <h2 id="quiz">Growth IQ: {TRACKS[step.quiz].name}</h2>
        <p>Ten questions, each answered from a published benchmark. {Math.round(TRACKS[step.quiz].pass * 100)}% to pass.</p>
      </div>
      <Link href={`/growth-iq/${step.quiz}`} className="course-primary">Take the quiz <span aria-hidden="true">→</span></Link>
    </section>}

    <MentorAction mentors={people.length ? people : mentors} heading={`Ask the mentors about ${step.short.toLowerCase()}`}
      body="Fill in the draft with your numbers. The mentors answer from their documented playbooks and say where their experience doesn’t fit yours."
      label={`Ask ${(people[0] ?? mentors[0])?.name ?? 'a mentor'} about step ${n}`} title={`Course step ${n}: ${step.short}`} prompt={step.prompt} />

    {text && <LessonNotes notes={text.notes} />}
    <OpenNotesOnHash />

    <nav className="course-pager" aria-label="Previous and next step">
      {prev ? <Link href={`/course/${prev.id}`}><small>← Step {prev.n}</small>{prev.title}</Link> : <Link href="/course"><small>← Course</small>All eight steps</Link>}
      {next ? <Link href={`/course/${next.id}`} className="is-next"><small>Step {next.n} →</small>{next.title}</Link> : <Link href="/workspace" className="is-next"><small>Finished →</small>Track your tests in the workspace</Link>}
    </nav>
  </main>;
}

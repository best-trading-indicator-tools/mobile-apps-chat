import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { COURSE_STEPS, courseStep } from '@/lib/course';
import { courseMap, stepActions, stepLesson, stepTools } from '@/lib/course-server';
import { stepChapters } from '@/lib/course-chapters';
import { QUIZ_PASS } from '@/lib/course-lessons';
import { TRACKS } from '@/lib/growth-iq/tracks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, MentorAction } from '@/components/seo/PageParts';
import { ToolArtCards } from '@/components/seo/PageVisuals';
import { ChapterList, Gate, StepActions, StepRail, StepStart, type StepRef } from '@/components/course/CourseClient';
import { StepVisual } from '@/components/course/CourseVisuals';
import '@/components/course/course.css';

export function generateStaticParams() {
  return COURSE_STEPS.map(s => ({ step: s.id }));
}

export async function generateMetadata({ params }: PageProps<'/course/[step]'>): Promise<Metadata> {
  const step = courseStep((await params).step);
  if (!step) return {};
  const n = COURSE_STEPS.indexOf(step) + 1;
  const chapters = stepChapters(step.id);
  const title = `Step ${n}: ${step.title} · Free App Growth Course`;
  const description = `${step.goal} ${chapters.length} chapters: ${chapters.map(c => c.title).join(', ')}.`;
  return { title, description, alternates: { canonical: '/course/' + step.id }, openGraph: { title, description: step.goal, url: '/course/' + step.id, type: 'article' } };
}

export const instant = false;

export default async function CourseStepPage({ params }: PageProps<'/course/[step]'>) {
  await connection();
  const step = courseStep((await params).step);
  if (!step) notFound();
  const i = COURSE_STEPS.indexOf(step), n = i + 1;
  const map = courseMap();
  const ref: StepRef = { id: step.id, n, short: step.short, title: step.title, roasts: step.roasts, goal: step.goal };
  const tools = stepTools(step);
  const actions = stepActions(step);
  const moreTools = tools.filter(t => !actions.some(a => a?.href === `/tools/${t.slug}`));
  const chapters = stepChapters(step.id);
  const { mentors } = stepLesson(step);
  const people = mentors.filter(m => m.kind !== 'expert');
  const minutes = chapters.reduce((m, c) => m + c.minutes, 0);
  const prev = COURSE_STEPS[i - 1], next = COURSE_STEPS[i + 1];
  return <main className="course-page mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Course', path: '/course' }, { name: `Step ${n}: ${step.short}`, path: '/course/' + step.id }]),
      { '@type': 'Course', '@id': `${ORIGIN}/course/${step.id}`, name: `Step ${n}: ${step.title}`, description: step.goal, url: `${ORIGIN}/course/${step.id}`, isPartOf: { '@id': ORIGIN + '/course' },
        provider: { '@id': ORIGIN + '/#organization' }, isAccessibleForFree: true, inLanguage: 'en',
        hasPart: chapters.map((c, k) => ({ '@type': 'LearningResource', position: k + 1, name: c.title, description: c.summary, url: `${ORIGIN}/course/${step.id}/${c.id}`, learningResourceType: 'Lesson' })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Course', href: '/course' }, { name: `Step ${n} of ${COURSE_STEPS.length}` }]} />
    <StepRail map={map} current={step.id} />

    <div className="course-hero course-step-hero">
      <header>
        <p className="course-eyebrow">Step {n} of {COURSE_STEPS.length} · {step.short}</p>
        <h1>{step.title}</h1>
        <p className="course-lede">{step.goal}</p>
        <p className="course-step-meta">{chapters.length} {chapters.length === 1 ? 'chapter' : 'chapters'} · about {minutes} min of reading · a quiz after each chapter</p>
        <div className="course-hero-actions"><StepStart map={map} step={step.id} /></div>
      </header>
      <StepVisual id={step.id} tool={tools[0]} />
    </div>

    <Gate map={map} step={step.id}>
      <section className="course-section" aria-labelledby="chapters">
        <h2 id="chapters">Chapters</h2>
        <p className="course-note">Read each chapter, then pass its quiz ({Math.round(QUIZ_PASS * 100)}% right answers) to open the next one. The step is finished when every chapter is passed.</p>
        <ChapterList map={map} step={step.id} chapters={chapters.map(c => ({ id: c.id, title: c.title, summary: c.summary, minutes: c.minutes, sections: c.sections.map(s => s.h), questions: c.quiz.length }))} />
      </section>

      <section className="course-section" aria-labelledby="do">
        <h2 id="do">Do this on your app</h2>
        <p className="course-note">Apply the step as you read. These tools run on your own app for free.</p>
        <StepActions step={ref} moves={step.moves} actions={actions} />
      </section>

      {(moreTools.length > 0 || step.links.length > 0) && <section className="course-section" aria-labelledby="tools">
        <h2 id="tools">{moreTools.length ? 'More tools and pages for this step' : 'Go deeper'}</h2>
        {moreTools.length > 0 && <ToolArtCards tools={moreTools} />}
        <ul className="course-links">{step.links.map(l => <li key={l.href}><Link href={l.href}><strong>{l.label}</strong><span>{l.note}</span></Link></li>)}</ul>
      </section>}

      {step.quiz && <section className="course-quiz" aria-labelledby="growth-iq">
        <div>
          <p className="course-eyebrow">Benchmark challenge</p>
          <h2 id="growth-iq">Growth IQ: {TRACKS[step.quiz].name}</h2>
          <p>Ten more questions from published benchmarks, with a public leaderboard.</p>
        </div>
        <Link href={`/growth-iq/${step.quiz}`} className="course-secondary">Take the challenge <span aria-hidden="true">→</span></Link>
      </section>}

      <MentorAction mentors={people.length ? people : mentors} heading={`Ask the mentors about ${step.short.toLowerCase()}`}
        body="Fill in the draft with your numbers. The mentors answer from their documented playbooks and say where their experience doesn’t fit yours."
        label={`Ask ${(people[0] ?? mentors[0])?.name ?? 'a mentor'} about step ${n}`} title={`Course step ${n}: ${step.short}`} prompt={step.prompt} />
    </Gate>

    <nav className="course-pager" aria-label="Previous and next step">
      {prev ? <Link href={`/course/${prev.id}`}><small>← Step {n - 1}</small>{prev.title}</Link> : <Link href="/course"><small>← Course</small>All {COURSE_STEPS.length} steps</Link>}
      {next ? <Link href={`/course/${next.id}`} className="is-next"><small>Step {n + 1} →</small>{next.title}</Link> : <Link href="/course/certificate" className="is-next"><small>Finished →</small>Get your certificate</Link>}
    </nav>
  </main>;
}

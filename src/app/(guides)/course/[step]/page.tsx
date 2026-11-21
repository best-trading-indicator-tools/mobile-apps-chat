import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { COURSE_STEPS, courseStep } from '@/lib/course';
import { stepHouseRules, stepLesson, stepTools } from '@/lib/course-server';
import { TRACKS } from '@/lib/growth-iq/tracks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, DecisionCards, MentorAction } from '@/components/seo/PageParts';
import { ToolArtCards } from '@/components/seo/PageVisuals';
import { StepActions, StepRail, type StepRef } from '@/components/course/CourseClient';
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
  const refs: StepRef[] = COURSE_STEPS.map((s, k) => ({ id: s.id, n: k + 1, short: s.short, title: s.title, roasts: s.roasts }));
  const tools = stepTools(step);
  const { decisions, mentors } = stepLesson(step);
  const rules = stepHouseRules(step);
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
        <p className="course-why-line">{step.why}</p>
      </header>
      <StepVisual id={step.id} tool={tools[0]} />
    </div>

    <section className="course-section" aria-labelledby="do">
      <h2 id="do">Do this on your app</h2>
      <StepActions step={refs[i]} moves={step.moves} done={step.done} next={next} />
    </section>

    {(decisions.length > 0 || rules.length > 0) && <section className="course-section" aria-labelledby="lesson">
      <h2 id="lesson">What the founders say</h2>
      <p className="course-note">Editorial summaries of public material, grouped by the question a maker asks. Each links to its source and states its limits; none proves a result for your app.</p>
      {rules.length > 0 && <div className="course-house">
        <p className="course-house-title">What David Attias repeats when he roasts apps live</p>
        <ul>{rules.map(r => <li key={r.id}>
          <p>{r.rule}</p>
          <p className="course-house-meta">In {r.sessions} of {r.of} recorded sessions{r.latest && <> · latest: <a href={r.latest.url} target="_blank" rel="noopener">{r.latest.title} ↗</a></>}</p>
        </li>)}</ul>
        <p className="course-house-limit">One practitioner’s repeated judgment for new, small apps, counted from automatic transcripts. Not a measured lift.</p>
      </div>}
      <DecisionCards decisions={decisions} />
    </section>}

    {(tools.length > 1 || step.links.length > 0) && <section className="course-section" aria-labelledby="tools">
      <h2 id="tools">Tools and pages for this step</h2>
      {tools.length > 1 && <ToolArtCards tools={tools.slice(1)} />}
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

    <nav className="course-pager" aria-label="Previous and next step">
      {prev ? <Link href={`/course/${prev.id}`}><small>← Step {prev.n}</small>{prev.title}</Link> : <Link href="/course"><small>← Course</small>All eight steps</Link>}
      {next ? <Link href={`/course/${next.id}`} className="is-next"><small>Step {next.n} →</small>{next.title}</Link> : <Link href="/workspace" className="is-next"><small>Finished →</small>Track your tests in the workspace</Link>}
    </nav>
  </main>;
}

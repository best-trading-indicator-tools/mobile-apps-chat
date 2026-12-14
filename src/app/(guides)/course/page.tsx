import type { Metadata } from 'next';
import Link from '@/components/Link';
import { connection } from 'next/server';
import { COURSE_STEPS } from '@/lib/course';
import { stepChapters } from '@/lib/course-chapters';
import { courseMap, stepLesson, stepTools } from '@/lib/course-server';
import { TRACKS } from '@/lib/growth-iq/tracks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb } from '@/components/seo/PageParts';
import { Avatar } from '@/components/Avatar';
import { CourseResume, StepBadge, type StepRef } from '@/components/course/CourseClient';
import { StepVisual } from '@/components/course/CourseVisuals';
import { CertificateCard } from '@/components/course/Certificate';
import '@/components/course/course.css';

const title = 'Free App Growth Course: From Idea to Revenue, Step by Step';
const description = 'Eight steps in the order app founders face them: idea, price, App Store page, organic growth to 100 downloads a day, first session, paywall, retention and paid ads. Each step has a sourced lesson, a free tool to run on your own app and a checkpoint.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/course' }, openGraph: { title, description, url: '/course' } };
export const instant = false;

export default async function CoursePage() {
  await connection();
  const steps = COURSE_STEPS.map((s, i) => ({ s, n: i + 1, tools: stepTools(s), lesson: stepLesson(s) }));
  const map = courseMap();
  const refs: StepRef[] = steps.map(({ s, n }) => ({ id: s.id, n, short: s.short, title: s.title, roasts: s.roasts }));
  const voices = [...new Map(steps.flatMap(x => x.lesson.decisions.map(d => [d.founder.slug, d.founder] as const))).values()];
  return <main className="course-page mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Course', path: '/course' }]),
      { '@type': 'Course', '@id': ORIGIN + '/course', name: 'From idea to revenue', description, url: ORIGIN + '/course', isAccessibleForFree: true, inLanguage: 'en',
        provider: { '@id': ORIGIN + '/#organization' }, numberOfCredits: 0,
        hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online', courseWorkload: 'PT8H' },
        syllabusSections: steps.map(({ s, n }) => ({ '@type': 'Syllabus', name: `Step ${n}: ${s.title}`, description: s.goal, url: `${ORIGIN}/course/${s.id}` })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Course' }]} />

    <div className="course-hero">
      <header>
        <p className="course-eyebrow">The Sauce course · free</p>
        <h1>From idea to revenue,<br /><span className="font-serif font-normal italic sauce-text">one step at a time.</span></h1>
        <p className="course-lede">Eight steps, in the order founders face them. Each step is a set of illustrated chapters drawn from what the founders behind Sauce have shared, a free tool to run on your own app, and a quiz after every chapter before you move on.</p>
        <CourseResume map={map} />
      </header>
      <figure className="course-voices" aria-label="Founders whose sourced advice teaches the course">
        <p>Taught from the sourced decisions of</p>
        <ul>{voices.slice(0, 18).map(f => <li key={f.slug} title={f.name}><Link href={`/chat/${f.slug}`}><Avatar src={f.avatar} name={f.name} size={44} accent={f.accent} eager /></Link></li>)}</ul>
      </figure>
    </div>

    <ol className="course-path">{steps.map(({ s, n, tools }) => <li key={s.id} className="course-path-row" style={{ animationDelay: `${n * 70}ms` }}>
      <span className="course-path-n" aria-hidden="true">{n}</span>
      <div className="course-path-body">
        <p className="course-path-kicker">Step {n} · {s.short} <StepBadge map={map} step={refs[n - 1]} /></p>
        <h2><Link href={`/course/${s.id}`}>{s.title}</Link></h2>
        <p className="course-path-goal">{s.goal}</p>
        <p className="course-path-why">{s.why}</p>
        <ol className="course-path-chapters" aria-label={`Chapters of step ${n}`}>{stepChapters(s.id).map(c => <li key={c.id}><Link href={`/course/${s.id}/${c.id}`}>{c.title}</Link></li>)}</ol>
        <ul className="course-chips">
          {tools.map(t => <li key={t.slug}><Link href={`/tools/${t.slug}`}>{t.name}</Link></li>)}
          {s.quiz && <li><Link href={`/growth-iq/${s.quiz}`}>Quiz · {TRACKS[s.quiz].name}</Link></li>}
          <li className="course-chip-quiet">{stepChapters(s.id).length} chapters · {stepChapters(s.id).reduce((m, c) => m + c.minutes, 0)} min · a quiz each</li>
        </ul>
      </div>
      <Link href={`/course/${s.id}`} className="course-path-visual" tabIndex={-1} aria-hidden="true">
        <StepVisual id={s.id} tool={tools[0]} compact />
      </Link>
    </li>)}</ol>

    <section className="course-finish" aria-labelledby="certificate">
      <div>
        <p className="course-eyebrow">The finish line</p>
        <h2 id="certificate">Pass all {steps.length} steps, get a certificate worth posting.</h2>
        <p className="course-finish-body">Once every chapter quiz is passed, your certificate unlocks with your name on it. Post it on LinkedIn or X, add it to your LinkedIn profile, or download it as an image.</p>
        <Link href="/course/certificate" className="course-primary">See your certificate <span aria-hidden="true">→</span></Link>
      </div>
      <CertificateCard cert={{ name: 'Your name', date: '2026-11-28', chapters: map.reduce((n, s) => n + s.chapters.length, 0), score: 100 }} sample />
    </section>

    <section className="course-why">
      <h2>Why this order</h2>
      <p>Each step pays for the next. A price tells you what ads and creators you can afford. Traffic comes before tuning: launch with a simple onboarding and paywall, then get your store page and your content to about 100 downloads a day, because below that there is not enough data to optimize anything (David Attias’s rule; fix bugs and add one viral feature meanwhile). Then improve the first session and the paywall. Retention comes before paid ads: money spent bringing people to an app that loses them is spent twice.</p>
      <p className="course-why-links"><Link href="/playbooks">All playbooks</Link><Link href="/tools">All free tools</Link><Link href="/growth-iq">Growth IQ quizzes</Link></p>
    </section>
  </main>;
}

import type { Metadata } from 'next';
import Link from '@/components/Link';
import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';
import { questionTopics, topicHubPath, topicQuestions, benchmarksFor } from '@/lib/seo/questions';
import { getTerm, termLabel } from '@/lib/seo/glossary';
import { playbookArticles } from '@/lib/seo/keep-learning';
import type { Playbook } from '@/lib/seo/playbooks';
import { readPublishedArticles } from '@/lib/blog-catalog';
import { COURSE_STEPS } from '@/lib/course';
import { breadcrumbs, ORIGIN, organization, truncate } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle } from '@/components/seo/PageParts';

export function generateStaticParams() {
  return questionTopics().map(p => ({ topic: p.slug }));
}

function hubTitle(name: string) {
  return truncate(`${name} Questions: Answers From App & SaaS Founders`, 70);
}

export async function generateMetadata({ params }: PageProps<'/questions/topic/[topic]'>): Promise<Metadata> {
  const group = topicQuestions((await params).topic);
  if (!group) return {};
  const title = hubTitle(group.playbook.name);
  const description = truncate(`${group.questions.length} ${group.playbook.name.toLowerCase()} questions makers ask, each answered from one founder’s public material with its limit and source.`, 158);
  const path = topicHubPath(group.playbook.slug);
  return { title, description, alternates: { canonical: path }, openGraph: { title, description, url: path } };
}

/**
 * Released field notes on the hub's topic. Cached for about an hour, so the hub stays static and a
 * note appears soon after its release, never before: the release date is checked when the cache refills.
 */
async function releasedNotes(playbook: Playbook) {
  'use cache';
  cacheLife('hours');
  return playbookArticles(playbook, readPublishedArticles()).map(({ slug, title, summary }) => ({ slug, title, summary }));
}

export default async function QuestionTopicHub({ params }: PageProps<'/questions/topic/[topic]'>) {
  const group = topicQuestions((await params).topic);
  if (!group) notFound();
  const { playbook, questions } = group;
  const path = topicHubPath(playbook.slug);
  const url = ORIGIN + path;
  const terms = playbook.terms.map(getTerm).filter(t => t !== undefined);
  const mentors = [...new Map(questions.map(q => [q.founder.slug, q.founder])).values()];
  const notes = await releasedNotes(playbook);
  const steps = COURSE_STEPS.filter(s => s.playbook === playbook.slug);
  const otherTopics = questionTopics().filter(p => p.slug !== playbook.slug);
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Questions', path: '/questions' }, { name: playbook.name, path }]),
      { '@type': 'FAQPage', '@id': url, url, name: hubTitle(playbook.name),
        mainEntity: questions.map(q => ({ '@type': 'Question', name: q.question, url: `${url}#${q.slug}`,
          acceptedAnswer: { '@type': 'Answer', text: q.guidance + (q.answerBoundary ? ' Limit: ' + q.answerBoundary : ''), url: `${url}#${q.slug}`, citation: q.sourceUrl, author: { '@id': ORIGIN + '/#organization' } } })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Questions', href: '/questions' }, { name: playbook.name }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Questions · {playbook.name}</p>
      <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{playbook.name} questions, answered by founders</h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{playbook.intro}</p>
      <p className="mt-3 text-sm leading-6 text-dim">{questions.length} questions from {mentors.length} mentors. Each answer is an editorial summary of one person’s or publisher’s public material, not a quote; the people shown appear on Sauce as AI mentors and haven’t reviewed this page.</p>
    </header>

    <nav aria-label="Questions on this page" className="mt-8 rounded-2xl border border-line bg-panel p-5">
      <p className="text-sm font-medium">On this page</p>
      <ol className="mt-3 space-y-2 text-sm">{questions.map(q => <li key={q.slug}><a href={'#' + q.slug} className="text-muted underline-offset-4 hover:text-text hover:underline">{q.question}</a></li>)}</ol>
    </nav>

    <div className="mt-10 space-y-6">{questions.map(q => {
      const benchmarks = benchmarksFor(q);
      return <article key={q.slug} id={q.slug} aria-labelledby={q.slug + '-h'} className="scroll-mt-6 rounded-2xl border border-line-strong bg-panel p-5 sm:p-6">
        <h2 id={q.slug + '-h'} className="text-xl font-semibold leading-snug tracking-tight"><a href={'#' + q.slug} className="hover:text-sauce">{q.question}</a></h2>
        <p className="mt-2 text-sm text-dim"><Link href={'/chat/' + q.founder.slug} className="text-muted underline-offset-4 hover:text-text hover:underline">{q.founder.name}</Link>{q.founder.headline ? <> · {q.founder.headline}</> : null}</p>
        <p className="mt-3 text-base leading-7 text-text">{q.guidance}</p>
        {q.answerBoundary && <p className="mt-3 border-t border-line pt-3 text-sm leading-6 text-muted"><span className="font-medium text-[#ffc3a5]">Where this stops: </span>{q.answerBoundary}</p>}
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          <a href={q.sourceUrl} target="_blank" rel="nofollow noopener" className="text-sauce underline underline-offset-4">Source: {truncate(q.sourceTitle, 70)} ↗</a>
          <Link href={'/chat/' + q.founder.slug} className="text-muted underline underline-offset-4 hover:text-text" prefetch={false}>Ask {q.founder.name} about your case</Link>
          {benchmarks.map(b => <Link key={b.slug} href={'/benchmarks/' + b.slug} className="text-muted underline underline-offset-4 hover:text-text">{b.name}</Link>)}
        </p>
      </article>;
    })}</div>

    <SectionTitle>Keep going</SectionTitle>
    <ul className="mt-4 space-y-3">
      <li><Link href={'/playbooks/' + playbook.slug} className="text-sauce underline underline-offset-4">{playbook.name} playbook</Link></li>
      {steps.map(s => <li key={s.id}><Link href={'/course/' + s.id} className="text-sauce underline underline-offset-4">Course step {COURSE_STEPS.indexOf(s) + 1}: {s.title}</Link></li>)}
      <li><Link href="/questions" className="text-sauce underline underline-offset-4">All questions by topic</Link></li>
    </ul>
    {terms.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{terms.map(t => <li key={t.slug}><Link href={'/glossary/' + t.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{termLabel(t)}</Link></li>)}</ul>}
    {notes.length > 0 && <>
      <SectionTitle>Field notes: {playbook.name}</SectionTitle>
      <ul className="mt-4 space-y-3">{notes.map(a => <li key={a.slug}>
        <Link href={'/blog/' + a.slug} className="text-sauce underline underline-offset-4">{a.title}</Link>
        <span className="mt-1 block text-sm leading-6 text-muted">{a.summary}</span>
      </li>)}</ul>
    </>}
    <SectionTitle>Other topics</SectionTitle>
    <ul className="mt-4 flex flex-wrap gap-2">{otherTopics.map(p => <li key={p.slug}><Link href={topicHubPath(p.slug)} className="inline-flex min-h-9 items-center rounded-full border border-line px-3 text-sm text-muted hover:text-text">{p.name}</Link></li>)}</ul>
  </main>;
}

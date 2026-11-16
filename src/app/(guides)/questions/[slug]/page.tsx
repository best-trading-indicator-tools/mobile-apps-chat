import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Avatar } from '@/components/Avatar';
import { QUESTIONS, benchmarksFor, getQuestion, questionTitle, relatedQuestions } from '@/lib/seo/questions';
import { getTerm, termLabel } from '@/lib/seo/glossary';
import { isPersonProfile } from '@/lib/seo/founder-profile';
import { breadcrumbs, ORIGIN, organization, truncate } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, MentorAction, SectionTitle } from '@/components/seo/PageParts';

export function generateStaticParams() {
  return QUESTIONS.map(q => ({ slug: q.slug }));
}

export async function generateMetadata({ params }: PageProps<'/questions/[slug]'>): Promise<Metadata> {
  const q = getQuestion((await params).slug);
  if (!q) return {};
  const title = questionTitle(q);
  const description = truncate(`${q.founder.name}’s answer: ${q.guidance}`, 158);
  return { title, description, alternates: { canonical: '/questions/' + q.slug }, openGraph: { title, description, url: '/questions/' + q.slug, type: 'article' } };
}

export const instant = false;

export default async function QuestionPage({ params }: PageProps<'/questions/[slug]'>) {
  const q = getQuestion((await params).slug);
  if (!q) notFound();
  const related = relatedQuestions(q);
  const benchmarks = benchmarksFor(q);
  const terms = q.playbook.terms.map(getTerm).filter(t => t !== undefined);
  const url = `${ORIGIN}/questions/${q.slug}`;
  const person = { '@type': 'Person', name: q.founder.name, url: `${ORIGIN}/chat/${q.founder.slug}` };
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Questions', path: '/questions' }, { name: truncate(q.question, 60), path: '/questions/' + q.slug }]),
      { '@type': 'FAQPage', '@id': url, url, mainEntity: [{ '@type': 'Question', name: q.question,
        acceptedAnswer: { '@type': 'Answer', text: q.guidance + (q.answerBoundary ? ' Limit: ' + q.answerBoundary : ''), url, citation: q.sourceUrl, author: { '@id': ORIGIN + '/#organization' } } }],
        about: person, isBasedOn: q.sourceUrl }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Questions', href: '/questions' }, { name: q.playbook.name, href: '/questions#' + q.playbook.slug }]} />
    <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{q.question}</h1>

    <section aria-label="Short answer" className="mt-7 rounded-2xl border border-line-strong bg-panel p-5 sm:p-6">
      <Link href={'/chat/' + q.founder.slug} className="flex items-center gap-3 hover:text-sauce">
        <Avatar src={q.founder.avatar} name={q.founder.name} size={40} accent={q.founder.accent} />
        <span className="min-w-0"><span className="block font-medium">{q.founder.name}</span><span className="block truncate text-sm text-dim">{q.founder.headline}</span></span>
      </Link>
      <p className="mt-4 text-lg leading-8 text-text">{q.guidance}</p>
      {q.answerBoundary && <p className="mt-4 border-t border-line pt-4 text-sm leading-6 text-muted"><span className="font-medium text-[#ffc3a5]">Where this stops: </span>{q.answerBoundary}</p>}
      <a href={q.sourceUrl} target="_blank" rel="nofollow noopener" className="mt-4 inline-flex min-h-10 items-center text-sm text-sauce underline underline-offset-4">Source: {q.sourceTitle} ↗</a>
    </section>
    <p className="mt-3 text-sm leading-6 text-dim">{isPersonProfile(q.founder)
      ? <>An editorial summary of {q.founder.name}’s public material, not a quote. {q.founder.name} appears on Sauce as an AI mentor and hasn’t reviewed this page.</>
      : <>An editorial summary of the published source, not a quote or an official statement from its publisher.</>}</p>

    <MentorAction mentors={[q.founder]} heading="Ask about your own situation" body="The draft keeps this question. Add your product and numbers; the mentor answers from the same research and says where it doesn’t fit."
      label={`Ask ${q.founder.name}`} title={truncate(q.question, 60)}
      prompt={`${q.question}\n\nMy situation: [what you sell, who it’s for, your numbers and what you’ve tried].`} />

    {benchmarks.length > 0 && <>
      <SectionTitle>Check the numbers</SectionTitle>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">{benchmarks.map(b => { const s = b.stats()[0]; return <li key={b.slug} className="min-w-0">
        <Link href={'/benchmarks/' + b.slug} className="block h-full rounded-2xl border border-line p-4 hover:bg-panel">
          <span className="block text-2xl font-semibold tabular-nums">{s.value}</span>
          <span className="mt-1 block text-sm text-muted">{b.name} · {s.label.toLowerCase()}</span>
        </Link>
      </li>; })}</ul>
    </>}

    {related.length > 0 && <>
      <SectionTitle>Related questions</SectionTitle>
      <ul className="mt-4 divide-y divide-line border-y border-line">{related.map(r => <li key={r.slug}>
        <Link href={'/questions/' + r.slug} className="group block py-3.5"><span className="block font-medium leading-snug group-hover:text-sauce">{r.question}</span><span className="mt-0.5 block text-sm text-dim">{r.founder.name}</span></Link>
      </li>)}</ul>
    </>}

    <SectionTitle>Keep going</SectionTitle>
    <ul className="mt-4 space-y-3">
      <li><Link href={'/playbooks/' + q.playbook.slug} className="text-sauce underline underline-offset-4">{q.playbook.name} playbook</Link></li>
      <li><Link href={'/chat/' + q.founder.slug} className="text-sauce underline underline-offset-4">{q.founder.name}’s profile and sources</Link></li>
      <li><Link href="/questions" className="text-sauce underline underline-offset-4">All questions</Link></li>
    </ul>
    {terms.length > 0 && <ul className="mt-5 flex flex-wrap gap-2">{terms.map(t => <li key={t.slug}><Link href={'/glossary/' + t.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{termLabel(t)}</Link></li>)}</ul>}
  </main>;
}

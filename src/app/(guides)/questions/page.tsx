import type { Metadata } from 'next';
import { QUESTIONS, questionPath, questionsByTopic } from '@/lib/seo/questions';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb } from '@/components/seo/PageParts';
import { QuestionFinder } from '@/components/seo/QuestionFinder';

const title = 'App & SaaS Growth Questions, Answered by Founder Mentors';
const description = `${QUESTIONS.length} questions about paywalls, pricing, UGC, Meta ads, onboarding and growth, each with a short answer from a founder’s or specialist’s public material, its limits and the source.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/questions' }, openGraph: { title, description, url: '/questions' } };

export default function QuestionsHub() {
  const groups = questionsByTopic().map(g => ({ slug: g.playbook.slug, name: g.playbook.name, questions: g.questions.map(q => ({ slug: q.slug, href: questionPath(q), question: q.question, mentor: q.founder.name, answer: q.guidance })) }));
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Questions', path: '/questions' }]),
      { '@type': 'CollectionPage', '@id': ORIGIN + '/questions', name: title, description, url: ORIGIN + '/questions', numberOfItems: QUESTIONS.length }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Questions' }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Questions</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">The question you’re stuck on, <span className="font-serif font-normal italic sauce-text">already answered.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{QUESTIONS.length} real maker decisions. Each has a short answer drawn from one mentor’s public material, the limit of that answer and a link to the original source.</p>
    </header>
    <QuestionFinder groups={groups} />
  </main>;
}

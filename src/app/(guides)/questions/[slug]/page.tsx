import { notFound, permanentRedirect } from 'next/navigation';
import { QUESTIONS, getQuestion, questionPath } from '@/lib/seo/questions';

// Single-question pages were consolidated into one hub per topic on Nov 27 2026
// (docs/seo-overhaul.md, B4). Old URLs keep working through a permanent redirect to the answer's anchor.
export function generateStaticParams() {
  return QUESTIONS.map(q => ({ slug: q.slug }));
}

export default async function QuestionRedirect({ params }: PageProps<'/questions/[slug]'>) {
  const q = getQuestion((await params).slug);
  if (!q) notFound();
  permanentRedirect(questionPath(q));
}

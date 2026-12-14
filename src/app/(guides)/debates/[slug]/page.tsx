import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { Avatar } from '@/components/Avatar';
import { DEBATES, getDebate } from '@/lib/seo/debates';
import { questionPath, type Question } from '@/lib/seo/questions';
import { breadcrumbs, faqPage, ORIGIN, organization, truncate } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { FaceOff } from '@/components/seo/PageVisuals';
import { Breadcrumb, MentorAction, SectionTitle } from '@/components/seo/PageParts';

export function generateStaticParams() {
  return DEBATES.map(d => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<'/debates/[slug]'>): Promise<Metadata> {
  const d = getDebate((await params).slug);
  if (!d) return {};
  const title = `${d.left.founder.name} vs ${d.right.founder.name}: ${d.title}`;
  const description = truncate(`${d.question} Two sourced views side by side, where they agree, where they differ and what to test. ${d.agree}`, 158);
  return { title: truncate(title, 70), description, alternates: { canonical: '/debates/' + d.slug }, openGraph: { title, description, url: '/debates/' + d.slug, type: 'article' } };
}

function Side({ q }: { q: Question }) {
  return <article className="flex min-w-0 flex-col rounded-2xl border border-line-strong bg-panel p-5">
    <Link href={'/chat/' + q.founder.slug} className="flex items-center gap-3 hover:text-sauce">
      <Avatar src={q.founder.avatar} name={q.founder.name} size={44} accent={q.founder.accent} />
      <span className="min-w-0"><span className="block font-semibold">{q.founder.name}</span><span className="block truncate text-sm text-dim">{q.founder.headline}</span></span>
    </Link>
    <p className="mt-4 text-sm text-muted">Asked: <Link href={questionPath(q)} className="underline underline-offset-4 hover:text-text">{q.question}</Link></p>
    <p className="mt-3 flex-1 text-[1.05rem] leading-7 text-text">{q.guidance}</p>
    {q.answerBoundary && <p className="mt-4 border-t border-line pt-3 text-sm leading-6 text-muted"><span className="font-medium text-[#ffc3a5]">Limit: </span>{q.answerBoundary}</p>}
    <a href={q.sourceUrl} target="_blank" rel="nofollow noopener" className="mt-3 text-sm text-sauce underline underline-offset-4">{q.sourceTitle} ↗</a>
  </article>;
}

export const instant = false;

export default async function DebatePage({ params }: PageProps<'/debates/[slug]'>) {
  const d = getDebate((await params).slug);
  if (!d) notFound();
  const url = `${ORIGIN}/debates/${d.slug}`;
  const others = DEBATES.filter(x => x.slug !== d.slug);
  const answer = `${d.agree} ${d.differ}`;
  return <main className="mx-auto max-w-4xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Debates', path: '/debates' }, { name: d.title, path: '/debates/' + d.slug }]),
      { '@type': 'Article', '@id': url, headline: d.title, url, author: { '@id': ORIGIN + '/#organization' }, publisher: { '@id': ORIGIN + '/#organization' },
        about: [d.left.founder, d.right.founder].map(f => ({ '@type': 'Person', name: f.name, url: `${ORIGIN}/chat/${f.slug}` })), citation: [d.left.sourceUrl, d.right.sourceUrl] },
      faqPage([{ question: d.question, answer }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Debates', href: '/debates' }, { name: d.title }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">{d.left.founder.name} vs {d.right.founder.name}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{d.title}</h1>
    </header>
    <FaceOff left={d.left.founder} right={d.right.founder} question={d.question} />
    <div className="relative mt-8 grid gap-4 md:grid-cols-2">
      <Side q={d.left} />
      <span aria-hidden="true" className="absolute left-1/2 top-1/2 z-10 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line-strong bg-bg text-xs font-semibold text-muted md:flex">vs</span>
      <Side q={d.right} />
    </div>
    <p className="mt-3 text-sm leading-6 text-dim">Each side is an editorial summary of that mentor’s public source, not a quote, and comes from a different conversation. The mentors appear on Sauce as AI personas and haven’t reviewed this comparison.</p>

    <SectionTitle>Sauce’s reading</SectionTitle>
    <dl className="mt-5 divide-y divide-line border-y border-line">
      {[['Where they agree', d.agree], ['Where they differ', d.differ], ['What to test', d.test]].map(([k, v]) => <div key={k} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6"><dt className="font-medium">{k}</dt><dd className="leading-7 text-[#d8d7d5]">{v}</dd></div>)}
    </dl>

    <MentorAction mentors={[d.left.founder, d.right.founder]} heading="Put the question to both" body="The draft opens a chat with both mentors. Add your product and numbers; each answers from their own research."
      label={`Ask ${d.left.founder.name} and ${d.right.founder.name}`} title={d.title}
      prompt={`${d.question}\n\nMy situation: [product, audience, numbers and what you’ve tried]. Where do your views differ for my case?`} />

    <SectionTitle>More debates</SectionTitle>
    <ul className="mt-4 divide-y divide-line border-y border-line">{others.map(o => <li key={o.slug}><Link href={'/debates/' + o.slug} className="group flex items-center justify-between gap-4 py-3.5"><span><span className="block font-medium group-hover:text-sauce">{o.title}</span><span className="block text-sm text-dim">{o.left.founder.name} vs {o.right.founder.name}</span></span><span aria-hidden="true" className="text-muted">→</span></Link></li>)}</ul>
  </main>;
}

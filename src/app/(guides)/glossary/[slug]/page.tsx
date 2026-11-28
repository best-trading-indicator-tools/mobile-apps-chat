import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { GLOSSARY, getTerm, termInSentence, termLabel } from '@/lib/seo/glossary';
import { getPlaybook, playbookMentors } from '@/lib/seo/playbooks';
import { releasedLinks } from '@/lib/seo/links';
import { playbookHub, termArticles, termMentor } from '@/lib/seo/keep-learning';
import { breadcrumbs, faqPage, ORIGIN, organization, truncate } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { TermVisual } from '@/components/seo/TermVisual';
import { ToolArtCards } from '@/components/seo/PageVisuals';
import { Breadcrumb, FaqList, MentorAction, SectionTitle } from '@/components/seo/PageParts';

export function generateStaticParams() {
  return GLOSSARY.map(term => ({ slug: term.slug }));
}

export async function generateMetadata({ params }: PageProps<'/glossary/[slug]'>): Promise<Metadata> {
  const term = getTerm((await params).slug);
  if (!term) return {};
  const label = termInSentence(term);
  const suffix = term.formula ? 'Definition, Formula & Example' : 'Definition & Example';
  // Acronyms read well as a question ("What Is LTV?"); plain terms lead with the term itself.
  const title = label === termLabel(term) ? `What Is ${label}? ${suffix}` : `${termLabel(term)}: ${suffix}`;
  const description = truncate(`${term.short} ${term.formula ? 'Formula, worked example' : 'Worked example'} and the most common mistake.`, 300);
  return { title, description, alternates: { canonical: '/glossary/' + term.slug }, openGraph: { title, description, url: '/glossary/' + term.slug, type: 'article' } };
}

export const instant = false;

export default async function GlossaryTerm({ params }: PageProps<'/glossary/[slug]'>) {
  await connection();
  const term = getTerm((await params).slug);
  if (!term) notFound();
  const label = termInSentence(term);
  const { tools, articles } = await releasedLinks(term.tools, term.guides);
  const notes = termArticles(term, articles);
  const voice = termMentor(term);
  const related = term.related.map(getTerm).filter(t => t !== undefined);
  const playbooks = term.playbooks.map(getPlaybook).filter(p => p !== undefined);
  const hubs = playbooks.map(playbookHub).filter(h => h !== undefined);
  const mentors = playbooks[0] ? playbookMentors(playbooks[0]).slice(0, 2) : [];
  const faq = [
    { question: `What is ${label}?`, answer: term.short },
    ...(term.formula ? [{ question: `How do you calculate ${label}?`, answer: `${term.formula}. ${term.example}` }] : [{ question: `What is an example of ${label}?`, answer: term.example }]),
    { question: `What is the most common mistake with ${label}?`, answer: term.pitfall },
  ];
  const url = `${ORIGIN}/glossary/${term.slug}`;
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'DefinedTerm', '@id': url, name: term.term, description: term.short, url, inDefinedTermSet: ORIGIN + '/glossary' },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Glossary', path: '/glossary' }, { name: termLabel(term), path: '/glossary/' + term.slug }]),
      faqPage(faq)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Glossary', href: '/glossary' }, { name: termLabel(term) }]} />
    <article>
      <header className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Growth glossary</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">What is {label}?</h1>
        <p className="mt-5 rounded-2xl border border-line-strong bg-panel p-5 text-lg leading-8 text-text"><span className="mb-1 block text-xs font-semibold uppercase tracking-[0.16em] text-dim">Short answer</span>{term.short}</p>
      </header>
      {term.formula && <><SectionTitle>Formula</SectionTitle><p className="mt-4 rounded-xl bg-panel px-4 py-3 font-mono text-[0.95rem] leading-7 text-text">{term.formula}</p></>}
      <SectionTitle>Worked example</SectionTitle>
      <TermVisual slug={term.slug} label={termLabel(term)} />
      <p className="mt-4 leading-8 text-[#d8d7d5]">{term.example}</p>
      <SectionTitle>Why it matters</SectionTitle>
      <p className="mt-4 leading-8 text-[#d8d7d5]">{term.why}</p>
      <SectionTitle>Common mistake</SectionTitle>
      <p className="mt-4 leading-8 text-[#d8d7d5]">{term.pitfall}</p>
      {term.source && <p className="mt-8 text-sm text-muted">Source: <a href={term.source.url} rel="noopener" target="_blank" className="text-sauce underline underline-offset-4">{term.source.title} ↗</a></p>}

      {tools.length > 0 && <>
        <SectionTitle>Put it to work</SectionTitle>
        <ToolArtCards tools={tools} />
      </>}
      {notes.length > 0 && <>
        <SectionTitle>Field notes that use {label}</SectionTitle>
        <ul className="mt-4 space-y-3">
          {notes.map(note => <li key={note.slug}><Link href={'/blog/' + note.slug} className="text-sauce underline underline-offset-4">{note.title}</Link></li>)}
        </ul>
      </>}
      {voice && <p className="mt-8 text-sm leading-7 text-muted">A mentor decision that uses {label}: <Link href={'/chat/' + voice.founder.slug} className="text-text underline underline-offset-4 hover:text-sauce">{voice.founder.name}</Link> on “{voice.decision.question}” (<a href={voice.decision.sourceUrl} rel="noopener" target="_blank" className="underline underline-offset-4 hover:text-text">source ↗</a>)</p>}
      {playbooks.length > 0 && <p className="mt-8 text-sm text-muted">Part of the {playbooks.map((p, i) => <span key={p.slug}>{i > 0 && ', '}<Link href={'/playbooks/' + p.slug} className="underline underline-offset-4 hover:text-text">{p.name} playbook</Link></span>)}.</p>}
      {hubs.length > 0 && <p className="mt-2 text-sm text-muted">Founders’ answers: {hubs.map((h, i) => <span key={h.path}>{i > 0 && ', '}<Link href={h.path} className="underline underline-offset-4 hover:text-text">{h.name} questions ({h.count})</Link></span>)}.</p>}
      {related.length > 0 && <>
        <SectionTitle>Related terms</SectionTitle>
        <ul className="mt-4 flex flex-wrap gap-2">{related.map(t => <li key={t.slug}><Link href={'/glossary/' + t.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{termLabel(t)}</Link></li>)}</ul>
      </>}
      <SectionTitle>FAQ</SectionTitle>
      <FaqList items={faq} />
      <MentorAction mentors={mentors} heading={`Check your own ${label}`} body="Add your numbers to the draft. The mentor checks the calculation, points out the common mistake and suggests what to test first."
        label={`Ask ${mentors[0]?.name ?? 'a mentor'} about my ${label}`} title={`My ${label}`}
        prompt={`I want to check my ${label}.${term.formula ? ` I’m using: ${term.formula}.` : ''} My numbers: [add yours]. Check my calculation, tell me whether it looks healthy for my kind of product, and suggest what to test first.`} />
    </article>
  </main>;
}

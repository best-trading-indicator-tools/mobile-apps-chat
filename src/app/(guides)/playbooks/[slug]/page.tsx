import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { PLAYBOOKS, getPlaybook, playbookDecisions, playbookMentors } from '@/lib/seo/playbooks';
import { getTerm, termLabel } from '@/lib/seo/glossary';
import { releasedLinks } from '@/lib/seo/links';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, DecisionCards, MentorAction, MentorList, PageHeader, SectionTitle } from '@/components/seo/PageParts';

export function generateStaticParams() {
  return PLAYBOOKS.map(p => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<'/playbooks/[slug]'>): Promise<Metadata> {
  const playbook = getPlaybook((await params).slug);
  if (!playbook) return {};
  return { title: playbook.title, description: playbook.description, alternates: { canonical: '/playbooks/' + playbook.slug }, openGraph: { title: playbook.title, description: playbook.description, url: '/playbooks/' + playbook.slug, type: 'article' } };
}

export const instant = false;

export default async function PlaybookPage({ params }: PageProps<'/playbooks/[slug]'>) {
  await connection();
  const playbook = getPlaybook((await params).slug);
  if (!playbook) notFound();
  const mentors = playbookMentors(playbook);
  const decisions = playbookDecisions(playbook);
  const { tools, articles } = await releasedLinks(playbook.tools, []);
  const guides = articles.filter(article => playbook.sections.includes(article.section)).slice(0, 8);
  const terms = playbook.terms.map(getTerm).filter(t => t !== undefined);
  const others = PLAYBOOKS.filter(p => p.slug !== playbook.slug);
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'Article', '@id': `${ORIGIN}/playbooks/${playbook.slug}`, headline: playbook.title, description: playbook.description, url: `${ORIGIN}/playbooks/${playbook.slug}`, author: { '@id': ORIGIN + '/#organization' }, publisher: { '@id': ORIGIN + '/#organization' },
        about: mentors.slice(0, 8).map(m => ({ '@type': 'Person', name: m.name, url: `${ORIGIN}/chat/${m.slug}` })) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Playbooks', path: '/playbooks' }, { name: playbook.name, path: '/playbooks/' + playbook.slug }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Playbooks', href: '/playbooks' }, { name: playbook.name }]} />
    <PageHeader eyebrow={playbook.name + ' playbook'} title={playbook.title.replace(/:.*/, '')} lede={<p>{playbook.intro}</p>} />
    <MentorAction mentors={mentors.slice(0, 2)} heading="Apply this playbook to your product" body="Describe your situation in the draft. The mentors answer from their documented playbooks and say where their experience doesn’t fit yours."
      label={`Ask ${mentors[0]?.name ?? 'a mentor'} about my ${playbook.name.toLowerCase()}`} title={`My ${playbook.name.toLowerCase()} plan`}
      prompt={`I’m working on ${playbook.name.toLowerCase()} for my product. My situation: [what you sell, who it’s for, what you’ve tried and your numbers]. Based on your documented playbook, what should I test first, and what in your experience might not apply to me?`} />

    {decisions.length > 0 && <>
      <SectionTitle>Decisions and what the sources say</SectionTitle>
      <p className="mt-2 text-sm leading-6 text-muted">Editorial summaries of public material, grouped by the question a maker asks. They are not quotes and don’t prove current results.</p>
      <DecisionCards decisions={decisions} />
    </>}

    {mentors.length > 0 && <>
      <SectionTitle>Mentors to ask</SectionTitle>
      <MentorList mentors={mentors.slice(0, 10)} />
    </>}

    {(tools.length > 0 || guides.length > 0) && <>
      <SectionTitle>Run the numbers and read the guides</SectionTitle>
      <ul className="mt-4 space-y-3">
        {tools.map(tool => <li key={tool.slug}><Link href={'/tools/' + tool.slug} className="text-sauce underline underline-offset-4">{tool.name}</Link><span className="text-sm text-muted"> · {tool.short}</span></li>)}
        {guides.map(guide => <li key={guide.slug}><Link href={'/blog/' + guide.slug} className="text-sauce underline underline-offset-4">{guide.title}</Link></li>)}
      </ul>
    </>}

    {terms.length > 0 && <>
      <SectionTitle>Key terms</SectionTitle>
      <ul className="mt-4 flex flex-wrap gap-2">{terms.map(t => <li key={t.slug}><Link href={'/glossary/' + t.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{termLabel(t)}</Link></li>)}</ul>
    </>}

    <SectionTitle>Other playbooks</SectionTitle>
    <ul className="mt-4 flex flex-wrap gap-2">{others.map(p => <li key={p.slug}><Link href={'/playbooks/' + p.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{p.name}</Link></li>)}</ul>
  </main>;
}

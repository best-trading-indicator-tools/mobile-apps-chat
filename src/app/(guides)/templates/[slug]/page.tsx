import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { MODELS, NICHES, TEMPLATES, getTemplate, modelsFor, templateSources, templateVariants } from '@/lib/seo/templates';
import { templatePractices } from '@/lib/seo/practices';
import { PAYWALL_LIBRARY, paywallGalleryData, paywallSummary } from '@/lib/seo/paywall-library';
import { getBenchmark } from '@/lib/seo/benchmarks';
import { releasedLinks } from '@/lib/seo/links';
import { breadcrumbs, faqPage, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, FaqList, MentorAction, SectionTitle } from '@/components/seo/PageParts';
import { TemplateBuilder } from '@/components/seo/TemplateBuilder';

export function generateStaticParams() {
  return TEMPLATES.map(t => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: PageProps<'/templates/[slug]'>): Promise<Metadata> {
  const t = getTemplate((await params).slug);
  if (!t) return {};
  return { title: t.title, description: t.description, alternates: { canonical: '/templates/' + t.slug }, openGraph: { title: t.title, description: t.description, url: '/templates/' + t.slug, type: 'article' } };
}

export const instant = false;

export default async function TemplatePage({ params }: PageProps<'/templates/[slug]'>) {
  await connection();
  const t = getTemplate((await params).slug);
  if (!t) notFound();
  const sources = templateSources(t);
  const mentors = [...new Map(sources.map(q => [q.founder.slug, q.founder])).values()].slice(0, 2);
  const benchmarks = t.benchmarks.map(getBenchmark).filter(b => b !== undefined);
  const { tools } = await releasedLinks(t.tools, []);
  const others = TEMPLATES.filter(x => x.slug !== t.slug);
  const url = `${ORIGIN}/templates/${t.slug}`;
  const faq = [{ question: t.question, answer: t.answer },
    { question: 'Where do the numbers come from?', answer: 'App niches use dated Adapty benchmark tables for that App Store category; ad numbers use Adapty’s Q3 2026 Meta ads medians. A web SaaS gets no app benchmark, so measure your own baseline first.' },
    { question: 'Where do the best practices come from?', answer: 'From the Sauce research library: reviewed summaries of founders’, specialists’ and companies’ public interviews, posts and case studies. Niche practices come from people who built in that niche. Each one shows its source and its evidence limit.' },
    { question: 'Is this template proven to convert?', answer: 'No template is. It turns the linked mentor decisions and benchmarks into a starting point. Treat each part as a hypothesis and test one change at a time.' }];
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Templates', path: '/templates' }, { name: t.name, path: '/templates/' + t.slug }]),
      { '@type': 'HowTo', '@id': url, name: t.title, description: t.description, url, step: templateVariants(t)[0].blocks.map((b, i) => ({ '@type': 'HowToStep', position: i + 1, name: b.title, text: b.body.replace(/\n+/g, ' ') })) },
      faqPage(faq)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Templates', href: '/templates' }, { name: t.name }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Template</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{t.name} template</h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{t.answer}</p>
    </header>

    <TemplateBuilder variants={templateVariants(t)} niches={NICHES.map(n => ({ id: n.id, label: n.label }))}
      models={t.byModel ? MODELS : undefined} nicheModels={t.byModel ? Object.fromEntries(NICHES.map(n => [n.id, modelsFor(n)])) : undefined}
      practices={templatePractices(t.slug)}
      paywalls={t.slug === 'paywall' ? { source: { url: PAYWALL_LIBRARY.url, checkedAt: PAYWALL_LIBRARY.checkedAt, limits: PAYWALL_LIBRARY.limits }, byNiche: Object.fromEntries(NICHES.map(n => [n.id, { cards: paywallGalleryData(n.id), summary: paywallSummary(n.id) }])) } : undefined} />

    <div className="max-w-3xl">
    <MentorAction mentors={mentors} heading="Have it reviewed for your product" body="Paste your filled template into the draft. The mentors review it from their documented experience and say what they’d test first."
      label="Review my filled template" title={`My ${t.name.toLowerCase()} draft`}
      prompt={`Here is my ${t.name.toLowerCase()} draft for [product, niche, audience]:\n\n[paste your filled template]\n\nWhat would you change first, and what should I measure?`} />

    {benchmarks.length > 0 && <>
      <SectionTitle>Benchmarks used</SectionTitle>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">{benchmarks.map(b => { const s = b.stats()[0]; return <li key={b.slug} className="min-w-0">
        <Link href={'/benchmarks/' + b.slug} className="flex h-full items-center gap-4 rounded-2xl border border-line p-4 hover:bg-panel">
          <span className="text-2xl font-semibold tabular-nums">{s.value}</span>
          <span className="min-w-0 text-sm text-muted">{b.name}<span className="block text-dim">{s.label}</span></span>
        </Link>
      </li>; })}</ul>
    </>}

    {tools.length > 0 && <>
      <SectionTitle>Run the numbers</SectionTitle>
      <ul className="mt-4 space-y-3">{tools.map(tool => <li key={tool.slug}><Link href={'/tools/' + tool.slug} className="text-sauce underline underline-offset-4">{tool.name}</Link><span className="text-sm text-muted"> · {tool.short}</span></li>)}</ul>
    </>}

    <SectionTitle>FAQ</SectionTitle>
    <FaqList items={faq} />

    <SectionTitle>Other templates</SectionTitle>
    <ul className="mt-4 flex flex-wrap gap-2">{others.map(o => <li key={o.slug}><Link href={'/templates/' + o.slug} className="inline-block rounded-full border border-line px-3 py-1.5 text-sm text-muted hover:text-text">{o.name}</Link></li>)}</ul>
    </div>
  </main>;
}

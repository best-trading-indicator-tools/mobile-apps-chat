import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { APP_ENTITIES, getApp, relatedApps } from '@/lib/seo/apps';
import { evidenceLabel } from '@/lib/seo/founder-profile';
import { playbooksForFounder } from '@/lib/seo/playbooks';
import { publishedArticles } from '@/lib/blog';
import { breadcrumbs, faqPage, ORIGIN, organization, truncate } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, DecisionCards, FaqList, MentorAction, MentorList, PageHeader, SectionTitle, displayDay } from '@/components/seo/PageParts';

export function generateStaticParams() {
  return APP_ENTITIES.map(app => ({ slug: app.slug }));
}

function names(app: NonNullable<ReturnType<typeof getApp>>) {
  return app.founders.map(f => f.founder.name).join(' and ');
}

export async function generateMetadata({ params }: PageProps<'/apps/[slug]'>): Promise<Metadata> {
  const app = getApp((await params).slug);
  if (!app) return {};
  const title = app.revenue.length ? `${app.name}: Revenue, Founders & Growth Playbook` : `${app.name}: Founders & Growth Playbook`;
  const facts = [app.founders[0]?.note, app.revenue[0] && `Reported: ${app.revenue[0].label} (${app.revenue[0].asOf}).`, app.exits[0] && `Exit: ${app.exits[0].text}.`].filter(Boolean).join(' ');
  const description = truncate(`${app.name} was built by ${names(app)}. ${facts} What the founders did to grow it, with sources.`, 300);
  return { title, description, alternates: { canonical: '/apps/' + app.slug }, openGraph: { title, description, url: '/apps/' + app.slug, type: 'article' } };
}

export const instant = false;

export default async function AppPage({ params }: PageProps<'/apps/[slug]'>) {
  await connection();
  const app = getApp((await params).slug);
  if (!app) notFound();
  const founders = app.founders.map(f => f.founder);
  const articles = (await publishedArticles()).filter(article => new RegExp(`(^|[^A-Za-z0-9])${app.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^A-Za-z0-9]|$)`, 'i').test(article.body)).slice(0, 5);
  const playbooks = [...new Map(founders.flatMap(playbooksForFounder).map(p => [p.slug, p])).values()];
  const faq = [
    { question: `Who founded ${app.name}?`, answer: `${app.name} is associated with ${names(app)} in our research.${app.founders.find(f => f.note)?.note ? ' ' + app.founders.find(f => f.note)!.note + '.' : ''}` },
    ...(app.revenue.length ? [{ question: `How much revenue does ${app.name} make?`, answer: app.revenue.map(r => `${r.founder.name} reported ${r.label} (${r.asOf}).`).join(' ') + ' These are self-reported public figures, not audited revenue.' }] : []),
    ...(app.exits.length ? [{ question: `Was ${app.name} acquired?`, answer: app.exits.map(e => e.text).join(' ') + '.' }] : []),
  ];
  const url = `${ORIGIN}/apps/${app.slug}`;
  const related = relatedApps(app);
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'WebPage', '@id': url, url, name: app.name, isPartOf: { '@id': ORIGIN + '/#website' },
        about: { '@type': 'SoftwareApplication', name: app.name, founder: founders.map(f => ({ '@type': 'Person', name: f.name, url: `${ORIGIN}/chat/${f.slug}` })) } },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Apps', path: '/apps' }, { name: app.name, path: '/apps/' + app.slug }]),
      faqPage(faq)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Apps', href: '/apps' }, { name: app.name }]} />
    <PageHeader eyebrow="App profile" title={app.name} lede={<p>Built by {app.founders.map((f, i) => <span key={f.founder.slug}>{i > 0 && (i === app.founders.length - 1 ? ' and ' : ', ')}<Link href={'/chat/' + f.founder.slug} className="text-sauce underline underline-offset-4">{f.founder.name}</Link></span>)}.{app.founders.filter(f => f.note).map(f => ' ' + f.note + '.')}</p>} />

    {(app.revenue.length > 0 || app.exits.length > 0) && <dl className="mt-8 grid gap-4 sm:grid-cols-2">
      {app.revenue.map(r => <div key={r.founder.slug} className="rounded-2xl border border-line bg-panel p-5">
        <dt className="text-xs uppercase tracking-[0.16em] text-dim">Reported revenue</dt>
        <dd className="mt-2 text-sm leading-6">{r.label} · {r.asOf}. {r.source && <a href={r.source} rel="nofollow noopener" target="_blank" className="text-sauce underline underline-offset-4">Original claim ↗</a>}<span className="mt-1 block text-xs text-dim">Self-reported by {r.founder.name}; not audited.</span></dd>
      </div>)}
      {app.exits.map(e => <div key={e.founder.slug} className="rounded-2xl border border-line bg-panel p-5">
        <dt className="text-xs uppercase tracking-[0.16em] text-dim">Exit</dt>
        <dd className="mt-2 text-sm leading-6">{e.text}</dd>
      </div>)}
    </dl>}

    <MentorAction mentors={founders.slice(0, 2)} heading={`Learn from ${app.name} for your own product`} body={`Tell ${founders[0].name.split(' ')[0]}’s AI mentor what you’re building. It answers from public material about ${app.name} and says what wouldn’t transfer.`}
      label={`Ask ${founders[0].name} how ${app.name} grew`} title={`What ${app.name} teaches my product`}
      prompt={`How did ${app.name} grow? I’m building [your product, audience and stage]. Which part of the ${app.name} playbook would apply to me, and what wouldn’t?`} />

    {app.decisions.length > 0 && <>
      <SectionTitle>How the founders grew {app.name}</SectionTitle>
      <p className="mt-2 text-sm leading-6 text-muted">Editorial summaries of public material, each with its source and limits.</p>
      <DecisionCards decisions={app.decisions.slice(0, 8)} />
    </>}

    {app.sources.length > 0 && <>
      <SectionTitle>Sources about {app.name}</SectionTitle>
      <ul className="mt-5 divide-y divide-line border-y border-line">{app.sources.slice(0, 15).map(source => <li key={source.url} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
        <a href={source.url} rel="nofollow noopener" target="_blank" className="text-sm leading-6 hover:underline">{source.title}</a>
        <span className="shrink-0 text-xs text-dim">{evidenceLabel(source)}{(source.publishedAt || source.checkedAt) && ' · ' + displayDay(source.publishedAt || source.checkedAt)}</span>
      </li>)}</ul>
    </>}

    {articles.length > 0 && <>
      <SectionTitle>Field notes that mention {app.name}</SectionTitle>
      <ul className="mt-4 space-y-3">{articles.map(a => <li key={a.slug}><Link href={'/blog/' + a.slug} className="text-sauce underline underline-offset-4">{a.title}</Link></li>)}</ul>
    </>}

    <SectionTitle>Ask the founders’ AI mentors</SectionTitle>
    <MentorList mentors={founders} />
    {playbooks.length > 0 && <p className="mt-6 text-sm text-muted">Related playbooks: {playbooks.map((p, i) => <span key={p.slug}>{i > 0 && ', '}<Link href={'/playbooks/' + p.slug} className="underline underline-offset-4 hover:text-text">{p.name}</Link></span>)}</p>}

    <SectionTitle>FAQ</SectionTitle>
    <FaqList items={faq} />

    {related.length > 0 && <>
      <SectionTitle>More apps behind the mentors</SectionTitle>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">{related.map(other => <li key={other.slug}>
        <Link href={'/apps/' + other.slug} className="block h-full rounded-2xl border border-line p-4 hover:bg-panel">
          <span className="block font-semibold">{other.name}</span>
          <span className="mt-1 block text-sm text-muted">{other.founders.map(f => f.founder.name).join(', ')}</span>
          {other.revenue[0] && <span className="mt-1 block text-xs text-dim">{other.revenue[0].label} · {other.revenue[0].asOf}</span>}
        </Link>
      </li>)}</ul>
      <p className="mt-4 text-sm text-muted"><Link href="/apps" className="text-sauce underline underline-offset-4">All {APP_ENTITIES.length} apps</Link></p>
    </>}
    <p className="mt-10 text-xs leading-6 text-dim">GimmeTheSauce is not affiliated with {app.name} or its founders. Figures are self-reported public claims with their dates; check the linked sources.</p>
  </main>;
}

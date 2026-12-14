import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { COMPARISONS, getComparison } from '@/lib/seo/comparisons';
import { getMcpClient } from '@/lib/seo/mcp-clients';
import { breadcrumbs, faqPage, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { DemoVideo } from '@/components/DemoVideo';
import { Breadcrumb, FaqList, PageHeader, SectionTitle, displayDay } from '@/components/seo/PageParts';

export function generateStaticParams() {
  return COMPARISONS.map(c => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<'/vs/[slug]'>): Promise<Metadata> {
  const c = getComparison((await params).slug);
  if (!c) return {};
  return { title: c.title, description: c.description, alternates: { canonical: '/vs/' + c.slug }, openGraph: { title: c.title, description: c.description, url: '/vs/' + c.slug, type: 'article' } };
}

export default async function ComparisonPage({ params }: PageProps<'/vs/[slug]'>) {
  const c = getComparison((await params).slug);
  if (!c) notFound();
  const client = getMcpClient(c.slug);
  const faq = [
    { question: `What is the difference between GimmeTheSauce and ${c.name}?`, answer: c.summary },
    { question: `When should I choose ${c.name}?`, answer: c.chooseThem.join('. ') + '.' },
    { question: 'When should I choose GimmeTheSauce?', answer: c.chooseSauce.join('. ') + '.' },
  ];
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Comparisons', path: '/vs' }, { name: c.name, path: '/vs/' + c.slug }]), faqPage(faq),
      { '@type': 'WebPage', '@id': `${ORIGIN}/vs/${c.slug}`, name: c.title, description: c.description, dateModified: c.checked }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Comparisons', href: '/vs' }, { name: c.name }]} />
    <PageHeader eyebrow="Comparison" title={`GimmeTheSauce vs ${c.name}`} lede={<p>{c.summary}</p>} />
    <SectionTitle>Side by side</SectionTitle>
    <dl className="mt-5 divide-y divide-line border-y border-line sm:hidden">{c.rows.map(row => <div key={row.aspect} className="py-4">
      <dt className="text-xs uppercase tracking-[0.14em] text-dim">{row.aspect}</dt>
      <dd className="mt-2 text-sm leading-6"><span className="font-semibold">GimmeTheSauce:</span> {row.sauce}</dd>
      <dd className="mt-1 text-sm leading-6 text-[#d8d7d5]"><span className="font-semibold text-text">{c.name}:</span> {row.them}</dd>
    </div>)}</dl>
    <div className="mt-5 hidden overflow-x-auto rounded-2xl border border-line sm:block">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-line bg-panel"><th className="p-3 font-medium text-dim"> </th><th className="p-3 font-semibold">GimmeTheSauce</th><th className="p-3 font-semibold">{c.name}</th></tr></thead>
        <tbody>{c.rows.map(row => <tr key={row.aspect} className="border-b border-line last:border-0 align-top">
          <th scope="row" className="p-3 font-medium text-muted">{row.aspect}</th><td className="p-3 leading-6">{row.sauce}</td><td className="p-3 leading-6 text-[#d8d7d5]">{row.them}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <SectionTitle>GimmeTheSauce in 48 seconds</SectionTitle>
    <p className="mt-2 text-sm leading-6 text-muted">A scripted walkthrough: a chat with several AI mentors at once, then voice calls with one mentor and the whole group.</p>
    <div className="mt-4"><DemoVideo describedBy={null} /></div>
    <div className="mt-10 grid gap-4 sm:grid-cols-2">
      <section className="rounded-2xl border border-line p-5"><h2 className="font-semibold">Choose {c.name} if…</h2><ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-6 text-muted">{c.chooseThem.map(item => <li key={item}>{item}</li>)}</ul></section>
      <section className="rounded-2xl border border-line-strong bg-panel p-5"><h2 className="font-semibold">Choose GimmeTheSauce if…</h2><ul className="mt-3 list-disc space-y-2 ps-5 text-sm leading-6 text-muted">{c.chooseSauce.map(item => <li key={item}>{item}</li>)}</ul></section>
    </div>
    <SectionTitle>FAQ</SectionTitle>
    <FaqList items={faq} />
    <p className="mt-8 text-xs leading-6 text-dim">Information about {c.name} comes from <a href={c.url} rel="nofollow noopener" target="_blank" className="underline underline-offset-4">its website</a>, checked {displayDay(c.checked)}. Products change; check their current pages before deciding. GimmeTheSauce is not affiliated with {c.name}.</p>
    <p className="mt-6 text-sm leading-6 text-muted">Other comparisons: {COMPARISONS.filter(o => o.slug !== c.slug).map((o, i) => <span key={o.slug}>{i > 0 && ', '}<Link href={'/vs/' + o.slug} className="underline underline-offset-4 hover:text-text">GimmeTheSauce vs {o.name}</Link></span>)}.</p>
    <div className="mt-8 flex flex-wrap gap-2">
      <Link href="/start" className="inline-flex min-h-11 items-center rounded-full bg-sauce px-5 text-sm font-medium text-bg hover:bg-[#ff824d]">Describe my problem and get matched ↗</Link>
      {client && <Link href={'/connect/' + client.id} className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 text-sm font-medium hover:bg-panel-strong">Add Sauce to {client.name} ↗</Link>}
    </div>
  </main>;
}

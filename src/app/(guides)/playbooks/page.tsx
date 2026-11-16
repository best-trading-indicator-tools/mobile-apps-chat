import type { Metadata } from 'next';
import Link from 'next/link';
import { PLAYBOOKS, playbookMentors } from '@/lib/seo/playbooks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader } from '@/components/seo/PageParts';

const title = 'Growth Playbooks for App & SaaS Makers';
const description = 'Paywalls, subscriptions, UGC, paid acquisition, onboarding, organic growth, SEO and App Review: what founders and benchmarks say, with every point linked to its source.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/playbooks' }, openGraph: { title, description, url: '/playbooks' } };

export default function PlaybooksIndex() {
  return <main className="mx-auto max-w-4xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'CollectionPage', '@id': ORIGIN + '/playbooks', name: title, description, url: ORIGIN + '/playbooks',
        hasPart: PLAYBOOKS.map(p => ({ '@type': 'WebPage', name: p.title, url: `${ORIGIN}/playbooks/${p.slug}` })) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Playbooks', path: '/playbooks' }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Playbooks' }]} />
    <PageHeader eyebrow="Playbooks" title="What founders actually do, by decision" lede={<p>Each playbook groups sourced advice from the founders and specialists behind our AI mentors. Every point links to its public source and states its limits.</p>} />
    <ul className="mt-10 grid gap-4 sm:grid-cols-2">{PLAYBOOKS.map(p => <li key={p.slug}>
      <Link href={'/playbooks/' + p.slug} className="block h-full rounded-2xl border border-line p-5 hover:bg-panel">
        <h2 className="text-lg font-semibold">{p.name}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{p.description}</p>
        <p className="mt-3 text-xs text-dim">{playbookMentors(p).length} mentors</p>
      </Link>
    </li>)}</ul>
  </main>;
}

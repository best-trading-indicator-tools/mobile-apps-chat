import type { Metadata } from 'next';
import Link from '@/components/Link';
import { Avatar } from '@/components/Avatar';
import { DEBATES } from '@/lib/seo/debates';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb } from '@/components/seo/PageParts';

const title = 'Founder Debates: Two Mentors, One Growth Decision';
const description = 'Founder and specialist views side by side on paywalls, UGC, paid ads, creator deals and launches, with sources, limits and what to test.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/debates' }, openGraph: { title, description, url: '/debates' } };

export default function DebatesHub() {
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Debates', path: '/debates' }]),
      { '@type': 'CollectionPage', '@id': ORIGIN + '/debates', name: title, description, hasPart: DEBATES.map(d => ({ '@type': 'Article', headline: d.title, url: `${ORIGIN}/debates/${d.slug}` })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Debates' }]} />
    <header className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Debates</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Two mentors, <span className="font-serif font-normal italic sauce-text">one decision.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">Good advice depends on context. Here, two sourced views meet on the same question, with where they agree, where they differ and what to test.</p>
    </header>
    <ul className="mt-10 space-y-3">{DEBATES.map(d => <li key={d.slug}>
      <Link href={'/debates/' + d.slug} className="group flex items-center gap-4 rounded-2xl border border-line p-4 hover:border-line-strong hover:bg-panel sm:p-5">
        <span className="flex shrink-0 -space-x-3">{[d.left.founder, d.right.founder].map(f => <Avatar key={f.slug} src={f.avatar} name={f.name} size={44} accent={f.accent} ring />)}</span>
        <span className="min-w-0"><span className="block font-semibold leading-snug group-hover:text-sauce">{d.title}</span><span className="mt-0.5 block text-sm text-dim">{d.left.founder.name} vs {d.right.founder.name}</span></span>
      </Link>
    </li>)}</ul>
  </main>;
}

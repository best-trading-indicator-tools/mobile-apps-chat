import type { Metadata } from 'next';
import Link from '@/components/Link';
import { PLAYBOOKS, playbookMentors } from '@/lib/seo/playbooks';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader } from '@/components/seo/PageParts';
import { Avatar } from '@/components/Avatar';
import { playbookVisuals } from '@/lib/seo/playbook-visuals';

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
    <ul className="mt-10 grid gap-4 sm:grid-cols-2">{PLAYBOOKS.map(p => {
      const mentors = playbookMentors(p);
      const cover = playbookVisuals(p, 1)[0];
      return <li key={p.slug}>
        <Link href={'/playbooks/' + p.slug} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-[#0e0f11] transition-colors hover:border-[#ff6b2c] focus-visible:border-[#ff6b2c]">
          <span className="flex aspect-[16/9] items-center justify-center border-b border-line bg-[#16171b] p-3">
            {cover
              // eslint-disable-next-line @next/next/no-img-element -- attributed research figure from /public
              ? <img src={cover.src} alt={cover.title} loading="lazy" decoding="async" className="h-full w-full rounded-lg object-contain transition-transform duration-300 group-hover:scale-[1.02]" />
              : <span className="flex -space-x-3">{mentors.slice(0, 5).map(m => <Avatar key={m.slug} src={m.avatar} name={m.name} size={64} accent={m.accent} ring />)}</span>}
          </span>
          <span className="flex flex-1 flex-col p-5">
            <h2 className="text-lg font-semibold">{p.name}</h2>
            <span className="mt-2 text-sm leading-6 text-muted">{p.description}</span>
            <span className="mt-auto flex items-center gap-2 pt-4 text-xs text-dim">
              {cover && <span className="flex -space-x-2">{mentors.slice(0, 4).map(m => <Avatar key={m.slug} src={m.avatar} name={m.name} size={24} accent={m.accent} ring />)}</span>}
              {mentors.length} mentors
            </span>
          </span>
        </Link>
      </li>;
    })}</ul>
  </main>;
}

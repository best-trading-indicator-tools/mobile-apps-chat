import type { Metadata } from 'next';
import Link from '@/components/Link';
import { APP_ENTITIES } from '@/lib/seo/apps';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader } from '@/components/seo/PageParts';

const title = 'Apps Built by Our Mentors: Founders, Revenue & Growth Playbooks';
const description = 'The apps and SaaS products behind GimmeTheSauce’s AI mentors, with their founders, self-reported revenue, exits and sourced growth decisions.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/apps' }, openGraph: { title, description, url: '/apps' } };

export default function AppsIndex() {
  return <main className="mx-auto max-w-4xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'CollectionPage', '@id': ORIGIN + '/apps', name: title, description, url: ORIGIN + '/apps',
        hasPart: APP_ENTITIES.map(app => ({ '@type': 'WebPage', name: app.name, url: `${ORIGIN}/apps/${app.slug}` })) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Apps', path: '/apps' }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Apps' }]} />
    <PageHeader eyebrow="App index" title="The apps behind the mentors" lede={<p>{APP_ENTITIES.length} apps and SaaS products with enough public, sourced material to learn from: who built them, what they report and what their founders did.</p>} />
    <ul className="mt-10 grid gap-3 sm:grid-cols-2">{APP_ENTITIES.map(app => <li key={app.slug}>
      <Link href={'/apps/' + app.slug} className="block h-full rounded-2xl border border-line p-4 hover:bg-panel">
        <span className="block font-semibold">{app.name}</span>
        <span className="mt-1 block text-sm text-muted">{app.founders.map(f => f.founder.name).join(', ')}</span>
        {app.revenue[0] && <span className="mt-1 block text-xs text-dim">{app.revenue[0].label} · {app.revenue[0].asOf}</span>}
      </Link>
    </li>)}</ul>
  </main>;
}

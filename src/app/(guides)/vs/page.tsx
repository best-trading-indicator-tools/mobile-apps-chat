import type { Metadata } from 'next';
import Link from '@/components/Link';
import { COMPARISONS } from '@/lib/seo/comparisons';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader } from '@/components/seo/PageParts';

const title = 'GimmeTheSauce Alternatives & Comparisons';
const names = COMPARISONS.map(c => c.name);
const description = `How GimmeTheSauce compares with ${names.slice(0, -1).join(', ')} and ${names.at(-1)}, and when each one is the better choice.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/vs' }, openGraph: { title, description, url: '/vs' } };

export default function ComparisonsIndex() {
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Comparisons', path: '/vs' }]),
      { '@type': 'CollectionPage', '@id': ORIGIN + '/vs', name: title, description, url: ORIGIN + '/vs' }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Comparisons' }]} />
    <PageHeader eyebrow="Comparisons" title="Sauce or something else?" lede={<p>Honest comparisons, including when another product is the better choice. Claims about other products come from their own websites, with the date we checked.</p>} />
    <ul className="mt-10 space-y-3">{COMPARISONS.map(c => <li key={c.slug}>
      <Link href={'/vs/' + c.slug} className="block rounded-2xl border border-line p-5 hover:bg-panel">
        <span className="text-lg font-semibold">GimmeTheSauce vs {c.name}</span>
        <span className="mt-1 block text-sm text-muted">{c.category}</span>
      </Link>
    </li>)}</ul>
  </main>;
}

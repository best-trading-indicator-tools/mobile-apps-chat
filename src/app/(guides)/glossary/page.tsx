import type { Metadata } from 'next';
import Link from '@/components/Link';
import { GLOSSARY } from '@/lib/seo/glossary';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader } from '@/components/seo/PageParts';

const title = 'App & SaaS Growth Glossary: MRR, LTV, CAC, Churn & More';
const description = 'Plain definitions of the metrics app and SaaS makers use, each with a formula, a worked example, a common mistake and an official source.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/glossary' }, openGraph: { title, description, url: '/glossary' } };

export default function GlossaryIndex() {
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      { '@type': 'DefinedTermSet', '@id': ORIGIN + '/glossary', name: 'GimmeTheSauce growth glossary', description, url: ORIGIN + '/glossary',
        hasDefinedTerm: GLOSSARY.map(term => ({ '@type': 'DefinedTerm', name: term.term, description: term.short, url: `${ORIGIN}/glossary/${term.slug}` })) },
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Glossary', path: '/glossary' }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Glossary' }]} />
    <PageHeader eyebrow="Growth glossary" title="The numbers behind app and SaaS growth" lede={<p>{GLOSSARY.length} terms, each with a formula, a worked example, the mistake people make most often and an official source.</p>} />
    <dl className="mt-10 divide-y divide-line border-y border-line">
      {GLOSSARY.map(term => <div key={term.slug} className="py-5">
        <dt><Link href={'/glossary/' + term.slug} className="text-lg font-semibold hover:text-sauce">{term.term}</Link></dt>
        <dd className="mt-1 text-sm leading-6 text-muted">{term.short}</dd>
      </div>)}
    </dl>
  </main>;
}

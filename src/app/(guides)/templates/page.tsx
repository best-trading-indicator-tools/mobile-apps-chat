import type { Metadata } from 'next';
import Link from '@/components/Link';
import { NICHES, TEMPLATES, templateVariants } from '@/lib/seo/templates';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb } from '@/components/seo/PageParts';
import { TemplatePreview } from '@/components/seo/TemplatePreview';

const title = 'Free Templates for App & SaaS Growth: Paywall, Onboarding, Ads & UGC';
const description = 'Fill-in templates and sourced best practices for paywalls, onboarding, static image ads, video ad scripts and UGC creator briefs, by niche and business model.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/templates' }, openGraph: { title, description, url: '/templates' } };

export default function TemplatesHub() {
  return <main className="mx-auto max-w-4xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Templates', path: '/templates' }]),
      { '@type': 'CollectionPage', '@id': ORIGIN + '/templates', name: title, description, hasPart: TEMPLATES.map(t => ({ '@type': 'WebPage', name: t.title, url: `${ORIGIN}/templates/${t.slug}` })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Templates' }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Templates</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Start from a draft <span className="font-serif font-normal italic sauce-text">built on evidence.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">Pick your niche and how you charge. Get a filled-in paywall, onboarding flow, ad or creator brief, plus best practices from founders who built in that niche, each with its source.</p>
      <p className="mt-3 text-sm text-muted">Niches: {NICHES.map(n => n.label).join(', ')}.</p>
    </header>
    <ul className="mt-10 grid gap-4 md:grid-cols-2">{TEMPLATES.map((t, i) => { const v = templateVariants(t)[0]; return <li key={t.slug} className={i === 0 ? 'md:col-span-2' : ''}>
      <Link href={'/templates/' + t.slug} className={`group grid h-full overflow-hidden rounded-2xl border border-line hover:border-line-strong hover:bg-panel ${i === 0 ? 'md:grid-cols-[1fr_20rem]' : ''}`}>
        <span className="min-w-0 p-5 sm:p-6">
          <span className="font-mono text-sm text-dim">{String(i + 1).padStart(2, '0')}</span>
          <span className="mt-1 block text-xl font-semibold group-hover:text-sauce">{t.name}</span>
          <span className="mt-1.5 block text-muted">{t.short}</span>
          <span className="mt-4 inline-block text-sm font-medium text-sauce">Open the template →</span>
        </span>
        <span aria-hidden="true" className={`pointer-events-none relative block h-64 overflow-hidden border-line bg-[#0b0b0d] ${i === 0 ? 'border-t md:border-l md:border-t-0' : 'border-t'}`}>
          <span className={`absolute top-5 block [zoom:0.6] ${v.preview.kind === 'paywall' ? 'left-1/2 w-max -translate-x-1/2' : 'left-8 w-[760px]'}`}><TemplatePreview preview={v.preview} /></span>
        </span>
      </Link>
    </li>; })}</ul>
  </main>;
}

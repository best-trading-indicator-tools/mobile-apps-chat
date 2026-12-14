import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { GALLERY_NICHES, PAYWALL_FILTERS, galleryCards, gallerySentence, getGalleryNiche, paywallSource, paywallSummary, paywallsForNiche } from '@/lib/seo/paywall-library';
import { breadcrumbs, faqPage, ORIGIN, organization, thirdPartyImageRights } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle } from '@/components/seo/PageParts';
import { PaywallExplorer } from '@/components/seo/PaywallExplorer';

export function generateStaticParams() {
  return GALLERY_NICHES.map(n => ({ niche: n.id }));
}

export async function generateMetadata({ params }: PageProps<'/paywalls/[niche]'>): Promise<Metadata> {
  const g = getGalleryNiche((await params).niche);
  if (!g) return {};
  const n = paywallsForNiche(g.id).length;
  const title = `${g.title} (${n} from top-earning ${g.id === 'saas' ? 'SaaS' : 'apps'})`;
  const description = gallerySentence(g.id).slice(0, 158);
  return { title, description, alternates: { canonical: '/paywalls/' + g.id }, openGraph: { title, description, url: '/paywalls/' + g.id, type: 'article', images: [{ url: paywallsForNiche(g.id)[0]?.image ?? '/opengraph-image.png' }] } };
}

export const instant = false;

export default async function PaywallNichePage({ params }: PageProps<'/paywalls/[niche]'>) {
  const g = getGalleryNiche((await params).niche);
  if (!g) notFound();
  const cards = galleryCards(g.id);
  const summary = paywallSummary(g.id);
  const source = paywallSource(g.id);
  const wide = g.id === 'saas';
  const sentence = gallerySentence(g.id);
  const question = wide ? 'What do successful SaaS pricing pages have in common?' : `What do paywalls of top-earning ${g.label} apps have in common?`;
  const url = `${ORIGIN}/paywalls/${g.id}`;
  const others = GALLERY_NICHES.filter(n => n.id !== g.id);
  return <main className="mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization,
      breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Paywall examples', path: '/paywalls' }, { name: g.label, path: '/paywalls/' + g.id }]),
      { '@type': 'CollectionPage', '@id': url, name: g.title, description: sentence, url,
        mainEntity: { '@type': 'ItemList', numberOfItems: cards.length, itemListElement: cards.map((c, i) => ({ '@type': 'ListItem', position: i + 1,
          item: { '@type': 'ImageObject', name: `${c.app} ${wide ? 'pricing page' : 'paywall'}`, contentUrl: ORIGIN + c.image, width: c.width, height: c.height, ...thirdPartyImageRights(c.app, c.sourcePage, wide ? c.app : `${c.app} via Adapty Paywall Library`) } })) } },
      faqPage([{ question, answer: sentence }])]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Paywall examples', href: '/paywalls' }, { name: g.label }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">{wide ? 'Pricing page examples' : 'Paywall examples'} · {cards.length}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{g.title}</h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{sentence}</p>
    </header>

    {summary.length > 0 && <ul className="mt-6 flex flex-wrap gap-2">{summary.map(s => <li key={s.label} className="rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-sm">
      <span className="font-semibold tabular-nums text-text">{s.count} of {s.total}</span> <span className="text-muted">{s.label}</span>
    </li>)}</ul>}

    <div className="mt-6 flex flex-wrap gap-2">
      {g.templateNiche && <Link href={`/templates/paywall#niche=${g.templateNiche}`} className="inline-flex min-h-11 items-center rounded-full bg-sauce px-5 font-semibold text-bg hover:bg-[#ff824d]">{wide ? 'Pricing template for SaaS ↗' : `Paywall template for ${g.label} apps ↗`}</Link>}
      {g.benchmark && <Link href={'/benchmarks/' + g.benchmark} className="inline-flex min-h-11 items-center rounded-full border border-line-strong px-5 font-medium hover:bg-panel-strong">{g.label} benchmarks ↗</Link>}
    </div>

    <PaywallExplorer cards={cards} filters={PAYWALL_FILTERS} wide={wide} />

    <p className="mt-6 max-w-3xl text-xs leading-5 text-dim">{source.credit} {wide ? '' : <>Browse more on the <a href="https://adapty.io/paywall-library/" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-text">Adapty Paywall Library ↗</a>. </>}Checked {source.checkedAt}. Product names and designs belong to their owners. {source.limits}</p>

    <SectionTitle>Other niches</SectionTitle>
    <ul className="mt-4 flex flex-wrap gap-2">{others.map(o => <li key={o.id}><Link href={'/paywalls/' + o.id} className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm text-muted hover:border-line-strong hover:text-text">{o.label} <span className="ms-1.5 text-dim">{paywallsForNiche(o.id).length}</span></Link></li>)}</ul>
  </main>;
}

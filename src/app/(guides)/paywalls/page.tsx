import type { Metadata } from 'next';
import Link from '@/components/Link';
import { GALLERY_NICHES, PAYWALL_COUNT, paywallSummary, paywallTags, paywallsForNiche } from '@/lib/seo/paywall-library';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb } from '@/components/seo/PageParts';

const title = 'Paywall Examples From Top-Earning Apps, by Niche';
const description = `${PAYWALL_COUNT} real paywalls and pricing pages from top-earning apps and SaaS, grouped by niche, with what they have in common: trials, preselected plans, weekly and lifetime options.`;
export const metadata: Metadata = { title, description, alternates: { canonical: '/paywalls' }, openGraph: { title, description, url: '/paywalls' } };

export default function PaywallsHub() {
  const apps = GALLERY_NICHES.filter(n => n.id !== 'saas').flatMap(n => paywallsForNiche(n.id));
  const pct = (f: string) => Math.round(apps.filter(a => paywallTags(a).includes(f as never)).length / apps.length * 100);
  const stats = [
    { value: pct('annual-default') + '%', label: 'preselect a yearly plan' },
    { value: pct('trial') + '%', label: 'mention a free trial' },
    { value: pct('weekly') + '%', label: 'offer a weekly plan' },
    { value: pct('proof') + '%', label: 'show reviews or a user count' },
  ];
  return <main className="mx-auto max-w-6xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Paywall examples', path: '/paywalls' }]),
      { '@type': 'CollectionPage', '@id': ORIGIN + '/paywalls', name: title, description, url: ORIGIN + '/paywalls',
        hasPart: GALLERY_NICHES.map(n => ({ '@type': 'CollectionPage', name: n.title, url: `${ORIGIN}/paywalls/${n.id}` })) }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Paywall examples' }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Paywall examples · {PAYWALL_COUNT}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">How top-earning apps <span className="font-serif font-normal italic sauce-text">actually charge.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">Real paywalls from the highest-revenue apps in each App Store category, plus SaaS pricing pages. Filter by trial, plan and layout, then start your own from the template.</p>
    </header>

    <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">{stats.map(s => <div key={s.label} className="bg-bg p-4">
      <dt className="sr-only">{s.label}</dt>
      <dd><span className="block text-3xl font-semibold tabular-nums">{s.value}</span><span className="mt-1 block text-sm text-muted">{s.label}</span></dd>
    </div>)}</dl>
    <p className="mt-2 text-xs text-dim">Across the {apps.length} app paywalls on this site, counted from what each screenshot shows. Not a measure of what converts.</p>

    <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{GALLERY_NICHES.map(n => { const list = paywallsForNiche(n.id); const top = paywallSummary(n.id)[0]; const wide = n.id === 'saas'; return <li key={n.id} className="min-w-0">
      <Link href={'/paywalls/' + n.id} className="group block h-full overflow-hidden rounded-2xl border border-line hover:border-line-strong hover:bg-panel">
        <span aria-hidden="true" className={`grid h-48 gap-1.5 overflow-hidden border-b border-line bg-[#0b0b0d] p-3 ${wide ? 'grid-cols-[repeat(2,minmax(0,1fr))]' : 'grid-cols-[repeat(3,minmax(0,1fr))]'}`}>
          {list.slice(0, wide ? 2 : 3).map(a => <span key={a.id} className="block min-w-0 overflow-hidden rounded-lg border border-line">
            {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails of original screenshots */}
            <img src={a.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
          </span>)}
        </span>
        <span className="block p-4">
          <span className="flex items-baseline justify-between gap-3"><span className="font-semibold group-hover:text-sauce">{n.label}</span><span className="text-sm tabular-nums text-dim">{list.length}</span></span>
          {top && <span className="mt-1 block text-sm text-muted">{top.count} of {top.total} {top.label}</span>}
          <span className="mt-1 block truncate text-xs text-dim">{list.slice(0, 4).map(a => a.app).join(', ')}</span>
        </span>
      </Link>
    </li>; })}</ul>

    <p className="mt-8 max-w-3xl text-xs leading-5 text-dim">App paywalls come from the <a href="https://adapty.io/paywall-library/" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-text">Adapty Paywall Library ↗</a>, with Adapty’s revenue and download estimates. SaaS pricing pages were captured by Sauce from public sites. Product names and designs belong to their owners.</p>
  </main>;
}

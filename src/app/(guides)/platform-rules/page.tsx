import type { Metadata } from 'next';
import Link from 'next/link';
import apple from '../../../../content/policies/apple-review.json';
import { publishedArticles } from '@/lib/blog';
import { PLATFORMS, releasedRules, type Platform } from '@/lib/seo/platform-rules';
import { breadcrumbs, faqPage, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle, displayDay } from '@/components/seo/PageParts';
import { PlatformRulesTable } from '@/components/seo/PlatformRulesTable';

const title = 'App Store, Google Play & Stripe Rules for Subscription Apps (2026 Tracker)';
const description = 'The platform rules that change subscription revenue: grace periods, billing retries, intro offers, review, testing, rollouts, trials and prices on the App Store, Google Play and Stripe. Each one links to the official page and the date it was checked.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/platform-rules' }, openGraph: { title, description, url: '/platform-rules' } };
export const instant = false;

const DOT: Record<Platform, string> = { apple: 'bg-[#9fb8ff]', 'google-play': 'bg-[#9fe0b4]', stripe: 'bg-[#c7a6ff]' };

export default async function PlatformRulesPage() {
  const rules = releasedRules(await publishedArticles());
  const checked = rules.map(r => r.checked).sort();
  const first = checked[0], last = checked.at(-1)!;
  const span = Math.max(1, (Date.parse(last) - Date.parse(first)) / 86_400_000);
  const counts = (Object.keys(PLATFORMS) as Platform[]).map(p => ({ p, n: rules.filter(r => r.platform === p).length, areas: new Set(rules.filter(r => r.platform === p).map(r => r.area)).size }));
  const faq = [
    { question: 'How long is the App Store billing grace period?', answer: 'Apple lets you choose 3, 16 or 28 days for monthly and longer subscriptions; weekly plans get 3 or 6 days. During the grace period the subscriber keeps access while Apple retries the payment.' },
    { question: 'How many testers does Google Play require before production?', answer: 'Personal developer accounts created after November 13, 2023 need at least 12 testers opted into a closed test, each continuously for the preceding 14 days, before applying for production access.' },
    { question: 'How often is this tracker checked?', answer: 'Each rule is restated from the official page when a field note that uses it is written or updated, and shows that date. Platforms change their pages without notice, so confirm the official page before acting.' },
  ];
  const url = ORIGIN + '/platform-rules';
  return <main className="mx-auto max-w-5xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Platform rules', path: '/platform-rules' }]),
      { '@type': 'WebPage', '@id': url, name: title, description, url, dateModified: last,
        mainEntity: { '@type': 'ItemList', name: 'Platform rules for subscription apps', numberOfItems: rules.length,
          itemListElement: rules.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: `${PLATFORMS[r.platform].name}: ${r.rule} (${r.value})`, url: `${url}#${r.id}` })) } },
      faqPage(faq)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Platform rules' }]} />
    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Rules tracker · last checked {displayDay(last)}</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">The platform rules <span className="font-serif font-normal italic sauce-text">behind your revenue.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{rules.length} App Store, Google Play and Stripe rules that change what a subscription app earns, each restated from the official page with the number that matters and the date it was checked.</p>
    </header>

    <section aria-label="Rules by platform" className="mt-8 grid gap-3 sm:grid-cols-3">
      {counts.map(({ p, n, areas }) => <div key={p} className="rounded-2xl border border-line-strong bg-panel p-5">
        <p className="flex items-center gap-2 text-sm text-muted"><span aria-hidden="true" className={`size-2.5 rounded-full ${DOT[p]}`} />{PLATFORMS[p].name}</p>
        <p className="mt-2 text-4xl font-semibold tabular-nums">{n}</p>
        <p className="mt-1 text-sm text-dim">rules across {areas} {areas === 1 ? 'area' : 'areas'}</p>
      </div>)}
    </section>

    <figure className="mt-4 rounded-2xl border border-line bg-[#101013] p-5">
      <figcaption className="text-sm text-muted">When each rule was last checked</figcaption>
      <div className="relative mt-5 h-10" role="img" aria-label={`${rules.length} rules checked between ${displayDay(first)} and ${displayDay(last)}`}>
        <span className="absolute inset-x-0 top-1/2 h-px bg-line-strong" />
        {rules.map((r, i) => <a key={r.id} href={'#' + r.id} title={`${r.rule} · ${r.checked}`} aria-hidden="true" tabIndex={-1}
          className={`absolute size-3 -translate-x-1/2 rounded-full ring-2 ring-[#101013] ${DOT[r.platform]}`}
          style={{ left: `${(Date.parse(r.checked) - Date.parse(first)) / 86_400_000 / span * 100}%`, top: `${8 + (i % 3) * 9}px` }} />)}
      </div>
      <div className="mt-1 flex justify-between text-xs text-dim"><span>{displayDay(first)}</span><span>{displayDay(last)}</span></div>
    </figure>

    <PlatformRulesTable rules={rules} />

    <SectionTitle id="guidelines">App Review Guidelines snapshot</SectionTitle>
    <p className="mt-3 max-w-3xl leading-7 text-muted">The App Review persona answers from a stored copy of Apple’s guidelines: {apple.sections.length} sections, dated {apple.sourceDate} by Apple and fetched {displayDay(apple.fetchedAt.slice(0, 10))}. <a href={apple.url} target="_blank" rel="noopener" className="text-sauce underline underline-offset-4">Read the current guidelines ↗</a> · <Link href="/playbooks/app-review" className="text-sauce underline underline-offset-4">App Review playbook</Link></p>

    <SectionTitle id="faq">Frequently asked questions</SectionTitle>
    <div className="mt-4 divide-y divide-line border-y border-line">{faq.map(item => <details key={item.question} className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">{item.question}<span aria-hidden="true" className="shrink-0 text-xl text-muted group-open:rotate-45">+</span></summary>
      <p className="pb-5 pr-6 leading-7 text-muted">{item.answer}</p>
    </details>)}</div>

    <p className="mt-8 max-w-3xl text-xs leading-5 text-dim">Summaries in Sauce’s words, not quotes or legal advice. Each row links to the official page it restates and to the field note that applies it. Platforms update their documentation without notice; check the official page before you change billing or submit a build.</p>
  </main>;
}

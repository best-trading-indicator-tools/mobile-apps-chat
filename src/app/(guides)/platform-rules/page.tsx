import type { Metadata } from 'next';
import Link from '@/components/Link';
import apple from '../../../../content/policies/apple-review.json';
import { publishedArticles } from '@/lib/blog';
import { PLATFORMS, releasedRules } from '@/lib/seo/platform-rules';
import { breadcrumbs, faqPage, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle, displayDay } from '@/components/seo/PageParts';
import { PlatformRulesTable } from '@/components/seo/PlatformRulesTable';
import { RulesJourney } from '@/components/seo/RulesJourney';

const title = 'App Store, Google Play & Stripe Rules for Subscription Apps (2026 Tracker)';
const description = 'The platform rules that change subscription revenue: grace periods, billing retries, intro offers, review, testing, rollouts, trials and prices on the App Store, Google Play and Stripe. Each one links to the official page and the date it was checked.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/platform-rules' }, openGraph: { title, description, url: '/platform-rules' } };
export const instant = false;

export default async function PlatformRulesPage() {
  const rules = releasedRules(await publishedArticles());
  const checked = rules.map(r => r.checked).sort();
  const last = checked.at(-1)!;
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

    <RulesJourney rules={rules} />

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

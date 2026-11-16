import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { PERSONA_ROSTER } from '@/lib/founders';
import { publishedArticles } from '@/lib/blog';
import { publicGrowthTools } from '@/lib/growth-tools-server';
import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import { breadcrumbs, ORIGIN, organization, X_PROFILE } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, PageHeader, SectionTitle } from '@/components/seo/PageParts';
import { AssetPreviews } from '@/components/seo/PageVisuals';
import { DemoVideo } from '@/components/DemoVideo';

const title = 'GimmeTheSauce Press Kit: Facts, Logos & Boilerplate';
const description = 'Facts, boilerplate copy, logos and contact details for writing about GimmeTheSauce, the AI mentor directory for app and SaaS makers.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/press' }, openGraph: { title, description, url: '/press' } };

export const instant = false;

const BOILERPLATE = 'GimmeTheSauce is a free directory of AI mentors for app and SaaS makers. Each mentor is grounded in a founder’s or specialist’s public posts, interviews and research, with its sources listed, so makers can test a plan against several documented playbooks at once. It also publishes free growth calculators, daily field notes and a public Revenue Index, and its research is available in other AI assistants through an MCP connector and an Agent Skill. GimmeTheSauce is independent and not affiliated with the founders featured.';

const ASSETS = [
  { href: '/brand/gimmethesauce-logo.png', label: 'Logo, PNG (2172 × 724)', kind: 'logo' as const },
  { href: '/brand/gimmethesauce-icon.png', label: 'App icon, PNG (512 × 512)', kind: 'icon' as const },
  { href: '/opengraph-image.png', label: 'Social preview image (1200 × 630)', kind: 'social' as const },
  { href: '/brand/gimmethesauce-logo.webp', label: 'Logo, WebP', kind: 'alt' as const },
];

export default async function Press() {
  await connection();
  const articles = await publishedArticles();
  const tools = publicGrowthTools();
  const facts = [
    ['What it is', 'AI mentors for app and SaaS makers, grounded in public founder material'],
    ['AI mentors', String(PERSONA_ROSTER.length)],
    ['Free calculators', String(tools.length)],
    ['Field notes published', String(articles.length)],
    ['Price', 'Free, supported by sponsors'],
    ['Built by', 'David Attias'],
    ['Website', 'gimmethesauce.com'],
  ];
  return <main className="mx-auto max-w-3xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Press kit', path: '/press' }]),
      { '@type': 'WebPage', '@id': ORIGIN + '/press', name: title, description, url: ORIGIN + '/press' }]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Press kit' }]} />
    <PageHeader eyebrow="Press kit" title="Writing about GimmeTheSauce?" lede={<p>Facts, boilerplate and logos you can use. Numbers on this page update automatically.</p>} />
    <SectionTitle>Fact sheet</SectionTitle>
    <dl className="mt-5 divide-y divide-line border-y border-line">{facts.map(([k, v]) => <div key={k} className="grid grid-cols-[10rem_1fr] gap-4 py-3 text-sm"><dt className="text-dim">{k}</dt><dd>{v}</dd></div>)}</dl>
    <SectionTitle>Boilerplate</SectionTitle>
    <p className="mt-4 rounded-2xl border border-line bg-panel p-5 leading-8 text-[#d8d7d5]">{BOILERPLATE}</p>
    <SectionTitle>Logos and images</SectionTitle>
    <AssetPreviews assets={ASSETS} />
    <SectionTitle>Product demo</SectionTitle>
    <p className="mt-3 text-sm leading-6 text-muted">A 48-second scripted walkthrough of the site: a mentor cohort chat and voice calls.</p>
    <div className="mt-4"><DemoVideo describedBy={null} /></div>
    <SectionTitle>Useful links</SectionTitle>
    <ul className="mt-4 space-y-2 text-sm">
      <li><Link href="/directory" className="underline underline-offset-4 hover:text-sauce">Mentor directory</Link></li>
      <li><Link href="/revenue-index" className="underline underline-offset-4 hover:text-sauce">Revenue Index (public data)</Link></li>
      <li><Link href="/methodology" className="underline underline-offset-4 hover:text-sauce">Methodology</Link></li>
      <li><Link href="/stats" className="underline underline-offset-4 hover:text-sauce">Public usage stats</Link></li>
      <li><Link href="/connect" className="underline underline-offset-4 hover:text-sauce">MCP connector & Agent Skill</Link></li>
    </ul>
    <SectionTitle>Contact</SectionTitle>
    <p className="mt-4 leading-8 text-[#d8d7d5]">Email David Attias at <a href={`mailto:${SPONSOR_EMAIL}`} className="text-sauce underline underline-offset-4">{SPONSOR_EMAIL}</a> or reach him on <a href={X_PROFILE} rel="noopener" target="_blank" className="text-sauce underline underline-offset-4">X</a>.</p>
  </main>;
}

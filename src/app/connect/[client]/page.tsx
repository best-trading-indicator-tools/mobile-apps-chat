import type { Metadata } from 'next';
import Link from '@/components/Link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { CopyConnection } from '@/components/CopyConnection';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, FaqList, SectionTitle } from '@/components/seo/PageParts';
import { McpFlow } from '@/components/seo/PageVisuals';
import { PROMPT_EXAMPLES } from '@/lib/integrations/prompt-examples';
import { DIRECTORY_TOOLS, INTEGRATION_TOOLS } from '@/lib/integrations/tools';
import { MCP_CLIENTS, MCP_URL, getMcpClient } from '@/lib/seo/mcp-clients';
import { breadcrumbs, faqPage, ORIGIN, organization } from '@/lib/seo/site';

export function generateStaticParams() {
  return MCP_CLIENTS.map(c => ({ client: c.id }));
}

export async function generateMetadata({ params }: PageProps<'/connect/[client]'>): Promise<Metadata> {
  const c = getMcpClient((await params).client);
  if (!c) return {};
  return { title: c.title, description: c.description, alternates: { canonical: '/connect/' + c.id }, openGraph: { title: c.title, description: c.description, url: '/connect/' + c.id } };
}

function CodeBox({ label, text, copy }: { label: string; text: string; copy: string }) {
  return <div className="mt-4 rounded-2xl border border-line-strong bg-bg p-4">
    <p className="font-mono text-[11px] uppercase tracking-wider text-dim">{label}</p>
    <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-start">
      <pre className="min-w-0 flex-1 overflow-x-auto whitespace-pre-wrap font-mono text-sm text-text [overflow-wrap:anywhere]">{text}</pre>
      <CopyConnection text={text} label={copy} />
    </div>
  </div>;
}

export const instant = false;

export default async function ClientPage({ params }: PageProps<'/connect/[client]'>) {
  const c = getMcpClient((await params).client);
  if (!c) notFound();
  const tools = Object.keys(INTEGRATION_TOOLS).length + Object.keys(DIRECTORY_TOOLS).length;
  const prompts = PROMPT_EXAMPLES.filter(p => p.category !== 'data').slice(0, 4);
  const faq = [
    { question: `Is the Sauce MCP server free in ${c.name}?`, answer: `Yes. The public research server needs no account, no API key and makes no paid model calls. ${c.name} uses its own model and its own usage limits.` },
    { question: 'What data does Sauce receive?', answer: 'Only the short public topic your assistant sends to a tool, such as “paywall trial length”. Don’t send private metrics or secrets; keep them in your assistant.' },
    { question: 'Are these the real founders?', answer: 'No. Sauce returns each mentor’s public approach and sourced research. Your assistant writes the answer; the founders don’t review it.' },
  ];
  const others = MCP_CLIENTS.filter(x => x.id !== c.id);
  const url = `${ORIGIN}/connect/${c.id}`;
  return <><SiteHeader />
    <main className="mx-auto w-full max-w-3xl px-5 pb-20 pt-9 sm:px-8">
      <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Use Sauce in your AI', path: '/connect' }, { name: c.name, path: '/connect/' + c.id }]),
        { '@type': 'HowTo', '@id': url, name: `Add the Sauce MCP server to ${c.name}`, url, step: c.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })) },
        { '@type': 'SoftwareApplication', name: 'Sauce MCP server', applicationCategory: 'DeveloperApplication', operatingSystem: 'Any', url: ORIGIN + '/connect', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' } },
        faqPage(faq)]} />
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Use Sauce in your AI', href: '/connect' }, { name: c.name }]} />
      <header className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">MCP · {c.name}</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Founder mentors, <span className="font-serif font-normal italic sauce-text">inside {c.name}.</span></h1>
        <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">{c.description}</p>
        {c.note && <p className="mt-4 rounded-2xl border border-line-strong bg-panel p-4 text-sm leading-6 text-[#d8d7d5]">{c.note}{c.id === 'gemini-cli' && <> <Link href="/connect/antigravity" className="text-sauce underline underline-offset-4">Antigravity CLI setup ↗</Link></>}</p>}
      </header>

      <McpFlow client={c.name} example="Use Sauce: what trial length should my paywall test?" tools={['list_personas', 'get_persona_context', 'search_sources']} />

      <section aria-labelledby="install" className="mt-8 rounded-3xl border border-line-strong bg-panel p-5 sm:p-7">
        <h2 id="install" className="text-xl font-semibold">Install</h2>
        {c.oneClick && <a href={c.oneClick.href} className="mt-4 inline-flex min-h-12 items-center rounded-full bg-sauce px-5 font-semibold text-bg hover:bg-[#ff824d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text">{c.oneClick.label} ↗</a>}
        <ol className="mt-5 space-y-2">{c.steps.map((s, i) => <li key={s} className="flex gap-3 leading-7 text-[#d8d7d5]"><span className="font-mono text-sm leading-7 text-dim">{i + 1}.</span>{s}</li>)}</ol>
        {c.command && <CodeBox label="Command" text={c.command} copy="Copy command" />}
        {!c.command && <CodeBox label="Server URL" text={MCP_URL} copy="Copy URL" />}
        {c.config && <CodeBox label={c.config.file} text={c.config.json} copy="Copy config" />}
        <dl className="mt-5 grid grid-cols-3 gap-3 text-sm">
          <div><dt className="text-dim">Transport</dt><dd>Streamable HTTP</dd></div>
          <div><dt className="text-dim">Sign-in</dt><dd>None</dd></div>
          <div><dt className="text-dim">Tools</dt><dd><Link href="/connect/tools" className="underline underline-offset-4 hover:text-sauce">{tools} read-only</Link></dd></div>
        </dl>
      </section>

      <SectionTitle>Try these first</SectionTitle>
      <ul className="mt-4 space-y-3">{prompts.map(p => <li key={p.id} className="rounded-2xl border border-line p-4">
        <div className="flex items-start justify-between gap-4"><h3 className="font-medium">{p.label}</h3><CopyConnection text={p.text} label="Copy" /></div>
        <p className="mt-2 text-sm leading-6 text-muted">{p.text}</p>
      </li>)}</ul>
      <p className="mt-3 text-sm text-muted"><Link href="/connect#prompts" className="text-sauce underline underline-offset-4">More prompts ↗</Link></p>

      <SectionTitle>Save tests to your workspace (optional)</SectionTitle>
      <p className="mt-3 leading-7 text-[#d8d7d5]">A second, signed-in connection lets {c.name} save a planned test to your Sauce workspace and record results. It never reads your chats or keys. <Link href="/connect#ai-app" className="text-sauce underline underline-offset-4">Set it up ↗</Link></p>

      <SectionTitle>FAQ</SectionTitle>
      <FaqList items={faq} />

      <SectionTitle>Other assistants</SectionTitle>
      <ul className="mt-4 flex flex-wrap gap-2">{others.map(o => <li key={o.id}><Link href={'/connect/' + o.id} className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm text-muted hover:text-text">{o.name}</Link></li>)}</ul>
    </main>
    <SiteFooter /></>;
}

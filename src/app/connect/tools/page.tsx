import type { Metadata } from 'next';
import Link from '@/components/Link';
import { z } from 'zod';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, SectionTitle } from '@/components/seo/PageParts';
import { McpFlow } from '@/components/seo/PageVisuals';
import { DIRECTORY_TOOLS, integrationToolCatalog } from '@/lib/integrations/tools';
import { SAUCE_MCP_URL } from '@/lib/integrations/catalog';
import { breadcrumbs, ORIGIN, organization } from '@/lib/seo/site';
import { MCP_CLIENTS } from '@/lib/seo/mcp-clients';

const title = 'Sauce MCP Tools Reference: Mentors, Sources, Benchmarks and Workspace';
const description = 'Every tool the Sauce MCP server exposes, with its purpose, inputs, endpoint and whether it needs sign-in. Public research tools are free and read-only.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/connect/tools' }, openGraph: { title, description, url: '/connect/tools' } };

type Schema = { properties?: Record<string, { type?: string | string[]; enum?: unknown[]; description?: string; default?: unknown }>; required?: string[] };
type Tool = { name: string; title: string; description: string; inputSchema: Schema; readOnly: boolean; authentication: string; endpoint: string };

function Params({ schema }: { schema: Schema }) {
  const entries = Object.entries(schema.properties ?? {});
  if (!entries.length) return <p className="mt-3 text-sm text-dim">No inputs.</p>;
  return <dl className="mt-3 divide-y divide-line rounded-xl border border-line text-sm">{entries.map(([name, p]) => <div key={name} className="grid gap-1 px-3 py-2.5 sm:grid-cols-[11rem_1fr] sm:gap-4">
    <dt className="font-mono text-[13px] text-text [overflow-wrap:anywhere]">{name}{schema.required?.includes(name) && <span className="text-sauce" title="Required"> *</span>}</dt>
    <dd className="text-muted">{p.enum ? 'One of: ' + p.enum.join(', ') : [p.type].flat().filter(Boolean).join(' or ')}{p.default !== undefined && <span className="text-dim"> · default {JSON.stringify(p.default)}</span>}{p.description && <span className="block text-dim">{p.description}</span>}</dd>
  </div>)}</dl>;
}

function ToolCard({ tool }: { tool: Tool }) {
  return <li id={tool.name} className="scroll-mt-6 rounded-2xl border border-line p-5">
    <div className="flex flex-wrap items-center gap-2">
      <h3 className="font-mono text-base font-semibold">{tool.name}</h3>
      <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">{tool.readOnly ? 'Read-only' : 'Writes on request'}</span>
      {tool.authentication !== 'none' && <span className="rounded-full border border-line px-2 py-0.5 text-xs text-[#ffc3a5]">Sign-in required</span>}
    </div>
    <p className="mt-1 font-medium text-[#d8d7d5]">{tool.title}</p>
    <p className="mt-2 text-sm leading-6 text-muted">{tool.description}</p>
    <Params schema={tool.inputSchema} />
    <p className="mt-3 break-all font-mono text-xs text-dim">{tool.endpoint}</p>
  </li>;
}

export default function ToolsReference() {
  const catalog = integrationToolCatalog() as Tool[];
  const directory: Tool[] = Object.entries(DIRECTORY_TOOLS).map(([name, t]) => ({ name, title: t.title, description: t.description, inputSchema: z.toJSONSchema(t.schema) as Schema, readOnly: true, authentication: 'none', endpoint: `${SAUCE_MCP_URL}/directory` }));
  const groups = [
    { id: 'public', name: 'Public research', body: 'Free, read-only and without sign-in. These are the tools most assistants use.', tools: catalog.filter(t => t.authentication === 'none') },
    { id: 'workspace', name: 'Workspace (signed in)', body: 'A separate OAuth connection. Each write runs only when you ask and confirm.', tools: catalog.filter(t => t.authentication !== 'none') },
    { id: 'directory', name: 'Directory package', body: 'A minimal public subset for MCP directories and registries.', tools: directory },
  ];
  return <><SiteHeader />
    <main className="mx-auto w-full max-w-3xl px-5 pb-20 pt-9 sm:px-8">
      <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Use Sauce in your AI', path: '/connect' }, { name: 'Tools', path: '/connect/tools' }]),
        { '@type': 'TechArticle', '@id': ORIGIN + '/connect/tools', headline: title, description, url: ORIGIN + '/connect/tools' }]} />
      <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Use Sauce in your AI', href: '/connect' }, { name: 'Tools' }]} />
      <header className="mt-6">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">MCP reference</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Every Sauce tool</h1>
        <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">The server at <code className="text-base text-text">{SAUCE_MCP_URL}</code> exposes {catalog.length + directory.length} tools. Your assistant calls them; its own model writes the answer.</p>
        <p className="mt-3 text-sm text-muted">Machine-readable: <a href="/.well-known/mcp/server-card.json" className="underline underline-offset-4 hover:text-text">server card</a> · <a href="/api/integrations/skill?format=markdown" className="underline underline-offset-4 hover:text-text">Agent Skill</a> · <a href="/llms.txt" className="underline underline-offset-4 hover:text-text">llms.txt</a></p>
      </header>
      <McpFlow client="Your assistant" example="Use Sauce: what trial length should my paywall test?" tools={['list_personas', 'get_persona_context', 'search_sources']} />
      <nav aria-label="Install guides" className="mt-6 flex flex-wrap gap-2">{MCP_CLIENTS.map(c => <Link key={c.id} href={'/connect/' + c.id} className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-sm text-muted hover:text-text">Install in {c.name}</Link>)}</nav>
      {groups.map(g => <section key={g.id} aria-labelledby={g.id}>
        <SectionTitle id={g.id}>{g.name}</SectionTitle>
        <p className="mt-2 text-sm leading-6 text-muted">{g.body}</p>
        <ul className="mt-5 space-y-4">{g.tools.map(t => <ToolCard key={g.id + t.name} tool={t} />)}</ul>
      </section>)}
    </main>
    <SiteFooter /></>;
}

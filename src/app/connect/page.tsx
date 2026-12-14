import type { Metadata } from 'next';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import Link from '@/components/Link';
import { ProviderConnectionSetup } from '@/components/ProviderConnectionSetup';
import { CopyConnection } from '@/components/CopyConnection';
import { ConnectDemoVideo } from '@/components/ConnectDemoVideo';
import { AssistantSetup } from '@/components/AssistantSetup';
import { ConnectionPromptLibrary, DataPromptList } from '@/components/ConnectionPromptLibrary';
import { APP_CONTEXT_TEMPLATE, DATA_SOURCES, PROMPT_CATEGORIES, PROMPT_EXAMPLES } from '@/lib/integrations/prompt-examples';
import { getFounder } from '@/lib/founders';
import { SAUCE_MCP_URL } from '@/lib/integrations/catalog';
import { MCP_CLIENTS } from '@/lib/seo/mcp-clients';

export const metadata: Metadata = { title: 'Use Sauce in your AI', description: 'Connect Sauce founder mentors and sourced research to your AI assistant with MCP or an Agent Skill.' };
export default function ConnectPage() {
  const examples = PROMPT_EXAMPLES.map(example => ({ ...example, people: example.mentors.flatMap(slug => {
    const person = getFounder(slug);
    return person ? [{ slug: person.slug, name: person.name, avatar: person.avatar, accent: person.accent }] : [];
  }) }));
  // Keep data prompts together, before the connection setup cards.
  const dataExamples = examples.filter(example => example.category === 'data');
  const libraryExamples = examples.filter(example => example.category !== 'data');
  const libraryCategories = PROMPT_CATEGORIES.filter(category => category.id !== 'data');
  return <><SiteHeader /><div className="mx-auto w-full max-w-5xl px-5 pb-16 sm:px-8">
    <main>
      <div className="max-w-2xl pb-10 pt-10 sm:pb-14 sm:pt-16">
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-sauce">Bring your own assistant</p>
        <h1 className="text-[44px] font-semibold leading-[1.06] tracking-tight sm:text-6xl">Same mentors.<br />Your favorite <span className="font-serif font-normal italic sauce-text">AI.</span></h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">Pair the AI on your computer to chat here, or bring Sauce’s mentor research into your favorite assistant.</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted"><span>↗ Shared research library</span><span>✓ No Sauce API key</span><span>◎ Your choice of model</span></div>
      </div>

      <div id="computer" className="mb-6 grid scroll-mt-8 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:gap-10">
        <ProviderConnectionSetup demo={false} />
        <div className="mx-auto w-full max-w-[440px] lg:sticky lg:top-6 lg:mt-12"><ConnectDemoVideo /></div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <section id="ai-app" aria-labelledby="mcp-heading" className="rounded-3xl border border-[#684632] bg-panel p-6 sm:p-7">
          <div className="flex items-center justify-between"><span className="font-mono text-xs text-dim">01 / CONNECT</span><span className="rounded-full bg-sauce-soft px-3 py-1 text-[10px] uppercase tracking-wider text-sauce">MCP</span></div>
          <h2 id="mcp-heading" className="mt-6 text-2xl font-semibold tracking-tight">One URL. All the sauce.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">Add a remote MCP server in your assistant’s tools or connectors settings.</p>
          <div className="mt-5 rounded-2xl border border-line-strong bg-bg p-4">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-dim">Server URL</p>
            <code className="block break-all text-sm text-text">{SAUCE_MCP_URL}</code>
            <div className="mt-4"><CopyConnection text={SAUCE_MCP_URL} label="Copy MCP URL" /></div>
          </div>
          <AssistantSetup />
          <dl className="mt-5 space-y-2 text-xs"><div className="flex justify-between gap-3"><dt className="text-dim">Transport</dt><dd>Streamable HTTP</dd></div><div className="flex justify-between gap-3"><dt className="text-dim">Authentication</dt><dd>None</dd></div></dl>
          <p className="mt-5 text-xs leading-relaxed text-muted">Save the connection, enable its tools, then ask your assistant to use Sauce. Availability depends on your AI app’s connector support.</p>
          <a href="https://mcprush.com/to/gimmethesauce-mcp?ref=badge" target="_blank" rel="noopener noreferrer" className="mt-5 block w-full max-w-[380px] rounded-xl opacity-90 transition-opacity hover:opacity-100" aria-label="Independent mcprush grade for the GimmeTheSauce MCP server">
            {/* eslint-disable-next-line @next/next/no-img-element -- third-party badge that updates itself */}
            <img src="https://mcprush.com/badge/gimmethesauce-mcp/card.svg" alt="GimmeTheSauce MCP server: tool-list grade A on mcprush" width={380} height={200} loading="lazy" className="h-auto w-full" />
          </a>
        </section>
        <section aria-labelledby="skill-heading" className="rounded-3xl border border-line-strong bg-panel p-6 sm:p-7">
          <div className="flex items-center justify-between"><span className="font-mono text-xs text-dim">02 / INSTALL</span><span className="rounded-full border border-line px-3 py-1 text-[10px] uppercase tracking-wider text-muted bg-panel">Agent Skill</span></div>
          <h2 id="skill-heading" className="mt-6 text-2xl font-semibold tracking-tight">A mentor workflow to keep.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">The skill teaches your assistant how to pick mentors, use their research, preserve their voice and give feedback worth acting on.</p>
          <a href="/api/integrations/skill" download="sauce-mentors.zip" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-[#e6e6e5]">Download skill ↓</a>
          <p className="mt-5 text-sm leading-relaxed text-muted">Upload the ZIP in a skills-enabled app, or extract <code className="text-xs text-text">sauce-mentors</code> into your coding assistant’s skills directory.</p>
          <p className="mt-3 text-xs leading-relaxed text-dim">Uses the MCP connection when available. Includes an HTTP fallback for assistants with web tools or Node.js 18+. Research is fetched when needed, so the download doesn’t freeze a copy of the library.</p>
          <p className="mt-3 text-xs leading-relaxed text-muted">The skill checks current capabilities when a new session starts. New research is available through the connection; download the skill again when its workflow changes.</p>
          <div className="mt-5 text-xs text-muted"><a href="/api/integrations/skill?format=markdown" className="underline underline-offset-4 hover:text-text">Read the skill ↗</a></div>
        </section>
      </div>

      <nav aria-label="Install guides" className="mt-6 flex flex-wrap items-center gap-2 text-sm">
        <span className="me-1 text-dim">Step-by-step:</span>
        {MCP_CLIENTS.map(c => <Link key={c.id} href={'/connect/' + c.id} className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-muted hover:border-line-strong hover:text-text">{c.name}</Link>)}
        <Link href="/connect/tools" className="inline-flex min-h-10 items-center rounded-full border border-line px-3.5 text-muted hover:border-line-strong hover:text-text">All MCP tools</Link>
      </nav>

      <section className="mt-8 rounded-3xl border border-line-strong bg-panel p-6 sm:p-7" aria-labelledby="save-heading">
        <p className="font-mono text-xs text-sauce">OPTIONAL / SAVE YOUR NEXT TEST</p>
        <h2 id="save-heading" className="mt-4 text-2xl font-semibold">Turn the advice into a test you can follow.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Add the workspace connector, sign in with your Sauce email, and approve access. Ask your assistant to save a selected experiment. It returns a link to your test, where you can add results and compare before/after pictures.</p>
        <code className="mt-5 block break-all text-sm">https://gimmethesauce.com/mcp/workspace</code>
        <div className="mt-4 flex flex-wrap items-center gap-5"><CopyConnection text="https://gimmethesauce.com/mcp/workspace" label="Copy workspace URL" /><Link href="/workspace" className="text-sm underline underline-offset-4">Open my workspace ↗</Link></div>
        <p className="mt-4 text-xs leading-relaxed text-muted">This connection can list product names and save selected planned tests. Private notes, pictures, website chats and provider keys stay unavailable to it. Public research above works without an account.</p>
      </section>

      <section id="prompts" className="mt-16 scroll-mt-8" aria-labelledby="try-heading">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-sauce">03 / Ask</p>
        <h2 id="try-heading" className="text-3xl font-semibold tracking-tight">Start with something <span className="font-serif font-normal italic sauce-text">real.</span></h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{examples.length} ways to put your mentors to work. Go deep with one, compare two, or give three mentors a different job. Copy a prompt into your connected assistant and make it yours.</p>
        <ConnectionPromptLibrary examples={libraryExamples} categories={libraryCategories} />
        <h3 className="mt-12 text-xl font-semibold tracking-tight">Prompts that use your data</h3>
        <DataPromptList examples={dataExamples} />
      </section>

      <section id="your-data" className="mt-16 scroll-mt-8" aria-labelledby="data-heading">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-sauce">04 / Add your numbers</p>
        <h2 id="data-heading" className="text-3xl font-semibold tracking-tight">Mentors who read your <span className="font-serif font-normal italic sauce-text">real numbers.</span></h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">Connect your revenue, analytics, store, ad or creator data in the same assistant. Your assistant reads the figures and your Sauce mentors interpret them. The numbers stay in your assistant: Sauce only receives a short topic.</p>
        <ul aria-label="Data you can connect" className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:[&>li:last-child:nth-child(odd)]:col-span-2 lg:[&>li:last-child:nth-child(odd)]:col-span-1">
          {DATA_SOURCES.map(source => <li key={source.id} className="flex flex-col rounded-2xl border border-line-strong bg-panel p-5">
            <p className="flex items-center justify-between gap-3"><span className="text-sm font-semibold">{source.label}</span><span className={`rounded-full px-2.5 py-1 text-[10px] ${source.links.length ? 'bg-sauce-soft text-sauce' : 'border border-line text-dim'}`}>{source.status}</span></p>
            <p className="mt-3 flex-1 text-xs leading-relaxed text-muted">{source.gives}</p>
            {'caution' in source && <p className="mt-4 text-xs leading-relaxed text-dim">{source.caution}</p>}
            {source.links.length ? <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-xs">{source.links.map(link => <a key={link.name} href={link.url} target="_blank" rel="noreferrer" className="text-text underline underline-offset-4 hover:text-sauce">{link.name} ↗</a>)}</p> : null}
          </li>)}
        </ul>
        <div className="mt-6 grid gap-6 rounded-3xl border border-[#684632] bg-panel p-6 sm:p-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h3 className="text-xl font-semibold tracking-tight">Give your mentors the context once.</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">Fill in this product card and save it in your assistant’s project or custom instructions. Every Sauce answer then starts from your app or SaaS, your goal and the tools you connected.</p>
            <div className="mt-5"><CopyConnection text={APP_CONTEXT_TEMPLATE} label="Copy product card" /></div>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap rounded-2xl border border-line-strong bg-bg p-4 text-xs leading-relaxed text-muted">{APP_CONTEXT_TEMPLATE}</pre>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-dim">Sauce isn’t affiliated with these providers. You connect them in your own assistant, with their permissions, terms and data policies. Use read-only access where the provider offers it.</p>
      </section>

      <section className="mt-12 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
        <div><h2 className="text-sm font-semibold">What comes with you</h2><p className="mt-3 text-sm leading-relaxed text-muted">The mentor directory, each mentor’s public approach, sourced examples and eight conversation modes. Apple guidelines are checked on request. Relevant paywall benchmarks support the selected mentor’s perspective.</p></div>
        <div><h2 className="text-sm font-semibold">What stays in your browser</h2><p className="mt-3 text-sm leading-relaxed text-muted">Your Sauce chats and API keys stay on this device. Signed-in products and tests can sync to your account, but the assistant connection cannot read their private contents. Add the context you want to share in your AI app; its own media tools, usage limits and data policies apply.</p></div>
      </section>
      <p className="mt-8 text-xs leading-relaxed text-dim">Sauce’s connection is free and makes no paid model calls. Your AI provider’s charges still apply. The MCP and skill return public research, not messages from the actual founders. Hosting providers may retain request metadata.</p>
      <p className="mt-3 text-xs leading-relaxed text-dim">Your assistant may show one small, clearly labeled sponsored footer per conversation, separate from mentor advice. The host controls display and frequency. Sponsor messages never imply a founder endorsement. <Link href="/advertise" className="underline underline-offset-4 hover:text-muted">About sponsorships ↗</Link></p>
    </main>
    <p className="mt-12 border-t border-line pt-6 text-xs text-dim">Built for MCP and <a href="https://agentskills.io/specification" className="underline underline-offset-4 hover:text-muted">Agent Skills</a>. <a href="/directory#mentors" className="ml-3 underline underline-offset-4 hover:text-muted">Mentor directory ↗</a></p>
  </div><SiteFooter /></>;
}

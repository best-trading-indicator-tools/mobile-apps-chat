import type { Metadata } from 'next';
import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { CopyConnection } from '@/components/CopyConnection';
import { Avatar } from '@/components/Avatar';
import { getFounder } from '@/lib/founders';
import { SAUCE_MCP_URL } from '@/lib/integrations/catalog';

export const metadata: Metadata = { title: 'Use Sauce in your AI', description: 'Connect Sauce founder mentors and sourced research to your AI assistant with MCP or an Agent Skill.' };
const examples: { label: string; text: string; mentors: string[]; icon?: string }[] = [
  { label: 'Find your mentors', icon: '✦', mentors: [], text: 'Use Sauce to find three relevant mentors for my app idea. Help me decide whose perspective I need.' },
  { label: 'Creator strategy', mentors: ['julia-pintar', 'marc-louvion'], text: 'Ask Julia Pintar and Marc Louvion to review my creator strategy. Give me their distinct perspectives and sourced examples.' },
  { label: 'Indie Shark Tank', mentors: ['david-park', 'matt-gittleson'], text: 'Build my indie-hacker Shark Tank: start with three relevant mentors, then add David Park and Matt Gittleson to challenge the growth plan.' },
  { label: 'Onboarding roast', icon: '🌶️', mentors: [], text: 'Review these onboarding screenshots with Sauce in Roast mode. Tell me what to keep and only change what the evidence supports.' },
];

// Named mentors read as the point of the prompt, so they get full contrast.
function PromptText({ text, names }: { text: string; names: string[] }) {
  const pattern = names.length ? new RegExp(`(${[...names, 'Roast mode'].join('|')})`) : /(Roast mode)/;
  return <>{text.split(pattern).map((part, index) => index % 2 ? <span key={index} className="font-medium text-text">{part}</span> : part)}</>;
}

export default function ConnectPage() {
  return <div className="mx-auto w-full max-w-5xl px-5 pb-16 sm:px-8">
    <header className="flex items-center justify-between py-7">
      <Link href="/" aria-label="Sauce home" className="shrink-0"><SauceLogo /></Link>
      <Link href="/start" className="text-sm text-muted hover:text-text">Open Sauce ↗</Link>
    </header>
    <main>
      <div className="max-w-2xl pb-10 pt-10 sm:pb-14 sm:pt-16">
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-sauce">Bring your own assistant</p>
        <h1 className="text-[44px] font-semibold leading-[1.06] tracking-tight sm:text-6xl">Same mentors.<br />Your favorite <span className="font-serif font-normal italic sauce-text">AI.</span></h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">Take Sauce’s founder research, expert perspectives and honest feedback into the assistant you already use. Your model does the talking.</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted"><span>↗ Shared research library</span><span>✓ No Sauce API key</span><span>◎ Your choice of model</span></div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <section aria-labelledby="mcp-heading" className="rounded-3xl border border-[#684632] bg-panel p-6 sm:p-7">
          <div className="flex items-center justify-between"><span className="font-mono text-xs text-dim">01 / CONNECT</span><span className="rounded-full bg-sauce-soft px-3 py-1 text-[10px] uppercase tracking-wider text-sauce">MCP</span></div>
          <h2 id="mcp-heading" className="mt-6 text-2xl font-semibold tracking-tight">One URL. All the sauce.</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">Add a remote MCP server in your assistant’s tools or connectors settings.</p>
          <div className="mt-5 rounded-2xl border border-line-strong bg-bg p-4">
            <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-dim">Server URL</p>
            <code className="block break-all text-sm text-text">{SAUCE_MCP_URL}</code>
            <div className="mt-4"><CopyConnection text={SAUCE_MCP_URL} label="Copy MCP URL" /></div>
          </div>
          <dl className="mt-5 space-y-2 text-xs"><div className="flex justify-between gap-3"><dt className="text-dim">Transport</dt><dd>Streamable HTTP</dd></div><div className="flex justify-between gap-3"><dt className="text-dim">Authentication</dt><dd>None</dd></div></dl>
          <p className="mt-5 text-xs leading-relaxed text-muted">Save the connection, enable its tools, then ask your assistant to use Sauce. Availability depends on your AI app’s connector support.</p>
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

      <section className="mt-16" aria-labelledby="try-heading">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-sauce">03 / Ask</p>
        <h2 id="try-heading" className="text-3xl font-semibold tracking-tight">Start with something <span className="font-serif font-normal italic sauce-text">real.</span></h2>
        <p className="mt-3 text-sm text-muted">Paste one into your connected assistant, then add your context.</p>
        <ul className="mt-7 grid gap-4 sm:grid-cols-2">{examples.map(example => {
          const mentors = example.mentors.map(slug => getFounder(slug)).filter(founder => founder !== undefined);
          return <li key={example.label} className="flex flex-col rounded-3xl border border-line-strong bg-panel p-6 transition-colors hover:border-[#684632]">
            <div className="flex items-center gap-3">
              {mentors.length ? <span className="flex -space-x-2">{mentors.map(founder => <Avatar key={founder.slug} src={founder.avatar} name={founder.name} size={34} accent={founder.accent} ring />)}</span>
                : <span aria-hidden="true" className="grid h-[34px] w-[34px] place-items-center rounded-full border border-[#684632] bg-sauce-soft text-sm text-sauce">{example.icon}</span>}
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-dim">{example.label}</span>
            </div>
            <p className="mt-5 flex-1 text-[15px] leading-relaxed text-muted">
              <span aria-hidden="true" className="mr-1 font-serif text-2xl leading-none text-sauce">“</span><PromptText text={example.text} names={mentors.map(founder => founder.name)} />
            </p>
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4">
              <span className="text-xs text-dim">Claude · ChatGPT · Cursor</span>
              <CopyConnection text={example.text} label="Copy prompt" />
            </div>
          </li>;
        })}</ul>
      </section>

      <section className="mt-12 grid gap-8 border-t border-line pt-8 sm:grid-cols-2">
        <div><h2 className="text-sm font-semibold">What comes with you</h2><p className="mt-3 text-sm leading-relaxed text-muted">The persona directory, sourced examples, writing styles and eight modes. Apple guidelines are checked on request. Relevant paywall benchmarks support the selected mentor’s perspective.</p></div>
        <div><h2 className="text-sm font-semibold">What stays in your browser</h2><p className="mt-3 text-sm leading-relaxed text-muted">Your Sauce chats, API keys and saved app profiles. They aren’t synced to the connection. Add the context you want to share in your AI app; its own media tools, usage limits and data policies apply.</p></div>
      </section>
      <p className="mt-8 text-xs leading-relaxed text-dim">Sauce’s connection is free and makes no paid model calls. Your AI provider’s charges still apply. The MCP and skill return public research, not messages from the actual founders. Hosting providers may retain request metadata.</p>
    </main>
    <footer className="mt-12 border-t border-line pt-6 text-xs text-dim">Built for MCP and <a href="https://agentskills.io/specification" className="underline underline-offset-4 hover:text-muted">Agent Skills</a>. <a href="/api/integrations" className="ml-3 underline underline-offset-4 hover:text-muted">Public directory ↗</a></footer>
  </div>;
}

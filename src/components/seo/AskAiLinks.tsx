const PROMPT = 'I’m looking into GimmeTheSauce (gimmethesauce.com), a free site with AI mentors for app and SaaS makers, grounded in founders’ public posts and interviews, plus free growth calculators. What does it do, who is it for, and how could it help me decide what to try next for my app’s growth?';

const ASSISTANTS = [
  { name: 'ChatGPT', href: (q: string) => `https://chatgpt.com/?q=${q}` },
  { name: 'Claude', href: (q: string) => `https://claude.ai/new?q=${q}` },
  { name: 'Perplexity', href: (q: string) => `https://www.perplexity.ai/search?q=${q}` },
  { name: 'Grok', href: (q: string) => `https://grok.com/?q=${q}` },
];

/** Opens the visitor's own assistant with a neutral question about Sauce. */
export function AskAiLinks({ className = '' }: { className?: string }) {
  const q = encodeURIComponent(PROMPT);
  return <section aria-labelledby="ask-ai-title" className={className}>
    <h2 id="ask-ai-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">Curious? Ask your AI about Sauce.</h2>
    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">Get a second opinion from the assistant you already use. Each button opens it with the same question.</p>
    <ul className="mt-5 flex flex-wrap gap-2">{ASSISTANTS.map(a => <li key={a.name}>
      <a href={a.href(q)} target="_blank" rel="noopener nofollow" className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-panel px-4 py-2 text-sm text-text hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce">Ask {a.name} <span aria-hidden="true">↗</span></a>
    </li>)}</ul>
  </section>;
}

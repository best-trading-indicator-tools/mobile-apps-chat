import type { Metadata } from 'next';
import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';

export const metadata: Metadata = { title: 'How GimmeTheSauce handles your API key', description: 'Where your API key goes, what is never stored, and how to limit the risk with a dedicated key and a spending cap.' };

const steps = [
  { label: 'Your browser', detail: 'Holds the key in tab memory only. Cleared when you reload or close the tab.' },
  { label: 'GimmeTheSauce server', detail: 'Adds the mentor’s research to your question and forwards it over HTTPS. Never saves the key, never logs request contents.' },
  { label: 'Your AI provider', detail: 'Claude, OpenAI, DeepSeek, Gemini or Grok answers and bills your account at its own rates.' },
];
const stored = [
  ['Your API key', 'Tab memory only. Not in storage, cookies, our database or logs.'],
  ['Chat history (text)', 'Your browser only. Delete a chat and it is gone.'],
  ['Screenshots, video frames, transcripts', 'Memory only, sent for analysis, cleared when you leave or reload.'],
  ['Our hosting logs (Vercel)', 'Request metadata such as time and status. Not your key or your messages.'],
];

export default function TrustPage() {
  return <div className="mx-auto w-full max-w-4xl px-5 pb-16 sm:px-8">
    <header className="flex items-center justify-between py-7">
      <Link href="/" aria-label="GimmeTheSauce home" className="shrink-0"><SauceLogo /></Link>
      <Link href="/start" className="text-sm text-muted hover:text-text">Open GimmeTheSauce ↗</Link>
    </header>
    <main>
      <div className="max-w-2xl pb-10 pt-10 sm:pt-16">
        <p className="mb-5 font-mono text-[11px] uppercase tracking-[0.18em] text-sauce">Your key, your control</p>
        <h1 className="text-[40px] font-semibold leading-[1.06] tracking-tight sm:text-6xl">How we handle your <span className="font-serif font-normal italic sauce-text">API key.</span></h1>
        <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">GimmeTheSauce is free. You bring your own AI key and pay your provider directly. Here is exactly where that key goes, and how to make sure it can never cost you more than you decide.</p>
      </div>

      <section aria-labelledby="flow" className="rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="flow" className="text-2xl font-semibold tracking-tight">Where your key goes</h2>
        <ol className="mt-6 grid gap-3 md:grid-cols-3">
          {steps.map((step, i) => <li key={step.label} className="rounded-2xl border border-line-strong bg-bg p-5">
            <p className="font-mono text-[11px] text-dim">0{i + 1}{i < steps.length - 1 ? ' →' : ''}</p>
            <p className="mt-2 font-semibold">{step.label}</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">{step.detail}</p>
          </li>)}
        </ol>
      </section>

      <section aria-labelledby="safest" className="mt-5 rounded-3xl border border-sauce bg-sauce-soft p-6 sm:p-8">
        <h2 id="safest" className="text-2xl font-semibold tracking-tight">The safest setup: you don’t have to trust us</h2>
        <ol className="mt-5 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed">
          <li><span className="font-semibold">Create a key just for GimmeTheSauce.</span> Never reuse your main production key.</li>
          <li><span className="font-semibold">Give it a small spending limit,</span> for example $5 a month. OpenAI project budgets and Anthropic workspace limits both do this.</li>
          <li><span className="font-semibold">Revoke it whenever you want</span> from your provider’s dashboard. It stops working instantly.</li>
        </ol>
        <p className="mt-4 text-sm text-muted">Even in the worst case, a limited key can only spend what you allowed.</p>
      </section>

      <section aria-labelledby="stored" className="mt-5 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="stored" className="text-2xl font-semibold tracking-tight">What is stored, and where</h2>
        <dl className="mt-5 divide-y divide-line">
          {stored.map(([what, where]) => <div key={what} className="grid gap-1 py-3 sm:grid-cols-[1fr_2fr] sm:gap-6">
            <dt className="font-medium">{what}</dt><dd className="text-sm leading-relaxed text-muted">{where}</dd>
          </div>)}
        </dl>
        <p className="mt-5 text-sm leading-relaxed text-muted">Two features use our own keys, never yours: your free first roast runs on OpenAI through GimmeTheSauce’s key, and mentor-knowledge search sends a short excerpt of your question to OpenAI to find relevant research. You can turn search off in Settings.</p>
      </section>

      <section aria-labelledby="who" className="mt-5 rounded-3xl border border-line bg-panel p-6 sm:p-8">
        <h2 id="who" className="text-2xl font-semibold tracking-tight">Who is behind it</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">GimmeTheSauce is built by David Attias. Questions or concerns about your data? Ask me directly on X: <a href="https://x.com/david_attisaas" target="_blank" rel="noreferrer" className="text-text underline underline-offset-4">@david_attisaas ↗</a></p>
      </section>
    </main>
  </div>;
}

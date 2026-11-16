import type { Metadata } from 'next';
import Link from 'next/link';
import { FREE_REPLIES_PER_DAY } from '@/lib/free-allowance';
import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import { breadcrumbs, faqPage, ORIGIN, organization } from '@/lib/seo/site';
import { JsonLd } from '@/components/seo/JsonLd';
import { Breadcrumb, FaqList, SectionTitle } from '@/components/seo/PageParts';

const title = 'Security & Privacy: Free to Use, Your API Key Stays Yours';
const description = 'GimmeTheSauce is free. Your API key is saved only in your browser, used only to call your AI provider and never written to our database, cookies or logs. What we store, what we don’t, and how to check.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/security' }, openGraph: { title, description, url: '/security' } };

const PROMISES = [
  { title: 'Free to use', body: `No subscription and no card. Start with ${FREE_REPLIES_PER_DAY} free replies a day, no key needed. If you connect your own AI key, your provider bills you directly. Sauce never charges you.` },
  { title: 'Your key stays in your browser', body: 'It is saved in this browser only, sent over HTTPS with each request and used to call your provider. It is never written to our database, to cookies or to our application logs.' },
  { title: 'Your chats stay on your device', body: 'Conversations are saved in your browser. Nothing goes to our database unless you sign in and choose to sync a chat.' },
  { title: 'Or use no key at all', body: 'Use the free replies, your existing ChatGPT or Claude subscription through the connector, or the MCP research connector inside your own assistant.' },
];

const FLOW = [
  { step: '1', where: 'Your browser', what: 'Keeps your key in its own storage entry, apart from your settings and chat history, until you remove it.' },
  { step: '2', where: 'Sauce’s server', what: 'Receives the key over HTTPS in the request header, uses it to call your provider, and keeps it only in memory while the request runs. It is never saved.' },
  { step: '3', where: 'Your AI provider', what: 'OpenAI, Anthropic or another provider you chose answers and bills your account. Their own retention and spending policies apply.' },
];

const STORAGE = [
  { label: 'Never stored by Sauce', tone: 'text-[#9fe0c7]', items: ['Your API keys', 'Card details: users never pay, and advertiser payments go through Stripe', 'Call audio: voice replies are streamed, not saved as files', 'Your original videos: processed on your device'] },
  { label: 'Only in your browser', tone: 'text-text', items: ['Your API key', 'Chat history and drafts', 'Settings and preferences'] },
  { label: 'On our servers, only if you choose', tone: 'text-[#ffc3a5]', items: ['Your account, if you sign in with Google or an email link', 'Chats you choose to sync', 'Product profiles and test records you save', 'Test pictures you explicitly save'] },
  { label: 'Counted anonymously', tone: 'text-muted', items: ['Page visits and chat starts, with cookieless analytics', 'Never your message text, chat IDs or keys'] },
];

const PROTECTIONS = [
  ['Locked destinations', 'Requests can only go to the official HTTPS address of your provider. Other addresses and redirects are refused, so a key cannot be rerouted.'],
  ['Kept out of prompts and URLs', 'Your key travels in an authentication header. It is never added to a prompt, a link or a mentor’s context.'],
  ['No request logging', 'Provider SDK logging is switched off, and errors shown to you are generic, so key details are not echoed back.'],
  ['Blocked from other sites', 'The endpoints that accept a key refuse requests coming from other websites, and their responses are never cached.'],
];

const CONTROLS = [
  'Remove your key at any time in Settings. It is deleted from this browser immediately.',
  'Use a dedicated key for Sauce, so you can revoke it at your provider without touching anything else.',
  'Set a monthly spending limit with your provider. Your key is only used for your own chats: replies, chat titles and web lookup if you turn it on.',
  'Clear your local chat history, or sign out, whenever you want.',
];

const FAQ = [
  { question: 'Is GimmeTheSauce free?', answer: `Yes. There is no subscription and you never pay Sauce. You get ${FREE_REPLIES_PER_DAY} free replies a day with no key, while the shared daily allowance lasts. With your own AI key, your provider bills you directly for what you use. Sponsors support the site.` },
  { question: 'Do you store my API key?', answer: 'No. Your key is saved only in your browser. Our server receives it with each request, uses it to call your provider and keeps it only in memory while that request runs. It is never written to our database, to cookies or to our application logs.' },
  { question: 'Can anyone else use my key?', answer: 'Sauce only uses it for your own chats (replies, chat titles and optional web lookup), and only with the provider you chose. Anyone with access to your browser profile could use a saved key, so remove it on a shared computer and use a dedicated key with a spending limit.' },
  { question: 'Do you store my conversations?', answer: 'Not unless you choose to. Chats are saved in your browser. If you sign in and sync a chat, a private copy is stored in your account. Your AI provider receives the messages it answers, under its own policies.' },
  { question: 'Can I use Sauce without an API key?', answer: `Yes, in three ways: ${FREE_REPLIES_PER_DAY} free replies a day, your existing ChatGPT or Claude subscription through the Sauce connector on your computer, or the free MCP research connector inside your own assistant.` },
  { question: 'Has this been audited?', answer: 'The key handling was reviewed and is covered by automated security tests, but it was not an independent audit. The technical details and the limits of that review are published on our API key page.' },
  { question: 'How do I report a security issue?', answer: `Email ${SPONSOR_EMAIL} with what you found and how to reproduce it. Please don’t include a real API key.` },
];

export default function Security() {
  return <main className="mx-auto max-w-4xl px-5 pb-20 pt-9 sm:px-8">
    <JsonLd nodes={[organization, breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Security', path: '/security' }]),
      { '@type': 'WebPage', '@id': ORIGIN + '/security', name: title, description, url: ORIGIN + '/security' }, faqPage(FAQ)]} />
    <Breadcrumb items={[{ name: 'Home', href: '/' }, { name: 'Security' }]} />

    <header className="mt-6 max-w-3xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Security & privacy</p>
      <h1 className="mt-3 text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Free to use.<br />Your key <span className="font-serif font-normal italic sauce-text">stays yours.</span></h1>
      <p className="mt-5 text-lg leading-8 text-[#d8d7d5]">Sauce is a free tool. You can use it without any key. If you add your own, it is saved in your browser, used only to reach your AI provider, and never written to our database or logs.</p>
    </header>

    <ul className="mt-10 grid gap-4 sm:grid-cols-2">{PROMISES.map(p => <li key={p.title} className="rounded-2xl border border-line-strong bg-panel p-6">
      <span aria-hidden="true" className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#1f3a31] text-[#9fe0c7]"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
      <h2 className="mt-4 text-lg font-semibold">{p.title}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">{p.body}</p>
    </li>)}</ul>

    <SectionTitle>What happens to your key</SectionTitle>
    <ol className="mt-6 grid gap-3 md:grid-cols-3">{FLOW.map((f, i) => <li key={f.step} className="relative rounded-2xl border border-line p-5">
      <span className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">Step {f.step}</span>
      <h3 className="mt-2 font-semibold">{f.where}</h3>
      <p className="mt-2 text-sm leading-6 text-muted">{f.what}</p>
      {i < FLOW.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-bg text-xs text-muted md:flex">→</span>}
    </li>)}</ol>

    <SectionTitle>What we store, and what we don’t</SectionTitle>
    <div className="mt-6 grid gap-4 sm:grid-cols-2">{STORAGE.map(group => <section key={group.label} className="rounded-2xl border border-line p-5">
      <h3 className={`text-sm font-semibold ${group.tone}`}>{group.label}</h3>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-[#d8d7d5]">{group.items.map(item => <li key={item} className="flex gap-2"><span aria-hidden="true" className="text-dim">·</span>{item}</li>)}</ul>
    </section>)}</div>

    <SectionTitle>Protections built in</SectionTitle>
    <dl className="mt-6 divide-y divide-line border-y border-line">{PROTECTIONS.map(([k, v]) => <div key={k} className="grid gap-1 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6"><dt className="font-medium">{k}</dt><dd className="text-sm leading-6 text-muted">{v}</dd></div>)}</dl>

    <SectionTitle>You stay in control</SectionTitle>
    <ul className="mt-5 space-y-3">{CONTROLS.map(c => <li key={c} className="flex gap-3 leading-7 text-[#d8d7d5]"><span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sauce" />{c}</li>)}</ul>

    <SectionTitle>What we can’t promise</SectionTitle>
    <div className="mt-4 rounded-2xl border border-line bg-panel p-6 text-sm leading-7 text-muted">
      <p>We’d rather be precise than reassuring. Because our server forwards your requests, it necessarily receives your key while each request runs, so you are trusting Sauce and its hosting during that moment. Our key handling was reviewed and is covered by automated security tests, but it has not been independently audited. Your AI provider keeps its own records under its own policies.</p>
      <p className="mt-3">If you’d rather not share a key at all, use the free replies, your own ChatGPT or Claude subscription, or the MCP connector. <Link href="/trust" className="text-text underline underline-offset-4">Read the full technical details ↗</Link></p>
    </div>

    <SectionTitle id="report">Report a security issue</SectionTitle>
    <p className="mt-4 leading-7 text-[#d8d7d5]">Found something that looks wrong? Email <a href={`mailto:${SPONSOR_EMAIL}?subject=Security%20report`} className="text-sauce underline underline-offset-4">{SPONSOR_EMAIL}</a>. Please don’t include a real API key in your message.</p>

    <SectionTitle>FAQ</SectionTitle>
    <FaqList items={FAQ} />

    <aside className="mt-12 rounded-2xl border border-line-strong bg-panel p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Try it without a key</h2>
      <p className="mt-2 text-sm leading-6 text-muted">Describe your product problem and get {FREE_REPLIES_PER_DAY} free replies today. No account, no card, no API key.</p>
      <Link href="/start" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-sauce px-5 font-semibold text-bg hover:bg-[#ff824d]">Find my mentors ↗</Link>
    </aside>
  </main>;
}

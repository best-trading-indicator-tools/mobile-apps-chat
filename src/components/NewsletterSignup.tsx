'use client';

import { useState, type FormEvent } from 'react';
import { trackNewsletterSignup, type NewsletterPlacement } from '@/lib/datafast-browser';
import { markNewsletterSubscribed } from './newsletter-store';

// MailCheap's public signup endpoint for the GimmeTheSauce newsletter. It accepts browser
// posts from any site (CORS), applies confirmed opt-in and drops the hidden "website" honeypot.
export const NEWSLETTER_ENDPOINT = 'https://mailcheap.ai/api/embed/6afeb6674b1e001ae4d50304';

type Status = 'idle' | 'sending' | 'confirm' | 'joined' | 'error';
type Preview = { title: string; href: string };

// Shared by the inline forms and the corner popup.
export function useNewsletterSignup(placement: NewsletterPlacement) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const website = (new FormData(event.currentTarget).get('website') ?? '').toString();
    setStatus('sending');
    setMessage('');
    try {
      const response = await fetch(NEWSLETTER_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email: email.trim(), website }),
      });
      const result = await response.json().catch(() => ({})) as { ok?: boolean; pending?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error || 'That didn’t work. Try again in a minute.');
      setStatus(result.pending ? 'confirm' : 'joined');
      markNewsletterSubscribed();
      trackNewsletterSignup(placement);
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'That didn’t work. Try again in a minute.');
    }
  }

  return { email, setEmail, status, message, submit, done: status === 'confirm' || status === 'joined' };
}

export function NewsletterSignup({ placement, preview = [], compact = false, formId = placement, quiet = false }: { placement: Exclude<NewsletterPlacement, 'popup'>; preview?: Preview[]; compact?: boolean; formId?: string; /** A neutral button, for pages whose orange is kept for another action. */ quiet?: boolean }) {
  const { email, setEmail, status, message, submit } = useNewsletterSignup(placement);

  const done = status === 'confirm' || status === 'joined';
  const form = done
    ? <p role="status" className="rounded-xl border border-line-strong bg-bg px-4 py-3 text-[0.975rem] leading-7 text-text">
        {status === 'confirm' ? <>Check your inbox and click <strong>Confirm</strong>. The next issue lands on Tuesday or Friday.</> : <>You’re in. The next issue lands on Tuesday or Friday.</>}
      </p>
    : <form action={NEWSLETTER_ENDPOINT} method="post" onSubmit={submit} className="flex flex-col gap-2.5 sm:flex-row">
        <label className="sr-only" htmlFor={'newsletter-email-' + formId}>Email address</label>
        <input id={'newsletter-email-' + formId} type="email" name="email" required autoComplete="email" placeholder="you@company.com" value={email} onChange={event => setEmail(event.target.value)}
          className="min-h-12 min-w-0 flex-1 rounded-xl border border-line-strong bg-bg px-4 text-base text-text placeholder:text-dim focus:border-sauce focus:outline-none" />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
        <button type="submit" disabled={status === 'sending'} className={`min-h-12 shrink-0 rounded-xl px-5 text-sm font-semibold transition-colors duration-150 disabled:opacity-60 ${quiet ? 'bg-[#f0f1f3] text-[#17191e] hover:bg-white' : 'bg-sauce text-bg hover:bg-[#ff824d]'}`}>
          {status === 'sending' ? 'Sending…' : 'Get the sauce'}
        </button>
      </form>;

  if (compact) return <section aria-label="Newsletter" className="max-w-xl">
    {form}
    <p className="mt-2 text-sm text-muted">{status === 'error' ? <span role="alert" className="text-[#ffb08a]">{message}</span> : quiet ? 'Free. Unsubscribe in one click.' : 'Two short emails a week, Tuesday and Friday. Unsubscribe in one click.'}</p>
  </section>;

  return <section aria-labelledby={'newsletter-' + placement} className="mt-10 overflow-hidden rounded-2xl border border-line-strong bg-panel">
    <div className="grid gap-0 sm:grid-cols-[1.15fr_1fr]">
      <div className="p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">Every Tuesday and Friday</p>
        <h2 id={'newsletter-' + placement} className="mt-3 text-2xl font-semibold leading-tight tracking-tight">The sauce from founders who print, twice a week.</h2>
        <p className="mt-3 leading-7 text-muted">Each issue, 3 moves from a different set of founders who print, straight from their own posts and podcasts: their real numbers, how they did it, and one thing to try that week.</p>
        <div className="mt-5">{form}</div>
        {status === 'error' && <p role="alert" className="mt-2 text-sm text-[#ffb08a]">{message}</p>}
        {!done && status !== 'error' && <p className="mt-2 text-sm text-dim">Free. Unsubscribe in one click.</p>}
      </div>
      {preview.length > 0 && <div data-search-ignore="" className="border-t border-line bg-bg p-6 sm:border-l sm:border-t-0 sm:p-8" aria-label="Recent field notes">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">Latest field notes</p>
        <ol className="mt-4 space-y-4">{preview.slice(0, 3).map((item, index) => <li key={item.href} className="flex gap-3">
          <span aria-hidden="true" className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-sauce-soft text-xs font-semibold text-sauce">{index + 1}</span>
          <a href={item.href} className="text-[0.95rem] leading-6 text-text hover:text-sauce">{item.title}</a>
        </li>)}</ol>
      </div>}
    </div>
  </section>;
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import roster from '../../content/roster.json';
import { Avatar } from './Avatar';
import { NEWSLETTER_ENDPOINT, useNewsletterSignup } from './NewsletterSignup';
import { canOfferNewsletter, noteNewsletterPopupShown, snoozeNewsletterPopup } from './newsletter-store';

// Corner card inviting visitors to the newsletter. On desktop it shows once on a first visit
// (after 15 seconds or a third of the page). On phones it waits until half the page is read
// and starts as a one-line bar, so it never covers the article (Google penalises intrusive
// mobile pop-ups); a tap opens the form. Then it shows rarely: 3 days after it was ignored, then 2 weeks,
// 6 weeks and 4 months after each close, and never again once the visitor has joined.
// It stays away from the product itself (chats, calls, workspace, sign-in) and never opens
// over another dialog.
// '/' matches the homepage only: it carries an inline sign-up instead.
const QUIET_PREFIXES = ['/', '/newsletter', '/chat', '/voice', '/workspace', '/auth', '/oauth', '/connect', '/checkin', '/mcp', '/share', '/start', '/web-lookup-check'];
const DELAY_MS = 15_000;
const SCROLL_SHARE = 0.35;
const MOBILE_SCROLL_SHARE = 0.5;
const MOBILE_QUERY = '(max-width: 639px)';
// Every issue features a different set of founders, so the card shows three random ones
// from the roster (founders only, not the expert personas or David himself).
const FOUNDERS = roster.filter(persona => persona.kind !== 'expert' && persona.slug !== 'david-attias')
  .map(persona => ({ slug: persona.slug, name: persona.name }));
const FOUNDER_COUNT = Math.floor(FOUNDERS.length / 10) * 10;

function pickFounders(count: number) {
  const pool = [...FOUNDERS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

function quietPath(pathname: string) {
  return QUIET_PREFIXES.some(prefix => pathname === prefix || pathname.startsWith(prefix + '/'));
}

export function NewsletterPopup() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  // Phones start collapsed to a one-line bar.
  const [collapsed, setCollapsed] = useState(false);
  const [faces, setFaces] = useState(FOUNDERS.slice(0, 3));
  const inputRef = useRef<HTMLInputElement>(null);
  const shownRef = useRef(false);
  const { email, setEmail, status, message, submit, done } = useNewsletterSignup('popup');

  useEffect(() => {
    if (shownRef.current || quietPath(pathname) || !canOfferNewsletter()) return;
    let retry: number | undefined;
    const mobile = window.matchMedia(MOBILE_QUERY).matches;
    const share = mobile ? MOBILE_SCROLL_SHARE : SCROLL_SHARE;

    const show = () => {
      if (shownRef.current) return;
      // Wait for any open dialog (welcome tour, settings, sign-in) to close first.
      if (document.querySelector('[aria-modal="true"], dialog[open]')) {
        retry = window.setTimeout(show, 5_000);
        return;
      }
      shownRef.current = true;
      cleanup();
      noteNewsletterPopupShown();
      setCollapsed(mobile);
      setFaces(pickFounders(3));
      setOpen(true);
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
    };
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable > 0 && window.scrollY / scrollable >= share) show();
    };
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    }

    const timer = mobile ? undefined : window.setTimeout(show, DELAY_MS);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cleanup(); window.clearTimeout(retry); };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  function close() {
    if (!done) snoozeNewsletterPopup();
    setVisible(false);
    window.setTimeout(() => setOpen(false), 200);
  }

  function expand() {
    setCollapsed(false);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  if (!open || quietPath(pathname)) return null;

  const motion = `transition duration-200 ease-out motion-reduce:transition-none ${visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`;

  if (collapsed && !done) return <section aria-label="Newsletter"
    className={`fixed inset-x-3 bottom-3 z-40 flex items-center gap-3 rounded-2xl border border-line-strong bg-panel py-2 pl-3 pr-1.5 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75)] ${motion}`}>
    <div className="flex shrink-0 -space-x-2">
      {faces.slice(0, 2).map(mentor => <Avatar key={mentor.slug} src={`/avatars/${mentor.slug}.jpg`} name={mentor.name} size={26} className="ring-2 ring-panel" />)}
    </div>
    <button type="button" onClick={expand} className="min-w-0 flex-1 text-left">
      <span className="block truncate text-sm font-semibold text-text">Steal founder moves</span>
      <span className="block truncate text-xs text-muted">Free · Tue &amp; Fri · 2 min</span>
    </button>
    <button type="button" onClick={expand} className="min-h-10 shrink-0 rounded-xl bg-sauce px-3.5 text-sm font-semibold text-bg">Get it</button>
    <button type="button" onClick={close} aria-label="Close" className="flex size-9 shrink-0 items-center justify-center rounded-full text-dim hover:text-text">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
    </button>
  </section>;

  return <section role="dialog" aria-modal="false" aria-labelledby="newsletter-popup-title"
    className={`fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-line-strong bg-panel p-5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.75)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[380px] ${motion}`}>
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-sauce/70 to-transparent" />
    <button type="button" onClick={close} aria-label="Close"
      className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-dim transition-colors hover:bg-panel-strong hover:text-text">
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round"><path d="M4 4l8 8M12 4l-8 8" /></svg>
    </button>

    <div className="flex items-center gap-3 pr-8">
      <div className="flex -space-x-2">
        {faces.map(mentor => <Avatar key={mentor.slug} src={`/avatars/${mentor.slug}.jpg`} name={mentor.name} size={30} className="ring-2 ring-panel" />)}
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sauce">The Sauce · Tue &amp; Fri</p>
    </div>

    {done
      ? <div role="status" className="mt-4">
          <h2 id="newsletter-popup-title" className="text-lg font-semibold leading-snug tracking-tight">{status === 'confirm' ? 'One last click.' : 'You’re in.'}</h2>
          <p className="mt-1.5 text-[0.95rem] leading-6 text-muted">{status === 'confirm' ? <>Check your inbox and click <strong className="text-text">Confirm</strong>. The next issue lands on Tuesday or Friday.</> : 'The next issue lands on Tuesday or Friday.'}</p>
          <button type="button" onClick={close} className="mt-4 text-sm font-semibold text-sauce hover:text-[#ff824d]">Close</button>
        </div>
      : <>
          <h2 id="newsletter-popup-title" className="mt-4 text-lg font-semibold leading-snug tracking-tight">Steal the moves of founders who print.</h2>
          <p className="mt-1.5 text-[0.95rem] leading-6 text-muted">Each issue, 3 real moves from a different set of founders, picked from {FOUNDER_COUNT}+ who print: their numbers, how they did it, and one thing to try this week. A 2-minute read.</p>
          <form action={NEWSLETTER_ENDPOINT} method="post" onSubmit={submit} className="mt-4 flex flex-col gap-2">
            <label className="sr-only" htmlFor="newsletter-email-popup">Email address</label>
            <input ref={inputRef} id="newsletter-email-popup" type="email" name="email" required autoComplete="email" placeholder="you@company.com" value={email} onChange={event => setEmail(event.target.value)}
              className="min-h-11 rounded-xl border border-line-strong bg-bg px-4 text-base text-text placeholder:text-dim focus:border-sauce focus:outline-none" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />
            <button type="submit" disabled={status === 'sending'}
              className="min-h-11 rounded-xl bg-sauce px-5 text-sm font-semibold text-bg transition-colors duration-150 hover:bg-[#ff824d] disabled:opacity-60">
              {status === 'sending' ? 'Sending…' : 'Get the sauce'}
            </button>
          </form>
          <p className="mt-2 text-xs text-dim">{status === 'error' ? <span role="alert" className="text-[#ffb08a]">{message}</span> : 'Free. Unsubscribe in one click.'}</p>
        </>}
  </section>;
}

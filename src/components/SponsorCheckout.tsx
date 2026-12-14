'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from '@/components/Link';
import { SauceLogo } from './SauceLogo';
import type { SponsorAd, SponsorQuote } from '@/lib/sponsors/types';
import { SPONSOR_EMAIL } from '@/lib/sponsorship';
import { sponsorAttribution } from '@/lib/sponsors/browser-attribution';

export function SponsorCheckout({ complete = false }: { complete?: boolean }) {
  const params = useSearchParams();
  const campaign = params.get('campaign') || '', token = params.get('token') || '', expires = Number(params.get('expires'));
  const session = params.get('session_id') || '';
  const [quote, setQuote] = useState<(SponsorQuote & { ad?: SponsorAd }) | null>(null);
  const [receipt, setReceipt] = useState<{ paid: boolean; active: boolean; live: boolean; portalUrl: string; detailsUrl?: string; dashboardReady: boolean } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams(complete ? { session_id: session } : { campaign, token, expires: String(expires) });
    void fetch(`/api/sponsorship/${complete ? 'complete' : 'quote'}?${query}`, { signal: controller.signal, cache: 'no-store', referrerPolicy: 'no-referrer' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || data.message || 'Could not confirm this quote.');
        if (complete) setReceipt(data); else setQuote(data);
      }).catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [campaign, token, expires, session, complete, refresh]);

  async function checkout() {
    if (!quote?.available || !quote.ad || busy) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/sponsorship/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, referrerPolicy: 'no-referrer',
        body: JSON.stringify({ campaign, token, expires, monthlyPrice: quote.monthlyPrice, ...sponsorAttribution() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not open checkout.');
      if (typeof data.url !== 'string' || !data.url.startsWith('https://checkout.stripe.com/')) throw new Error('Invalid checkout destination.');
      window.location.assign(data.url);
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return <main className="min-h-dvh bg-[#0b0b0e] px-5 py-8 text-[#f4ede1]">
    <div className="mx-auto max-w-xl"><Link href="/advertise" aria-label="Back to sponsorships"><SauceLogo /></Link>
      <section className="mt-12 rounded-3xl border border-[#40352d] bg-[#191511] p-7 sm:p-9">
        <p className="text-xs uppercase tracking-widest text-[#ff9468]">GimmeTheSauce sponsorship</p>
        <h1 className="mt-4 text-3xl font-medium">{complete ? receipt?.paid ? 'Payment confirmed.' : 'Checking your payment…' : 'Your approved placement.'}</h1>
        {(quote?.live === false || receipt?.live === false) && <p className="mt-4 rounded-xl border border-[#765433] bg-[#302313] p-3 text-sm text-[#ffba76]">Stripe test mode. No real money is charged and no public ad is activated.</p>}
        {!complete && quote?.ad && <>
          <p className="mt-6 text-sm text-[#bdb3aa]">{quote.ad.brand}</p><h2 className="mt-2 text-xl">{quote.ad.headline}</h2><p className="mt-2 text-sm leading-relaxed text-[#bdb3aa]">{quote.ad.description}</p>
          <a className="mt-3 inline-block text-xs text-[#ff9468] underline" href={quote.ad.url} target="_blank" rel="noopener noreferrer">{new URL(quote.ad.url).hostname} ↗</a>
          <p className="mt-7 text-4xl font-medium">US${quote.monthlyPrice}<span className="ml-2 text-sm text-[#bdb3aa]">/ month</span></p>
          <p className="mt-3 text-sm leading-relaxed text-[#bdb3aa]">Shared rotation, with no guaranteed impressions or clicks. Your monthly rate stays fixed while continuously subscribed. Cancel future renewals through Stripe.</p>
          <button onClick={checkout} disabled={busy || !quote.available} className="mt-6 w-full rounded-full bg-[#f4ede1] px-5 py-3.5 text-sm font-semibold text-[#17110d] disabled:opacity-50">{busy ? 'Opening Stripe…' : `Continue to ${quote.live ? 'secure' : 'test'} checkout →`}</button>
          <p className="mt-3 text-xs leading-relaxed text-[#a99a8b]">We check the rate again before opening Stripe. Your checkout quote is held until its expiry, for up to one hour. New checkouts use the current rate.</p>
        </>}
        {complete && receipt && <p className="mt-5 text-sm leading-relaxed text-[#bdb3aa]">{receipt.paid ? receipt.live ? receipt.active ? 'Your approved placement is eligible for the sponsor rotation. Stripe will email your receipt. Use the billing portal below to manage your subscription.' : receipt.detailsUrl ? 'Your payment is confirmed. Send your logo, headline, short description and destination link below. We’ll review the creative before publishing your placement.' : 'Stripe confirms payment. Contact Dave if your subscription needs attention.' : 'Test payment verified. This has not activated a public ad or changed the live sponsor price.' : 'Stripe has not confirmed payment yet. You have not been added to the sponsor rotation.'}</p>}
        {complete && receipt?.paid && receipt.detailsUrl && !receipt.active && <a href={receipt.detailsUrl} className="mt-6 flex min-h-12 items-center justify-center rounded-full bg-[#f4ede1] px-5 py-3 text-sm font-semibold text-[#17110d]">Send your ad details →</a>}
        {complete && receipt?.paid && receipt.detailsUrl && !receipt.active && <p className="mt-3 text-xs leading-relaxed text-[#a99a8b]">Your brand name, description and link cover website cards and optional MCP / skill footers. The headline and optional logo are used on the website. <Link href="/advertise#ad-formats" className="text-[#ffab84] underline underline-offset-4">See both formats and character limits.</Link></p>}
        {complete && receipt?.paid && receipt.live && <div className="mt-6 rounded-2xl border border-[#494435] bg-[#24271f] p-5"><h2 className="text-base font-medium">{receipt.dashboardReady ? 'Your advertiser dashboard is ready.' : 'Your payment is confirmed. Dashboard access is being checked.'}</h2><p className="mt-2 text-sm leading-relaxed text-[#c1c6b5]">Sign in with the same email you used at Stripe checkout to see your campaigns and performance.</p><Link href="/advertise/dashboard" className="mt-4 flex min-h-12 items-center justify-center rounded-full bg-[#ffb38a] px-5 py-3 text-sm font-semibold text-[#191b15]">Sign in to your dashboard →</Link>{!receipt.dashboardReady && <button onClick={() => setRefresh(x => x + 1)} className="mt-3 text-sm text-[#ffb38a] underline">Check dashboard access again</button>}</div>}
        {!complete && !quote && !error && <p role="status" className="mt-5 text-sm text-[#bdb3aa]">Checking your approved campaign and current rate…</p>}
        {!complete && quote && !quote.available && <p className="mt-5 text-sm text-[#bdb3aa]">Payment setup is being completed. Contact Dave for an updated checkout link.</p>}
        {error && <p role="alert" className="mt-5 rounded-xl border border-[#7a4234] bg-[#301c17] p-3 text-sm text-[#ffb59a]">{error}</p>}
        {(error || (receipt && !receipt.paid)) && <button onClick={() => { setError(''); setRefresh(x => x + 1); }} className="mt-4 text-sm text-[#ff9468] underline">Check again</button>}
        {(quote?.portalUrl || receipt?.portalUrl) && <a href={quote?.portalUrl || receipt?.portalUrl} className="mt-6 block text-sm text-[#ff9468] underline">Manage billing or cancel ↗</a>}
        <a href={`mailto:${SPONSOR_EMAIL}`} className="mt-5 block text-xs text-[#a99a8b] underline">Questions? Contact Dave</a>
      </section>
    </div>
  </main>;
}

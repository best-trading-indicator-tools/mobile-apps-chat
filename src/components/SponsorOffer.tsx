'use client';

import { useEffect, useState } from 'react';
import { SPONSOR_PRICE, SPONSOR_PRICE_STEP } from '@/lib/sponsorship';
import { SponsorPayButton } from './SponsorPayButton';
import type { SponsorQuote } from '@/lib/sponsors/types';

export function SponsorOffer() {
  const [quote, setQuote] = useState<SponsorQuote | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const load = () => { void fetch('/api/sponsorship/quote', { cache: 'no-store', signal: controller.signal }).then(r => r.json()).then(setQuote).catch(() => { if (!controller.signal.aborted) setQuote({ available: false, live: false, monthlyPrice: null, paidAdvertisers: null }); }); };
    load();
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { controller.abort(); document.removeEventListener('visibilitychange', onVisible); };
  }, []);
  const live = quote?.available && quote.live && quote.monthlyPrice !== null;
  const price = live ? quote.monthlyPrice! : SPONSOR_PRICE;
  return <div className="self-start rounded-3xl border border-[#4a382a] bg-[#191511] p-6 sm:p-8">
    <p className="flex items-center gap-2 text-xs text-[#d7b99b]"><span className="h-1.5 w-1.5 rounded-full bg-[#ff7644]" aria-hidden="true" />{live ? 'Sponsor bookings open' : 'Sponsor enquiries open'}</p>
    <h2 className="mt-5 text-xl font-medium">Your sponsor placement</h2>
    <p className="mt-4 text-xs text-[#b5a697]">{live ? 'Current rate for new advertisers' : 'Starting monthly rate'}</p>
    <p className="mt-2 flex items-baseline gap-2"><span className="text-sm text-[#b5a697]">US$</span><span className="text-6xl font-medium tracking-tight">{price.toLocaleString('en-US')}</span><span className="text-sm text-[#b5a697]">/ month</span></p>
    <SponsorPayButton monthlyPrice={live ? price : undefined} className="mt-5" />
    <p className="mt-3 text-center text-xs text-[#a99a8b]">Opens secure Stripe checkout. Send your ad details after payment.</p>
    <div className="mt-5 border-y border-[#403329] py-4">
      <p className="text-sm font-medium text-[#ffab84]">Earlier sponsors keep the better rate.</p>
      <p className="mt-2 text-xs leading-relaxed text-[#c5b4a3]">Each new advertiser’s first successful payment raises the rate for new checkouts by US${SPONSOR_PRICE_STEP}/month. No cap. Renewals don’t raise it.</p>
      <p className="mt-3 font-mono text-sm text-[#f4ede1]">${price.toLocaleString('en-US')} → ${(price + SPONSOR_PRICE_STEP).toLocaleString('en-US')} → ${(price + 2 * SPONSOR_PRICE_STEP).toLocaleString('en-US')} → …</p>
      <p className="mt-2 text-xs leading-relaxed text-[#a99a8b]">Keep your rate while continuously subscribed. An enquiry doesn’t reserve a price; an opened checkout holds its quote for up to one hour.</p>
    </div>
    <ul className="mt-6 space-y-3 text-sm text-[#d3c5b7]"><li>↗ Website cards + optional MCP text footers</li><li>↗ One set of approved copy for both formats</li><li>↗ Shared rotation with frequency limits</li></ul>
    <a href="#ad-formats" className="mt-4 inline-block text-xs text-[#ffab84] underline underline-offset-4">See both formats and what to send ↓</a>
    <p className="mt-5 border-t border-[#403329] pt-4 text-xs leading-relaxed text-[#a99a8b]">{live ? 'Billing starts when you pay. Submit your creative afterwards; reviewed placements join the rotation. Cancel future renewals in the billing portal. No guaranteed impressions or clicks.' : 'We’ll confirm availability and your current rate before payment. Checkout opens only when Stripe’s live-payment connection is ready.'}</p>
    {live && quote.portalUrl && <a href={quote.portalUrl} className="mt-4 inline-block text-xs text-[#ffab84] underline">Manage billing or cancel ↗</a>}
  </div>;
}

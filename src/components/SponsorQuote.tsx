'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { SPONSOR_PRICE, SPONSOR_PRICE_STEP } from '@/lib/sponsorship';
import type { SponsorQuote } from '@/lib/sponsors/types';

export type SponsorRate = {
  /** True once a live Stripe quote confirmed the price; false means enquiry mode at the base rate. */
  live: boolean;
  price: number;
  next: number;
  /** Distinct advertisers whose first payment succeeded. Base rate assumes none until the quote loads. */
  paidAdvertisers: number;
  portalUrl?: string;
  /** VAT is added on top where applicable (Stripe Tax on). */
  taxExclusive?: boolean;
};

const fallback: SponsorRate = { live: false, price: SPONSOR_PRICE, next: SPONSOR_PRICE + SPONSOR_PRICE_STEP, paidAdvertisers: 0 };
const SponsorRateContext = createContext<SponsorRate>(fallback);

export function SponsorQuoteProvider({ children }: { children: ReactNode }) {
  const [quote, setQuote] = useState<SponsorQuote | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const load = () => { void fetch('/api/sponsorship/quote', { cache: 'no-store', signal: controller.signal }).then(r => r.json()).then(setQuote).catch(() => { if (!controller.signal.aborted) setQuote({ available: false, live: false, monthlyPrice: null, paidAdvertisers: null }); }); };
    load();
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { controller.abort(); document.removeEventListener('visibilitychange', onVisible); };
  }, []);
  const live = Boolean(quote?.available && quote.live && quote.monthlyPrice !== null);
  const price = live ? quote!.monthlyPrice! : SPONSOR_PRICE;
  const paidAdvertisers = live ? quote!.paidAdvertisers ?? Math.round((price - SPONSOR_PRICE) / SPONSOR_PRICE_STEP) : 0;
  const rate: SponsorRate = { live, price, next: price + SPONSOR_PRICE_STEP, paidAdvertisers, portalUrl: live ? quote!.portalUrl : undefined, taxExclusive: live && quote!.taxExclusive === true };
  return <SponsorRateContext.Provider value={rate}>{children}</SponsorRateContext.Provider>;
}

export function useSponsorRate() {
  return useContext(SponsorRateContext);
}

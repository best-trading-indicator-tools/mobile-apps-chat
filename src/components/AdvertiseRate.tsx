'use client';

import { SPONSOR_PRICE, SPONSOR_PRICE_STEP } from '@/lib/sponsorship';
import { SponsorPayButton } from './SponsorPayButton';
import { useSponsorRate } from './SponsorQuote';

const usd = (n: number) => `US$${n.toLocaleString('en-US')}`;

export function RateStatus() {
  const { live, paidAdvertisers } = useSponsorRate();
  const text = !live ? 'Sponsor enquiries open' : paidAdvertisers === 0 ? 'Founding sponsor spot open' : `Sponsor #${paidAdvertisers + 1} spot open`;
  return <p className="inline-flex items-center gap-2 rounded-full border border-[#5a3424] bg-sauce-soft px-3 py-1.5 text-xs font-medium text-[#ffc2a3]">
    <span className="relative flex h-2 w-2" aria-hidden="true"><span className="adv-ping absolute inline-flex h-full w-full rounded-full bg-sauce" /><span className="relative inline-flex h-2 w-2 rounded-full bg-sauce" /></span>
    {text}
  </p>;
}

export function HeroRate() {
  const { live, price, next, taxExclusive } = useSponsorRate();
  return <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-3">
    <p>
      <span className="block text-xs text-muted">{live ? 'Your rate today' : 'Starting rate'}</span>
      <span className="mt-1 block font-serif text-6xl leading-none tracking-tight sm:text-7xl">{usd(price)}<span className="ml-1 font-sans text-base text-muted">/month</span></span>
      {taxExclusive && <span className="mt-2 block text-xs text-muted">Plus VAT where applicable</span>}
    </p>
    <p className="pb-1 text-sm leading-snug text-muted"><span className="block text-text">Next sponsor pays {usd(next)}.</span>Yours stays locked while you’re subscribed.</p>
  </div>;
}

export function RateButton({ className = '' }: { className?: string }) {
  const { live, price } = useSponsorRate();
  return <SponsorPayButton monthlyPrice={live ? price : undefined} label={live ? `Lock in ${usd(price)}/month` : 'Request a slot'} className={className} />;
}

export function CheckoutNote({ className = '' }: { className?: string }) {
  const { live, taxExclusive } = useSponsorRate();
  return <p className={`text-xs leading-relaxed text-dim ${className}`}>{live ? `Opens secure Stripe checkout.${taxExclusive ? ' VAT is added where applicable; businesses can enter a VAT ID.' : ''} Billing starts when you pay. Cancel future renewals anytime.` : 'We’ll confirm availability and your current rate before payment. Checkout opens only when Stripe’s live-payment connection is ready.'}</p>;
}

/** Six steps of the public ladder: the last taken rate (if any), the open one, then what later sponsors pay. */
export function RateStaircase() {
  const { live, paidAdvertisers } = useSponsorRate();
  const first = Math.max(0, paidAdvertisers - 1);
  const steps = Array.from({ length: 6 }, (_, i) => first + i);
  const top = SPONSOR_PRICE + SPONSOR_PRICE_STEP * steps[steps.length - 1];
  return <div>
    <ol className="grid grid-cols-4 items-end gap-2 sm:grid-cols-6 sm:gap-3" aria-label="Monthly rate by sponsor">
      {steps.map((n, i) => {
        const price = SPONSOR_PRICE + SPONSOR_PRICE_STEP * n;
        const state = n < paidAdvertisers ? 'taken' : n === paidAdvertisers ? 'open' : 'later';
        return <li key={n} className={`flex flex-col justify-end ${i >= 4 ? 'hidden sm:flex' : ''}`}>
          <div
            style={{ height: `${Math.round(120 + 200 * (price / top))}px` }}
            className={`flex flex-col justify-between rounded-2xl p-3 sm:p-4 ${state === 'open' ? 'adv-step-open sauce-bg text-black' : state === 'taken' ? 'border border-line bg-bg-2 text-dim' : 'border border-line bg-panel text-text'}`}
          >
            <span className={`font-serif text-[26px] leading-none tracking-tight sm:text-4xl ${state === 'taken' ? 'line-through decoration-1' : ''}`}><span className="sr-only">US</span>${price.toLocaleString('en-US')}</span>
            {state !== 'later' && <span className={`text-[11px] font-semibold leading-tight sm:text-xs ${state === 'open' ? 'text-black' : 'text-dim'}`}>{state === 'open' ? (live ? 'Open now' : 'Starting rate') : 'Taken'}</span>}
          </div>
          <span className={`mt-2 text-[11px] sm:text-xs ${state === 'open' ? 'text-text' : 'text-dim'}`}>Sponsor #{n + 1}</span>
        </li>;
      })}
    </ol>
  </div>;
}

export function FinalRate() {
  const { price, next } = useSponsorRate();
  return <h2 id="final-heading" className="text-balance font-serif text-[44px] leading-[1.02] tracking-tight text-black sm:text-7xl">{usd(price)} today.<span className="block text-[#4a0f17]">{usd(next)} for the next sponsor.</span></h2>;
}

export function BillingPortalLink() {
  const { portalUrl } = useSponsorRate();
  return portalUrl ? <a href={portalUrl} className="text-xs text-muted underline underline-offset-4 hover:text-text">Already a sponsor? Manage billing</a> : null;
}

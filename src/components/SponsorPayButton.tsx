'use client';

import { useRef, useState } from 'react';
import { countUsage } from '@/lib/usage';

export function SponsorPayButton({ monthlyPrice, className = '', label = 'Request a slot', onColor = false }: { monthlyPrice?: number; className?: string; label?: string; onColor?: boolean }) {
  const requestId = useRef('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function checkout() {
    if (busy) return;
    setBusy(true); setError('');
    countUsage({ name: 'Sponsor Checkout' });
    requestId.current ||= crypto.randomUUID();
    try {
      const response = await fetch('/api/sponsorship/public-checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, referrerPolicy: 'no-referrer',
        body: JSON.stringify({ requestId: requestId.current, ...(monthlyPrice === undefined ? {} : { monthlyPrice }) }),
        signal: AbortSignal.timeout(55_000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not open Stripe. Please retry.');
      if (typeof data.url !== 'string' || !data.url.startsWith('https://checkout.stripe.com/')) throw new Error('Invalid checkout destination.');
      window.location.assign(data.url);
    } catch (e) { setError(e instanceof Error && e.name !== 'TimeoutError' ? e.message : 'Stripe took too long. Please try again.'); setBusy(false); }
  }
  return <div className={className}>
    <button type="button" onClick={checkout} disabled={busy} className={`flex min-h-12 w-full items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-4 disabled:opacity-60 ${onColor ? 'bg-black text-white hover:bg-[#1f1f24] focus-visible:outline-black' : 'bg-white text-black hover:bg-[#e6e6e5] focus-visible:outline-sauce'}`}>{busy ? 'Opening Stripe…' : label}</button>
    {error && <p role="alert" className={`mt-3 text-sm ${onColor ? 'font-medium text-black' : 'text-[#ffb59a]'}`}>{error}</p>}
  </div>;
}

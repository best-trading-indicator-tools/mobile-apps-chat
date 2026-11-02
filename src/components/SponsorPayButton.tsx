'use client';

import { useRef, useState } from 'react';
import { countUsage } from '@/lib/usage';
import { sponsorAttribution } from '@/lib/sponsors/browser-attribution';
import type { SponsorAttribution } from '@/lib/sponsors/types';

export function SponsorPayButton({ monthlyPrice, className = '', label = 'Request a slot' }: { monthlyPrice?: number; className?: string; label?: string }) {
  const attempt = useRef<({ requestId: string } & SponsorAttribution) | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function checkout() {
    if (busy) return;
    setBusy(true); setError('');
    countUsage({ name: 'Sponsor Checkout' });
    try {
      // Stripe retries with the same request ID must have identical metadata.
      attempt.current ??= { requestId: crypto.randomUUID(), ...sponsorAttribution() };
      const response = await fetch('/api/sponsorship/public-checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, referrerPolicy: 'no-referrer',
        body: JSON.stringify({ ...attempt.current, monthlyPrice }),
        signal: AbortSignal.timeout(55_000),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not open Stripe. Please retry.');
      if (typeof data.url !== 'string' || !data.url.startsWith('https://checkout.stripe.com/')) throw new Error('Invalid checkout destination.');
      window.location.assign(data.url);
    } catch (e) { setError(e instanceof Error && e.name !== 'TimeoutError' ? e.message : 'Stripe took too long. Please try again.'); setBusy(false); }
  }
  return <div className={className}>
    <button type="button" onClick={checkout} disabled={busy} className="flex min-h-12 w-full items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-[#e6e6e5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sauce disabled:opacity-60">{busy ? 'Opening Stripe…' : label}</button>
    {error && <p role="alert" className="mt-3 text-sm text-[#ffb59a]">{error}</p>}
  </div>;
}

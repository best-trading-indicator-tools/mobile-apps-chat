import { Suspense } from 'react';
import { SponsorCheckout } from '@/components/SponsorCheckout';
export const metadata = { title: 'Sponsorship payment', robots: { index: false, follow: false }, referrer: 'no-referrer' as const };
export default function Page() { return <Suspense fallback={<p className="p-8">Checking payment…</p>}><SponsorCheckout complete /></Suspense>; }

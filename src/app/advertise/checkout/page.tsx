import { Suspense } from 'react';
import { SponsorCheckout } from '@/components/SponsorCheckout';
export const metadata = { title: 'Sponsor checkout', robots: { index: false, follow: false }, referrer: 'no-referrer' as const };
export default function Page() { return <Suspense fallback={<p className="p-8">Opening checkout…</p>}><SponsorCheckout /></Suspense>; }

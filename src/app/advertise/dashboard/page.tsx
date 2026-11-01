import './dashboard.css';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AdvertiserDashboard } from '@/components/advertisers/AdvertiserDashboard';
export const metadata: Metadata = { title: 'Advertiser dashboard', robots: { index: false, follow: false } };
export default function Page() { return <Suspense fallback={<main className="min-h-screen bg-[#100f0d] p-10 text-white">Loading advertiser dashboard…</main>}><AdvertiserDashboard /></Suspense>; }

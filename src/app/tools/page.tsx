import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Free tools for app makers', description: 'Work through app growth and subscription decisions with useful, transparent calculators.', alternates: { canonical: '/tools' } };
export default function ToolsPage() {
  return <main className="mx-auto max-w-4xl px-5 py-14"><p className="text-sm text-sauce">For app & SaaS makers</p><h1 className="mt-3 text-4xl font-semibold">Put numbers on your next move.</h1>
    <Link href="/tools/views-to-mrr" className="mt-10 block rounded-2xl border border-line bg-panel p-7 hover:border-sauce"><p className="text-sm text-sauce">Free calculator</p><h2 className="mt-2 text-3xl font-semibold">Views → MRR</h2><p className="mt-4 max-w-xl leading-7 text-muted">Model content views, downloads, trials and churn. Compare revenue, content costs and time to payback with assumptions you can edit.</p><p className="mt-5 text-sauce">Open the simulator ↗</p></Link>
  </main>;
}

import type { PaywallCard, PaywallSummary } from '@/lib/seo/paywall-library';

// Real paywalls of the niche's top-earning apps, with the facts counted from them.
// The screenshots stay unaltered; credit sits beside them, never on the image.

export function PaywallGallery({ niche, cards, summary, source }: {
  niche: string; cards: PaywallCard[]; summary: PaywallSummary;
  source: { url: string; checkedAt: string; limits: string; credit: string };
}) {
  if (!cards.length) return <p className="mt-4 rounded-2xl border border-line p-5 text-sm leading-6 text-muted">No examples are collected for {niche} yet.</p>;
  const wide = cards.every(c => c.width > c.height);
  return <div className="mt-5">
    {summary.length > 0 && <ul className="flex flex-wrap gap-2">{summary.map(s => <li key={s.label} className="rounded-full border border-line-strong bg-panel px-3.5 py-1.5 text-sm">
      <span className="font-semibold tabular-nums text-text">{s.count} of {s.total}</span> <span className="text-muted">{s.label}</span>
    </li>)}</ul>}
    <ul className={`mt-5 grid gap-3 ${wide ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'}`}>{cards.map(c => <li key={c.id} className="min-w-0">
      <figure className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-[#0f0f12]">
        <a href={c.image} target="_blank" rel="noopener" className="block bg-[#0b0b0d]" aria-label={`Open the ${c.app} paywall screenshot`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- original library screenshots keep their own aspect ratio */}
          <img src={c.image} alt={`${c.app} paywall screen`} width={c.width} height={c.height} loading="lazy" decoding="async" className={`w-full object-cover ${wide ? 'aspect-[16/9] object-left-top' : 'aspect-[9/16] object-top'}`} />
        </a>
        <figcaption className="flex flex-1 flex-col p-3">
          <span className="font-semibold text-text">{c.app}</span>
          <span className="text-xs text-dim">{c.revenue}</span>
          {c.headline && <span className="mt-2 line-clamp-2 text-sm leading-5 text-[#d8d7d5]">“{c.headline}”</span>}
          <span className="mt-2.5 flex flex-wrap gap-1">{c.facts.map(f => <span key={f} className="rounded-md bg-[#1c1c21] px-1.5 py-0.5 text-[12px] text-muted">{f}</span>)}</span>
          <a href={c.sourcePage} target="_blank" rel="noopener" className="mt-auto pt-2.5 text-xs text-dim underline underline-offset-2 hover:text-text">{wide ? 'Pricing page ↗' : 'via Adapty Paywall Library ↗'}</a>
        </figcaption>
      </figure>
    </li>)}</ul>
    <p className="mt-3 text-xs leading-5 text-dim">{source.credit} <a href={source.url} target={source.url.startsWith('http') ? '_blank' : undefined} rel="noopener" className="underline underline-offset-2 hover:text-text">Source ↗</a> · checked {source.checkedAt}. Product names and designs belong to their owners. {source.limits}</p>
  </div>;
}

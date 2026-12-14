import Link from '@/components/Link';
import { TrackedSponsor } from './advertisers/TrackedSponsor';
import type { SponsorAd } from '@/lib/sponsors/types';

export function SponsorCard({ onDismiss, preview = false, ad }: { onDismiss?: () => void; preview?: boolean; ad?: SponsorAd }) {
  return <TrackedSponsor token={ad?.trackingToken}><aside aria-label={ad ? `Sponsored by ${ad.brand}` : preview ? 'Example sponsor placement' : 'Sponsorship opportunity'} className="relative rounded-2xl border border-[#40352d] bg-[#191613] p-5 text-left">
    <div className="flex items-center justify-between gap-3">
      <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#b6a392]">{ad ? `Sponsored · ${ad.brand}` : preview ? 'Example placement' : 'Sponsor spot'}</p>
      {onDismiss && <button type="button" onClick={onDismiss} aria-label="Dismiss sponsorship invitation" className="-mr-1 -mt-1 grid h-7 w-7 place-items-center rounded-full text-[#b6a392] hover:bg-[#302820] hover:text-white"><span aria-hidden="true">×</span></button>}
    </div>
    <div className="mt-3 flex items-center gap-4">
      <div aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#65503d] bg-[#2b221a] text-xl text-[#edb78b]">{ad?.logo ? <img src={ad.logo} alt="" referrerPolicy="no-referrer" className="h-full w-full object-contain" /> : ad ? ad.brand.slice(0, 1) : '↗'}</div>{/* eslint-disable-line @next/next/no-img-element */}
      <div className="min-w-0"><p className="text-base font-medium text-[#f4ede1]">{ad?.headline || 'Your brand here.'}</p><p className="mt-1 text-sm leading-relaxed text-[#c0b4aa]">{ad?.description || 'Make something app and SaaS builders should know about?'}</p></div>
    </div>
    {ad ? <a href={ad.trackingToken ? `/api/advertisers/click?token=${encodeURIComponent(ad.trackingToken)}` : ad.url} target="_blank" rel="sponsored noopener noreferrer" className="mt-4 inline-flex min-h-9 items-center gap-2 text-sm font-medium text-[#ff9b6e] hover:underline">Explore {ad.brand} ↗</a> : preview ? <p className="mt-4 text-sm font-medium text-[#ff9b6e]">Your call to action →</p> : <Link href="/advertise" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-9 items-center gap-2 text-sm font-medium text-[#ff9b6e] underline-offset-4 hover:underline">Explore sponsorships <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></Link>}
    <p className="mt-2 text-[10px] leading-relaxed text-[#9e9186]">Separate from mentor advice. No founder endorsement.</p>
  </aside></TrackedSponsor>;
}

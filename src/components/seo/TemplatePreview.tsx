import type { ReactNode } from 'react';
import type { Preview } from '@/lib/seo/templates';

// Code-drawn previews of the artifact each template produces, built from the selected niche
// and business model. Bracketed parts stay highlighted: they are the user's to fill in.

function F({ text }: { text: string }) {
  return <>{text.split(/(\[[^\]]+\])/g).map((part, i) => part.startsWith('[') && part.endsWith(']')
    ? <span key={i} className="rounded bg-[#2a2420] px-0.5 text-[#ffc3a5]">{part}</span>
    : <span key={i}>{part}</span>)}</>;
}

function Phone({ children, label, small }: { children: ReactNode; label?: string; small?: boolean }) {
  return <figure className={`shrink-0 ${small ? 'w-[148px]' : 'w-[260px]'}`}>
    <div className={`relative overflow-hidden border-[5px] border-[#2a2a30] bg-[#0f0f12] shadow-[0_18px_40px_rgba(0,0,0,0.45)] ${small ? 'h-[310px] rounded-[1.5rem]' : 'h-[520px] rounded-[2.2rem]'}`}>
      <div aria-hidden="true" className={`absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-[#2a2a30] ${small ? 'h-3 w-14' : 'h-4 w-20'}`} />
      <div className={`flex h-full flex-col ${small ? 'px-3 pb-3 pt-7' : 'px-5 pb-5 pt-10'}`}>{children}</div>
    </div>
    {label && <figcaption className="mt-2 text-center text-xs text-dim">{label}</figcaption>}
  </figure>;
}

function Paywall({ p }: { p: Extract<Preview, { kind: 'paywall' }> }) {
  return <Phone>
    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-sauce">Pro</p>
    <p className="mt-3 text-[22px] font-semibold leading-tight text-text"><F text={p.headline} /></p>
    <p className="mt-2 text-sm leading-5 text-muted"><F text={p.sub} /></p>
    <div className="mt-auto space-y-2">
      {p.plans.map(plan => <div key={plan.label} className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 ${plan.selected ? 'border-sauce bg-[#1d1714]' : 'border-line bg-[#141418]'}`}>
        <span><span className="block text-sm font-semibold text-text"><F text={plan.label} /></span>{plan.note && <span className="block text-xs text-[#9fe0c7]"><F text={plan.note} /></span>}</span>
        <span className="text-sm font-semibold tabular-nums text-text"><F text={plan.price} /></span>
      </div>)}
    </div>
    <div className="mt-4 rounded-full bg-sauce py-3 text-center text-sm font-semibold text-bg">{p.button}</div>
    <p className="mt-2.5 text-center text-[11px] leading-4 text-dim"><F text={p.terms} /></p>
    {p.secondary && <p className="mt-1.5 text-center text-[11px] text-muted underline underline-offset-2">{p.secondary}</p>}
  </Phone>;
}

function Onboarding({ p }: { p: Extract<Preview, { kind: 'onboarding' }> }) {
  return <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-3" tabIndex={0} role="region" aria-label="Onboarding screens">
    {p.screens.map((s, i) => <Phone key={s.step} small label={`Screen ${s.step}`}>
      <div className="flex gap-1" aria-hidden="true">{p.screens.map((_, j) => <span key={j} className={`h-1 flex-1 rounded-full ${j <= i ? 'bg-sauce' : 'bg-[#2a2a30]'}`} />)}</div>
      <p className="mt-4 text-[15px] font-semibold leading-snug text-text"><F text={s.title} /></p>
      {s.body && <p className="mt-1.5 text-xs leading-4 text-muted"><F text={s.body} /></p>}
      {s.options && <div className="mt-3 space-y-1.5">{s.options.map((o, k) => <div key={o} className={`rounded-xl border px-2.5 py-2 text-xs ${k === 0 ? 'border-sauce text-text' : 'border-line text-muted'}`}>{o}</div>)}</div>}
      <div className="mt-auto rounded-full bg-sauce py-2 text-center text-xs font-semibold text-bg">{s.button}</div>
    </Phone>)}
  </div>;
}

function StaticAds({ p }: { p: Extract<Preview, { kind: 'static' }> }) {
  return <div className="grid gap-3 sm:grid-cols-3">
    {p.ads.map(ad => <figure key={ad.tag} className="overflow-hidden rounded-2xl border border-line-strong bg-[#141418]">
      <div className="flex aspect-[4/5] flex-col p-4">
        <span className="self-start rounded-full border border-line px-2 py-0.5 text-[11px] text-muted">{ad.tag}</span>
        <p className="mt-3 text-base font-semibold leading-snug text-text"><F text={ad.headline} /></p>
        <div className="mt-auto flex items-end justify-center gap-2">
          {ad.left && <div className="mb-2 w-[42%] rounded-xl border border-dashed border-line p-2 text-[11px] leading-4 text-dim line-through decoration-[#ffc3a5]/60">{ad.left}</div>}
          <div className={`rounded-t-[1.1rem] border-[3px] border-b-0 border-[#2a2a30] bg-[#0f0f12] px-2.5 pb-3 pt-4 ${ad.left ? 'w-[52%]' : 'w-[62%]'}`}>
            <div className="h-1.5 w-8 rounded-full bg-[#2a2a30]" aria-hidden="true" />
            <p className="mt-2 text-[11px] leading-4 text-[#d8d7d5]"><F text={ad.screen} /></p>
            <div className="mt-2 h-8 rounded-lg bg-[#1d1714]" aria-hidden="true" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
        <span className="text-xs text-muted">Sponsored</span>
        <span className="rounded-md bg-[#232329] px-2.5 py-1 text-xs font-medium text-text">{ad.cta}</span>
      </div>
    </figure>)}
  </div>;
}

function Video({ p }: { p: Extract<Preview, { kind: 'video' }> }) {
  return <div>
    <div className="-mx-1 flex gap-2.5 overflow-x-auto px-1 pb-3" tabIndex={0} role="region" aria-label="Storyboard">
      {p.frames.map((f, i) => <figure key={f.time} className="w-[132px] shrink-0 sm:w-[168px]">
        <div className="relative flex aspect-[9/16] flex-col justify-between overflow-hidden rounded-xl border border-line-strong bg-[#141418] p-2.5">
          <span className="self-start rounded bg-bg px-1.5 py-0.5 font-mono text-[11px] text-muted">{f.time}</span>
          <p className={`rounded-md px-1.5 py-1 text-center text-[12px] font-semibold leading-4 ${i === 0 ? 'bg-sauce text-bg' : 'bg-text text-bg'}`}><F text={f.overlay} /></p>
          <p className="text-[11px] leading-4 text-dim">{f.shot}</p>
        </div>
      </figure>)}
    </div>
    <div className="mt-1 flex h-1.5 overflow-hidden rounded-full" aria-hidden="true">
      {[2, 4, 8, 4, 2].map((w, i) => <span key={i} style={{ flexGrow: w }} className={i === 0 ? 'bg-sauce' : i % 2 ? 'bg-[#3a3a42]' : 'bg-[#2a2a30]'} />)}
    </div>
    <p className="mt-1.5 text-xs text-dim">20 seconds. The hook gets the first two.</p>
  </div>;
}

function Ugc({ p }: { p: Extract<Preview, { kind: 'ugc' }> }) {
  return <div className="grid gap-4 md:grid-cols-2">
    <div className="rounded-2xl border border-line-strong bg-[#141418] p-4">
      <p className="text-xs text-dim">Direct message to {p.handle}</p>
      <div className="mt-3 max-w-[92%] rounded-2xl rounded-bl-md bg-[#232329] px-3.5 py-2.5 text-sm leading-6 text-[#d8d7d5]"><F text={p.message} /></div>
      <div className="ml-auto mt-2 w-fit rounded-2xl rounded-br-md bg-sauce px-3.5 py-2 text-sm text-bg">Send me concepts!</div>
      <p className="mt-2 text-right text-[11px] text-dim">Example reply</p>
    </div>
    <div className="rounded-2xl border border-line-strong bg-[#141418] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-dim">Creator brief</p>
      <dl className="mt-3 divide-y divide-line">{p.brief.map(([k, v]) => <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-2 py-2 text-sm"><dt className="text-muted">{k}</dt><dd className="text-text"><F text={v} /></dd></div>)}</dl>
    </div>
  </div>;
}

export function TemplatePreview({ preview }: { preview: Preview }) {
  return <div>
    {preview.kind === 'paywall' && <Paywall p={preview} />}
    {preview.kind === 'onboarding' && <Onboarding p={preview} />}
    {preview.kind === 'static' && <StaticAds p={preview} />}
    {preview.kind === 'video' && <Video p={preview} />}
    {preview.kind === 'ugc' && <Ugc p={preview} />}
  </div>;
}

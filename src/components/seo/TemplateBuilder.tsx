'use client';
import Link from 'next/link';
import { useId, useState } from 'react';
import { CopyConnection } from '@/components/CopyConnection';
import { TemplatePreview } from '@/components/seo/TemplatePreview';
import type { Preview } from '@/lib/seo/templates';
import { PaywallGallery } from '@/components/seo/PaywallGallery';
import type { PaywallCard, PaywallSummary } from '@/lib/seo/paywall-library';

export type TemplateVariant = { id: string; niche: string; model?: string; label: string; blocks: { title: string; body: string }[]; preview: Preview };
export type PracticeItem = { id: string; text: string; context: string; who: string; limit?: string; href?: string; source: string; sourceTitle: string; image?: { src: string; alt: string } };
export type PracticeData = { byId: Record<string, PracticeItem>; general: string[]; models: Record<string, string[]>; niches: Record<string, string[]> };
type Option = { id: string; label: string; note?: string };

/** Brackets mark what the user fills in; they read as fields, not as finished copy. */
function Filled({ text }: { text: string }) {
  return <>{text.split(/(\[[^\]]+\])/g).map((part, i) => part.startsWith('[') && part.endsWith(']')
    ? <mark key={i} className="rounded bg-[#2a2420] px-1 text-[#ffc3a5]">{part}</mark>
    : <span key={i}>{part}</span>)}</>;
}

function Select({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: Option[]; onChange: (v: string) => void }) {
  return <div className="min-w-0 flex-1">
    <label htmlFor={id} className="text-sm font-medium">{label}</label>
    <div className="relative mt-2">
      <select id={id} value={value} onChange={e => onChange(e.target.value)}
        className="min-h-12 w-full appearance-none rounded-xl border border-line-strong bg-bg px-4 pr-10 text-base text-text focus:border-text focus:outline-none">
        {options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
      </select>
      <svg width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted"><path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  </div>;
}

function PracticeCard({ p }: { p: PracticeItem }) {
  return <li className={`rounded-2xl border border-line p-4 sm:p-5 ${p.image ? 'grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]' : ''}`}>
    {p.image && <a href={p.image.src} target="_blank" rel="noopener" className="order-first block overflow-hidden rounded-xl border border-line bg-[#0f0f12] sm:order-last">
      {/* eslint-disable-next-line @next/next/no-img-element -- reviewed library images keep their own aspect ratio */}
      <img src={p.image.src} alt={p.image.alt} loading="lazy" decoding="async" className="h-44 w-full object-contain sm:h-full sm:max-h-56" />
    </a>}
    <div className="min-w-0">
    <p className="text-sm text-dim">{p.href ? <Link href={p.href} className="hover:text-text">{p.context}</Link> : p.context}</p>
    <p className="mt-1.5 leading-7 text-text">{p.text}</p>
    {p.limit && <p className="mt-2 text-sm leading-6 text-muted"><span className="font-medium text-[#ffc3a5]">Evidence limit: </span>{p.limit}</p>}
    <p className="mt-2.5 text-sm text-muted">{p.who} · <a href={p.source} target="_blank" rel="nofollow noopener" className="underline underline-offset-4 hover:text-text">{p.sourceTitle} ↗</a></p>
    </div>
  </li>;
}

function Group({ title, note, items }: { title: string; note?: string; items: PracticeItem[] }) {
  return <section className="mt-7">
    <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-dim">{title}</h3>
    {note && <p className="mt-2 text-sm leading-6 text-muted">{note}</p>}
    {items.length > 0 && <ul className="mt-3 space-y-3">{items.map(p => <PracticeCard key={p.id} p={p} />)}</ul>}
  </section>;
}

export type PaywallExamples = { source: { url: string; checkedAt: string; limits: string }; byNiche: Record<string, { cards: PaywallCard[]; summary: PaywallSummary }> };

export function TemplateBuilder({ variants, niches, models, nicheModels, practices, paywalls }: {
  variants: TemplateVariant[]; niches: Option[]; models?: Option[]; nicheModels?: Record<string, string[]>; practices?: PracticeData; paywalls?: PaywallExamples;
}) {
  const id = useId();
  const [nicheId, setNicheId] = useState(variants[0].niche);
  const allowed = nicheModels?.[nicheId] ?? [];
  const [modelPick, setModelPick] = useState<string | undefined>(variants[0].model);
  const modelId = modelPick && allowed.includes(modelPick) ? modelPick : allowed[0];
  const current = variants.find(v => v.niche === nicheId && v.model === modelId) ?? variants[0];
  const niche = niches.find(n => n.id === nicheId)!;
  const model = models?.find(m => m.id === modelId);
  const all = current.blocks.map(b => `${b.title}\n${b.body}`).join('\n\n');

  // Niche evidence first, then the business model, then what applies everywhere, without repeats.
  const seen = new Set<string>();
  const take = (ids: string[] = [], n: number) => ids.filter(x => !seen.has(x) && seen.add(x)).slice(0, n).map(x => practices!.byId[x]);
  const nicheItems = practices ? take(practices.niches[nicheId], 6) : [];
  const modelItems = practices && modelId ? take(practices.models[modelId], 4) : [];
  const generalItems = practices ? take(practices.general, 5) : [];

  return <>
    <section aria-labelledby={id + '-t'} className="mt-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-line-strong bg-panel p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Select id={id + '-n'} label="Your niche" value={nicheId} options={niches} onChange={setNicheId} />
          {models && <Select id={id + '-m'} label="How you charge" value={modelId!} options={models.filter(m => allowed.includes(m.id))} onChange={setModelPick} />}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">{model?.note ?? 'Filled in for your niche.'}</p>
          <CopyConnection text={all} label="Copy the whole template" />
        </div>
      </div>
      <h2 id={id + '-t'} className="sr-only">Template for {niche.label}{model ? `, ${model.label}` : ''}</h2>
      <div className={current.preview.kind === 'paywall' ? 'mt-8 grid gap-8 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start' : 'mt-8'}>
        <figure className={current.preview.kind === 'paywall' ? 'flex flex-col items-center lg:sticky lg:top-6' : ''}>
          <div key={current.id} className="preview-swap"><TemplatePreview preview={current.preview} /></div>
          <figcaption className={`mt-3 text-xs text-dim ${current.preview.kind === 'paywall' ? 'text-center' : ''}`}>Preview for {niche.label}{model ? ` · ${model.label.toLowerCase()}` : ''}. Drawn from the template, not a real app.</figcaption>
        </figure>
        <div className={current.preview.kind === 'paywall' ? '' : 'mt-8'}>
          <p className="text-sm text-dim" aria-live="polite">The template, ready to copy. <mark className="rounded bg-[#2a2420] px-1 text-[#ffc3a5]">[Highlighted]</mark> parts are yours to replace.</p>
          <ol className="mt-4 space-y-4">{current.blocks.map((b, i) => <li key={current.id + b.title} className="rounded-2xl border border-line p-5">
            <div className="flex items-start justify-between gap-4">
              <h3 className="font-semibold"><span className="me-2 font-mono text-sm text-dim">{String(i + 1).padStart(2, '0')}</span>{b.title}</h3>
              <CopyConnection text={b.body} label="Copy" />
            </div>
            <p className="mt-3 whitespace-pre-line text-[0.975rem] leading-7 text-[#d8d7d5]"><Filled text={b.body} /></p>
          </li>)}</ol>
        </div>
      </div>
    </section>

    {paywalls && <section aria-labelledby={id + '-pw'} className="mt-14">
      <h2 id={id + '-pw'} className="text-2xl font-semibold tracking-tight">What top-earning {niche.label.replace(/ app$/, '')} apps show</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">Real paywalls of high-revenue apps in this category, and what they have in common. Counted from the screenshots, not a promise that copying them converts.</p>
      <div key={nicheId} className="preview-swap"><PaywallGallery niche={niche.label} cards={paywalls.byNiche[nicheId]?.cards ?? []} summary={paywalls.byNiche[nicheId]?.summary ?? []} source={paywalls.source} /></div>
    </section>}

    {practices && <section aria-labelledby={id + '-bp'} className="mt-14 max-w-4xl">
      <h2 id={id + '-bp'} className="text-2xl font-semibold tracking-tight">Best practices for {niche.label.replace(/ app$/, ' apps')}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">From the Sauce library: each point is a reviewed summary of a founder’s, specialist’s or company’s public material, with its evidence limit and source. They are hypotheses to test, not guaranteed results.</p>
      <Group title={`From builders in ${niche.label.replace(/ app$/, '')}`} items={nicheItems}
        note={nicheItems.length ? undefined : 'The library has no evidence yet from builders in this niche for this template. The practices below apply across categories.'} />
      {model && modelItems.length > 0 && <Group title={model.label} items={modelItems} />}
      <Group title="For every product" items={generalItems} />
    </section>}
  </>;
}

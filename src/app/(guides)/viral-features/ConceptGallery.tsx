'use client';

import { useEffect, useState } from 'react';
import { FEATURE_CONCEPTS, conceptPrompt, nicheLabel, type FeatureConcept } from '@/lib/seo/viral-features';
import { CopyPrompt } from './CopyPrompt';
import { ConceptFace } from './FeatureFace';

function ConceptDetail({ concept, onClose }: { concept: FeatureConcept; onClose: () => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; };
  }, [onClose]);
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#08080a] p-3 sm:p-6" onClick={onClose}>
    <div role="dialog" aria-modal="true" aria-labelledby="concept-title" onClick={e => e.stopPropagation()}
      className="grid max-h-[94dvh] w-full max-w-4xl gap-6 overflow-y-auto rounded-3xl border border-line-strong bg-panel p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6)] sm:grid-cols-[17rem_minmax(0,1fr)] sm:p-7">
      <div className="mx-auto w-60 sm:sticky sm:top-0 sm:w-full sm:self-start"><ConceptFace concept={concept} phone /></div>
      <div className="min-w-0">
        <div className="flex items-start justify-between gap-4">
          <p className="pt-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-sauce">Viral feature · works in {concept.examples.length} niches</p>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid size-10 shrink-0 place-items-center rounded-full border border-line bg-bg text-xl text-muted hover:border-line-strong hover:text-text">×</button>
        </div>
        <h2 id="concept-title" className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl"><span aria-hidden="true">{concept.mark} </span>{concept.title}</h2>
        <p className="mt-2 text-lg leading-7 text-text">{concept.pitch}</p>
        <p className="mt-2 text-[0.95rem] leading-7 text-muted">{concept.why}</p>
        {concept.care && <div className="mt-4 rounded-xl border border-[#a16207] bg-[#1f1705] p-3 text-[0.95rem] leading-7">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#fbbf24]">⚠︎ Ship it with care</p>
          <p className="mt-1 text-text">{concept.care}</p>
        </div>}
        <h3 className="mt-6 text-[12px] font-semibold uppercase tracking-[0.14em] text-dim">The same feature in {concept.examples.length} apps</h3>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {concept.examples.map(ex => <li key={ex.name} className="py-3.5">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="rounded-full border border-line bg-bg px-2 py-0.5 text-[12px] text-[#bdbcba]">{nicheLabel(ex.niche)}</span>
              <span className="font-semibold">{ex.name}</span>
            </div>
            <p className="mt-1 text-[0.95rem] leading-7 text-[#d8d7d5]">{ex.moment}</p>
            <p className="text-[0.95rem] font-semibold leading-7 text-sauce">“{ex.hook}”</p>
            <CopyPrompt prompt={conceptPrompt(concept, ex)} hook={ex.hook} compact />
          </li>)}
        </ul>
        {concept.proof.length > 0 && <div className="mt-4">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-dim">Apps that shipped it</p>
          {concept.proof.map(p => <p key={p} className="mt-1 text-sm leading-6 text-muted">{p}</p>)}
        </div>}
      </div>
    </div>
  </div>;
}

/** The cross-niche viral features: one card each, opened in a dialog that lists the same feature in every niche. */
export function ConceptGallery() {
  const [open, setOpen] = useState<FeatureConcept | null>(null);

  // A link to /viral-features#famous-voice (the hero cards use these) opens that feature.
  useEffect(() => {
    const apply = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      const concept = FEATURE_CONCEPTS.find(c => c.id === id);
      if (concept) setOpen(concept);
    };
    const frame = requestAnimationFrame(apply);
    window.addEventListener('hashchange', apply);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('hashchange', apply); };
  }, []);

  const show = (concept: FeatureConcept | null) => {
    setOpen(concept);
    history.replaceState(null, '', concept ? '#' + concept.id : location.pathname);
  };

  return <>
    <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {FEATURE_CONCEPTS.map(c => <li key={c.id} id={c.id} className="scroll-mt-24">
        <button type="button" onClick={() => show(c)} aria-label={`${c.title}: see it in ${c.examples.length} niches`}
          className="block w-full rounded-2xl transition duration-200 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(0,0,0,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce motion-reduce:transition-none motion-reduce:hover:translate-y-0">
          <ConceptFace concept={c} />
        </button>
      </li>)}
    </ul>
    {open && <ConceptDetail concept={open} onClose={() => show(null)} />}
  </>;
}

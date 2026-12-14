'use client';

import Link from '@/components/Link';
import { useEffect, useId, useRef, useState } from 'react';
import { GROWTH_TOOLS, type GrowthTool } from '@/lib/growth-tools';

function ToolIcon({ slug }: { slug: string }) {
  return <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true" focusable="false">
    {slug === 'views-to-mrr' ? <>
      <rect x="5" y="6" width="26" height="19" rx="5" fill="#34231c" stroke="#d78357" strokeWidth="1.5" />
      <path d="m15 11 7 4.5-7 4.5v-9Z" fill="#ffc09b" />
      <path d="M12 27h23v8H12z" fill="#221b17" />
      <rect x="15" y="25" width="4" height="9" rx="1.5" fill="#b46742" />
      <rect x="22" y="20" width="4" height="14" rx="1.5" fill="#ef9562" />
      <rect x="29" y="14" width="4" height="20" rx="1.5" fill="#ffd3b5" stroke="#221b17" strokeWidth="2" paintOrder="stroke" />
    </> : slug === 'creator-deal' ? <>
      <rect x="5" y="5" width="21" height="28" rx="4" fill="#34231c" stroke="#d78357" strokeWidth="1.5" />
      <path d="M10 12h10M10 17h7M10 23h5" stroke="#ffc09b" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="28" cy="27" r="10" fill="#ffd3b5" stroke="#221b17" strokeWidth="2" />
      <path d="m24 31 8-8" stroke="#56301e" strokeWidth="2" strokeLinecap="round" />
      <circle cx="25" cy="24" r="1.5" fill="#56301e" /><circle cx="31" cy="30" r="1.5" fill="#56301e" />
    </> : slug === 'ai-app-profit' ? <>
      <rect x="8" y="8" width="24" height="24" rx="6" fill="#243d35" stroke="#77bda5" strokeWidth="1.5" />
      <path d="M14 3v5m6-5v5m6-5v5M14 32v5m6-5v5m6-5v5M3 14h5m-5 6h5m-5 6h5m24-12h5m-5 6h5m-5 6h5" stroke="#77bda5" strokeWidth="1.5" />
      <path d="m23 12-9 10h6l-3 6 10-11h-7l3-5Z" fill="#b2e9d5" />
    </> : slug === 'influencer-profit' ? <>
      <rect x="5" y="4" width="20" height="31" rx="5" fill="#243d35" stroke="#77bda5" strokeWidth="1.5" />
      <circle cx="15" cy="14" r="4" fill="#b2e9d5" />
      <path d="M8.5 27c.8-4.2 3.2-6.5 6.5-6.5s5.7 2.3 6.5 6.5" stroke="#b2e9d5" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="28" cy="27" r="9" fill="#b2e9d5" stroke="#16231e" strokeWidth="2" />
      <path d="M28 21.5v11m3-8.5c-.4-1.2-1.6-1.8-3-1.8-1.7 0-2.9.9-2.9 2.1 0 2.9 6 1.6 6 4.6 0 1.2-1.3 2.1-3.1 2.1-1.5 0-2.7-.7-3.1-1.9" stroke="#173c2f" strokeWidth="1.6" strokeLinecap="round" />
    </> : ['ltv', 'app-store-fees', 'trial-to-paid', 'churn-to-lifetime'].includes(slug) ? <>
      <rect x="6" y="4" width="22" height="31" rx="5" fill={slug === 'app-store-fees' || slug === 'churn-to-lifetime' ? '#243d35' : '#34231c'} stroke={slug === 'app-store-fees' || slug === 'churn-to-lifetime' ? '#77bda5' : '#d78357'} strokeWidth="1.5" />
      <rect x="10" y="8" width="14" height="7" rx="2" fill={slug === 'app-store-fees' || slug === 'churn-to-lifetime' ? '#b2e9d5' : '#ffc09b'} />
      <path d="M11 20h2m4 0h2m4 0h0M11 25h2m4 0h2M11 30h2m4 0h2" stroke={slug === 'app-store-fees' || slug === 'churn-to-lifetime' ? '#b2e9d5' : '#ffc09b'} strokeWidth="2" strokeLinecap="round" />
      {slug === 'churn-to-lifetime' || slug === 'ltv' ? <path d="M24 34c3-9 7-13 12-14" stroke="#ffd3b5" strokeWidth="2.5" strokeLinecap="round" fill="none" /> : <circle cx="30" cy="29" r="7" fill="#ffd3b5" stroke="#221b17" strokeWidth="2" />}
    </> : slug === 'creative-testing' ? <>
      <rect x="4" y="9" width="17" height="24" rx="4" fill="#221b17" stroke="#b46742" strokeWidth="1.5" transform="rotate(-8 12 21)" />
      <rect x="11" y="6" width="17" height="24" rx="4" fill="#34231c" stroke="#d78357" strokeWidth="1.5" />
      <path d="m17.5 14 5 3-5 3v-6Z" fill="#ffc09b" />
      <circle cx="29" cy="28" r="8" fill="#ffd3b5" stroke="#221b17" strokeWidth="2" />
      <path d="m25.5 28 2.5 2.5 4.5-5" stroke="#56301e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </> : slug === 'roas-calculator' ? <>
      <rect x="4" y="5" width="32" height="30" rx="6" fill="#34231c" stroke="#d78357" strokeWidth="1.5" />
      <path d="M10 24h20" stroke="#6b4a3a" strokeWidth="5" strokeLinecap="round" />
      <path d="M10 24h9" stroke="#b46742" strokeWidth="5" strokeLinecap="round" />
      <path d="M19 17v14" stroke="#ffe9da" strokeWidth="2" strokeLinecap="round" />
      <circle cx="27" cy="24" r="4.5" fill="#ffd3b5" stroke="#221b17" strokeWidth="2" />
      <path d="M10 13h8m3 0h3" stroke="#ffc09b" strokeWidth="2" strokeLinecap="round" />
    </> : slug === 'cpm-calculator' ? <>
      <rect x="4" y="5" width="32" height="30" rx="6" fill="#243d35" stroke="#77bda5" strokeWidth="1.5" />
      <path d="M9 18c3.2-4.6 6.9-6.9 11-6.9S27.8 13.4 31 18c-3.2 4.6-6.9 6.9-11 6.9S12.2 22.6 9 18Z" fill="#16231e" stroke="#b2e9d5" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="20" cy="18" r="3.2" fill="#b2e9d5" />
      <path d="M10 30h4m3 0h6m3 0h4" stroke="#b2e9d5" strokeWidth="2" strokeLinecap="round" />
    </> : slug === 'subscription-pricing' ? <>
      <rect x="4" y="8" width="23" height="24" rx="4" fill="#34231c" stroke="#d78357" strokeWidth="1.5" />
      <path d="M4 15h23M11 5v6M21 5v6" stroke="#ffc09b" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M10 21h3m4 0h3m-10 5h3" stroke="#ffc09b" strokeWidth="2" strokeLinecap="round" />
      <rect x="22" y="20" width="13" height="15" rx="3" fill="#ffd3b5" stroke="#221b17" strokeWidth="1.5" /><path d="M26 25h5m-5 5h5" stroke="#56301e" strokeWidth="1.5" />
    </> : <>
      <path d="M10 6h15a3 3 0 0 1 3 3v25l-4-2.5-4 2.5-4-2.5-4 2.5-4-2.5V9a3 3 0 0 1 2-3Z" fill="#243d35" stroke="#77bda5" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M13 12h9m-9 5h5" stroke="#b2e9d5" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="28" cy="25" r="9" fill="#b2e9d5" stroke="#16231e" strokeWidth="2" />
      <path d="m24 25 2.5 2.5L32 22" stroke="#173c2f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </>}
  </svg>;
}

export function ToolsMenu({ active = false }: { active?: boolean }) {
  const [open, setOpen] = useState(false);
  const [toolList,setToolList]=useState<readonly GrowthTool[]>(GROWTH_TOOLS);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(()=>{
    if(!open)return;
    const controller=new AbortController();
    fetch('/api/growth-tools',{cache:'no-store',signal:controller.signal}).then(r=>r.ok?r.json():null).then((items:GrowthTool[]|null)=>{if(items)setToolList(items);}).catch(()=>{});
    return()=>controller.abort();
  },[open]);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => { if (!container.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [open]);
  return <div className="relative shrink-0" ref={container} onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={event => {
    if (event.key === 'Escape' && open) { event.preventDefault(); setOpen(false); trigger.current?.focus(); }
  }}>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-2 py-2 text-sm transition-colors hover:bg-panel-strong hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce sm:px-3 ${active || open ? 'text-sauce' : 'text-muted'}`}>
      Tools <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}><path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </button>
    <div id={id} hidden={!open} className="absolute left-0 top-full z-50 mt-2 max-h-[calc(100dvh-160px)] w-[min(300px,calc(100vw-32px))] overflow-y-auto rounded-2xl border border-[#38383e] bg-[#141418] p-2 shadow-xl sm:left-auto sm:right-0">
      <p className="px-3 pt-2 pb-1 text-xs text-muted">Free tools for makers</p>
      {toolList.map(tool => <Link key={tool.slug} href={'/tools/'+tool.slug} onClick={() => setOpen(false)} className="group flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-[#232329] focus-visible:outline-2 focus-visible:outline-sauce">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border transition-colors ${tool.accent === 'mint' ? 'border-[#2e433b] bg-[#16231e] group-hover:border-[#527d6c]' : 'border-[#493328] bg-[#221b17] group-hover:border-[#936144]'}`}><ToolIcon slug={tool.slug} /></span>
        <span><span className="block text-sm font-medium text-text">{tool.name}</span><span className="mt-1 block text-xs text-muted">{tool.short}</span></span>
      </Link>)}
      <Link href="/tools" onClick={() => setOpen(false)} className="mt-1 block rounded-xl border-t border-line px-3 py-3 text-sm text-muted hover:bg-[#232329] hover:text-text">Explore all tools <span aria-hidden="true">↗</span></Link>
    </div>
  </div>;
}

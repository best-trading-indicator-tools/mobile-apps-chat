import Link from 'next/link';
import Image from 'next/image';
import type { ToolCard } from '@/lib/seo/page-tools';

/** "Tools for this page": up to four calculators, checkers or references for the current topic. */
export function PageTools({ tools, heading = 'Tools for this page' }: { tools: ToolCard[]; heading?: string }) {
  if (!tools.length) return null;
  return <nav aria-labelledby="page-tools" className="mt-10">
    <h2 id="page-tools" className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">{heading}</h2>
    <ul className="mt-3 grid gap-3 sm:grid-cols-2">{tools.map(t => <li key={t.href}>
      <Link href={t.href} className="group flex h-full items-start gap-4 rounded-2xl border border-line-strong bg-panel p-4 hover:border-sauce">
        {t.image
          ? <Image src={t.image} alt="" width={96} height={60} unoptimized className="h-[60px] w-24 shrink-0 rounded-lg border border-line object-cover" />
          : <span aria-hidden="true" className="grid h-[60px] w-24 shrink-0 place-items-center rounded-lg border border-line bg-[#141418] text-2xl text-sauce">{t.kind === 'Growth IQ quiz' ? '?' : t.kind.startsWith('Rule') ? '§' : '↗'}</span>}
        <span className="min-w-0">
          <span className="block text-xs uppercase tracking-[0.12em] text-dim">{t.kind}</span>
          <span className="mt-0.5 block font-semibold leading-snug group-hover:text-sauce">{t.title}</span>
          <span className="mt-1 block text-sm leading-6 text-muted">{t.short}</span>
        </span>
      </Link>
    </li>)}</ul>
  </nav>;
}

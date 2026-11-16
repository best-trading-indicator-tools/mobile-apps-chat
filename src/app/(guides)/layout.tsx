import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';

const NAV = [
  { href: '/directory', label: 'Mentors' },
  { href: '/playbooks', label: 'Playbooks' },
  { href: '/tools', label: 'Tools' },
  { href: '/glossary', label: 'Glossary' },
  { href: '/blog', label: 'Blog' },
];

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-bg text-text">
    <header className="border-b border-line">
      <nav aria-label="Main" className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3 sm:py-4">
        <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
        <Link href="/start" className="order-2 rounded-full bg-sauce px-3 py-1.5 text-sm font-medium text-bg sm:order-3">Find your mentor ↗</Link>
        <div className="order-3 -mx-5 flex w-full gap-5 overflow-x-auto px-5 text-sm sm:order-2 sm:mx-0 sm:ml-auto sm:w-auto sm:px-0">
          {NAV.map(item => <Link key={item.href} href={item.href} className="shrink-0 py-2 text-muted hover:text-text">{item.label}</Link>)}
        </div>
      </nav>
    </header>
    {children}
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-5 py-8 text-xs text-dim sm:flex-row sm:justify-between">
        <nav aria-label="Reference" className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href="/revenue-index" className="hover:text-text">Revenue Index</Link>
          <Link href="/apps" className="hover:text-text">Apps</Link>
          <Link href="/vs" className="hover:text-text">Comparisons</Link>
          <Link href="/methodology" className="hover:text-text">Methodology</Link>
          <Link href="/press" className="hover:text-text">Press kit</Link>
          <Link href="/connect" className="hover:text-text">MCP & skill</Link>
        </nav>
        <p className="max-w-md sm:text-right">Independent project, not affiliated with or endorsed by the founders featured. Revenue figures are self-reported public claims. Answers are AI-generated and can be wrong.</p>
      </div>
    </footer>
  </div>;
}

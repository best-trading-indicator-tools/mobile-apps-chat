import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { ToolsMenu } from '@/components/ToolsMenu';

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-bg text-text">
    <header className="relative z-30 border-b border-line">
      <nav aria-label="Blog navigation" className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
        <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
        <div className="flex w-full items-center justify-between gap-4 text-sm sm:w-auto"><ToolsMenu /><Link href="/blog" className="text-sauce">Blog</Link><Link href="/start" className="text-muted hover:text-text">Find a mentor ↗</Link></div>
      </nav>
    </header>
    {children}
  </div>;
}

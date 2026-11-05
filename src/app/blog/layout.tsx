import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-bg text-text">
    <header className="border-b border-line">
      <nav aria-label="Blog navigation" className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
        <div className="flex items-center gap-4 text-sm"><Link href="/blog" className="text-sauce">Blog</Link><Link href="/tools" className="text-muted hover:text-text">Tools</Link><Link href="/start" className="text-muted hover:text-text">Find a mentor ↗</Link></div>
      </nav>
    </header>
    {children}
  </div>;
}

import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-bg text-text">
    <header className="border-b border-line"><nav aria-label="Tools navigation" className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-5 py-4">
      <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
      <div className="flex gap-4 text-sm"><Link href="/tools" className="text-sauce">Tools</Link><Link href="/blog">Blog</Link><Link href="/start">Mentors ↗</Link></div>
    </nav></header>{children}
  </div>;
}

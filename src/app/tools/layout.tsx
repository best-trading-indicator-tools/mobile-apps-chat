import Link from 'next/link';
import { SauceLogo } from '@/components/SauceLogo';
import { ToolsMenu } from '@/components/ToolsMenu';
import { ToolUsage } from '@/components/ToolUsage';

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-bg text-text"><ToolUsage />
    <header className="relative z-30 border-b border-line"><nav aria-label="Tools navigation" className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-5 py-4">
      <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
      <div className="flex w-full items-center justify-between gap-4 text-sm sm:w-auto"><ToolsMenu active /><Link href="/blog" className="py-2 text-muted hover:text-text">Blog</Link><Link href="/start" className="py-2 text-muted hover:text-text">Mentors ↗</Link></div>
    </nav></header>{children}
  </div>;
}

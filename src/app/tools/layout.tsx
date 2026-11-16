import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import { ToolUsage } from '@/components/ToolUsage';

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-dvh flex-col bg-bg text-text"><ToolUsage />
    <SiteHeader width="max-w-[1240px]" />
    <div className="flex-1">{children}</div>
    <SiteFooter width="max-w-[1240px]" />
  </div>;
}

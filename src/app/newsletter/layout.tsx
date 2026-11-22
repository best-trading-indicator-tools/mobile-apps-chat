import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';

export default function NewsletterLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-dvh flex-col bg-bg text-text">
    <SiteHeader />
    <div className="flex-1">{children}</div>
    <SiteFooter />
  </div>;
}

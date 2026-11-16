import { SiteFooter } from '@/components/site/SiteFooter';
import { SiteHeader } from '@/components/site/SiteHeader';
import styles from "./directory.module.css";

const PAGE_LINKS = [{ href: '/directory#connector', label: 'Research connector', note: 'Free MCP server for your own assistant' }];

export default function DirectoryLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-dvh flex-col">
    <SiteHeader pageLinks={PAGE_LINKS} />
    <div className={`${styles.shell} flex-1`}><main className={styles.main}>{children}</main></div>
    <SiteFooter />
  </div>;
}

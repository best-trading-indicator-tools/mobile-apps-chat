import Link from '@/components/Link';
import { SauceLogo } from '@/components/SauceLogo';
import { GROWTH_TOOLS } from '@/lib/growth-tools';
import { FOOTER_EXTRA, NAV_GROUPS, TOOLS_GROUP_LABEL, type NavGroup } from '@/lib/site-nav';
import { X_PROFILE } from '@/lib/seo/site';

// Released-at-launch tools only; scheduled tools appear in the header menu once live.
const TOOLS: NavGroup = {
  id: 'tools', label: TOOLS_GROUP_LABEL,
  links: [...GROWTH_TOOLS.map(t => ({ href: '/tools/' + t.slug, label: t.name })), { href: '/tools', label: 'All tools' }],
};

export function SiteFooter({ width = 'max-w-6xl' }: { width?: string }) {
  const columns = [NAV_GROUPS[0], TOOLS, ...NAV_GROUPS.slice(1), ...FOOTER_EXTRA];
  return <footer className="relative z-10 border-t border-line bg-bg">
    <div className={`mx-auto ${width} px-4 py-12 sm:px-6`}>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_repeat(5,minmax(0,1fr))]">
        <div className="max-w-xs">
          <Link href="/" aria-label="GimmeTheSauce home"><SauceLogo compact /></Link>
          <p className="mt-4 text-sm leading-6 text-muted">AI mentors for app and SaaS makers, grounded in founders’ public playbooks.</p>
          <a href={X_PROFILE} rel="noopener" target="_blank" className="mt-4 inline-block text-sm text-muted underline underline-offset-4 hover:text-text">Follow on X ↗</a>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-5">
          {columns.map(group => <nav key={group.id} aria-label={group.label}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">{group.label}</h2>
            <ul className="mt-3 space-y-2.5">{group.links.map(link => <li key={link.href}>
              <Link href={link.href} className="text-sm text-muted hover:text-text">{link.label}</Link>
            </li>)}</ul>
          </nav>)}
        </div>
      </div>
      <p className="mt-12 border-t border-line pt-6 text-xs leading-6 text-dim">
        Independent project, not affiliated with or endorsed by the founders featured. Revenue figures are self-reported public claims. Answers are AI-generated and can be wrong.
      </p>
    </div>
  </footer>;
}

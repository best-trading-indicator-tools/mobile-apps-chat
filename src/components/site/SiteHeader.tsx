'use client';
import Link from '@/components/Link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { SauceLogo } from '@/components/SauceLogo';
import { GROWTH_TOOLS, type GrowthTool } from '@/lib/growth-tools';
import { COURSE_LINK, NAV_GROUPS, TOOLS_GROUP_LABEL, menuSections, toolLinks, type NavGroup, type NavLink } from '@/lib/site-nav';

type Props = {
  /** Same-page anchors: shown first in the Mentors menu, or as their own menu when pageLabel is set. */
  pageLinks?: NavLink[];
  pageLabel?: string;
  /** Extra controls shown before the main action on wide screens and in the mobile menu. */
  actions?: ReactNode;
  /** Replaces the default "Find your mentor" action (the homepage sends people to its roast box). */
  primary?: ReactNode;
  width?: string;
};

function useReleasedTools(open: boolean) {
  const [tools, setTools] = useState<readonly GrowthTool[]>(GROWTH_TOOLS);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch('/api/growth-tools', { cache: 'no-store', signal: controller.signal })
      .then(r => (r.ok ? r.json() : null)).then((items: GrowthTool[] | null) => { if (items) setTools(items); }).catch(() => {});
    return () => controller.abort();
  }, [open]);
  return tools;
}

function isActive(pathname: string, href: string) {
  const path = href.split('#')[0];
  return path !== '/' && (pathname === path || pathname.startsWith(path + '/'));
}

function Chevron({ open }: { open: boolean }) {
  return <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}><path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function MenuLink({ link, active, onNavigate }: { link: NavLink; active: boolean; onNavigate: () => void }) {
  return <Link href={link.href} onClick={onNavigate} aria-current={active ? 'page' : undefined}
    className="block rounded-xl px-3 py-2.5 hover:bg-[#232329] focus-visible:outline-2 focus-visible:outline-sauce">
    <span className={`block text-sm font-medium ${active || link.featured ? 'text-sauce' : 'text-text'}`}>{link.label}</span>
    {link.note && <span className="mt-0.5 block text-xs text-muted">{link.note}</span>}
  </Link>;
}

function DesktopMenu({ group, pathname, openId, setOpenId }: { group: NavGroup; pathname: string; openId: string | null; setOpenId: (id: string | null) => void }) {
  const id = useId();
  const open = openId === group.id;
  const active = group.links.some(link => isActive(pathname, link.href));
  const { sections, rest } = menuSections(group.links);
  const current = Math.max(0, sections.findIndex(section => section.links.some(link => isActive(pathname, link.href))));
  // null = the submenu holding the current page (or the first); reset each time the menu opens.
  const [picked, setShown] = useState<number | null>(null);
  const shown = picked ?? current;
  const close = () => setOpenId(null);
  return <div className="relative" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
    <button type="button" aria-expanded={open} aria-controls={id} onClick={() => { setShown(null); setOpenId(open ? null : group.id); }}
      className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-2 text-sm hover:bg-panel-strong hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce ${open || active ? 'text-text' : 'text-muted'}`}>
      {group.label}<Chevron open={open} />
    </button>
    {sections.length < 2
      ? <div id={id} hidden={!open} className="absolute left-0 top-full z-50 mt-2 w-[300px] rounded-2xl border border-[#38383e] bg-[#141418] p-2 shadow-xl">
        {group.links.map(link => <MenuLink key={link.href} link={link} active={isActive(pathname, link.href)} onNavigate={close} />)}
      </div>
      : <div id={id} hidden={!open} className="absolute left-1/2 top-full z-50 mt-2 w-[540px] -translate-x-1/2 rounded-2xl border border-[#38383e] bg-[#141418] p-2 shadow-xl">
        <div className="grid grid-cols-[180px_1fr] gap-2">
          <div className="border-e border-[#2a2a30] pe-2">
            {sections.map((section, index) => {
              const selected = index === shown;
              const hasCurrent = section.links.some(link => isActive(pathname, link.href));
              return <button key={section.label} type="button" aria-expanded={selected} aria-controls={id + '-panel'}
                onMouseEnter={() => setShown(index)} onFocus={() => setShown(index)} onClick={() => setShown(index)}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-sauce ${selected ? 'bg-[#232329] text-text' : 'text-muted hover:bg-[#1c1c21] hover:text-text'}`}>
                <span className={hasCurrent ? 'text-sauce' : undefined}>{section.label}</span>
                <span className="text-xs text-dim">{section.links.length}<span aria-hidden="true" className="ms-1.5">›</span></span>
              </button>;
            })}
          </div>
          <div id={id + '-panel'} role="group" aria-label={sections[shown]?.label} className="max-h-[70vh] overflow-y-auto">
            {sections[shown]?.links.map(link => <MenuLink key={link.href} link={link} active={isActive(pathname, link.href)} onNavigate={close} />)}
          </div>
        </div>
        {rest.length > 0 && <div className="mt-2 border-t border-[#2a2a30] pt-2">
          {rest.map(link => <MenuLink key={link.href} link={link} active={isActive(pathname, link.href)} onNavigate={close} />)}
        </div>}
      </div>}
  </div>;
}

/** Mobile menu body of one group: flat links, or one collapsible block per submenu. */
function MobileGroupLinks({ group, pathname, onNavigate }: { group: NavGroup; pathname: string; onNavigate: () => void }) {
  const { sections, rest } = menuSections(group.links);
  if (sections.length < 2) return <>{group.links.map(link => <MenuLink key={link.href} link={link} active={isActive(pathname, link.href)} onNavigate={onNavigate} />)}</>;
  return <>
    {sections.map(section => <details key={section.label} open={section.links.some(link => isActive(pathname, link.href))} className="group/section">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-text hover:bg-[#232329] focus-visible:outline-2 focus-visible:outline-sauce [&::-webkit-details-marker]:hidden">
        {section.label}
        <span className="flex items-center gap-1.5 text-xs text-dim">{section.links.length}<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" className="transition-transform group-open/section:rotate-180 motion-reduce:transition-none"><path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
      </summary>
      <div className="ms-3 border-s border-line ps-1">{section.links.map(link => <MenuLink key={link.href} link={link} active={isActive(pathname, link.href)} onNavigate={onNavigate} />)}</div>
    </details>)}
    {rest.map(link => <MenuLink key={link.href} link={link} active={isActive(pathname, link.href)} onNavigate={onNavigate} />)}
  </>;
}

export function SiteHeader({ pageLinks = [], pageLabel, actions, primary, width = 'max-w-6xl' }: Props) {
  const pathname = usePathname() ?? '/';
  const onStart = pathname === '/start';
  const [openId, setOpenId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const panelId = useId();
  const burger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const tools = useReleasedTools(openId === 'tools' || mobileOpen);
  const ownMenu = pageLabel && pageLinks.length > 0;
  const groups: NavGroup[] = [
    ...(ownMenu ? [{ id: 'page', label: pageLabel, links: pageLinks }] : []),
    { ...NAV_GROUPS[0], links: [...NAV_GROUPS[0].links.filter(link => link.featured), ...(ownMenu ? [] : pageLinks), ...NAV_GROUPS[0].links.filter(link => !link.featured)] },
    { id: 'tools', label: TOOLS_GROUP_LABEL, links: toolLinks(tools) },
    ...NAV_GROUPS.slice(1),
  ];

  useEffect(() => {
    if (!openId) return;
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpenId(null); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [openId]);

  // The mobile menu is a modal sheet: lock the page behind it, trap focus, restore focus on close.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panel.current?.querySelector<HTMLElement>('button, a')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMobileOpen(false); return; }
      if (event.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')];
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    const button = burger.current;
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', onKey); button?.focus(); };
  }, [mobileOpen]);

  // No backdrop-filter here: it would turn the header into the containing block of the fixed mobile sheet.
  return <header className="relative z-40 border-b border-line bg-bg">
    <nav aria-label="Main" className={`mx-auto flex ${width} items-center justify-between gap-3 px-4 py-3 sm:px-6`}>
      <Link href="/" aria-label="GimmeTheSauce home" className="shrink-0"><SauceLogo compact eager /></Link>
      <div className="hidden items-center gap-1 lg:flex">
        <Link href={COURSE_LINK.href} aria-current={isActive(pathname, COURSE_LINK.href) ? 'page' : undefined}
          className={`inline-flex min-h-10 items-center rounded-full px-3 py-2 text-sm hover:bg-panel-strong hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sauce ${isActive(pathname, COURSE_LINK.href) ? 'text-text' : 'text-muted'}`}>{COURSE_LINK.label}</Link>
        {groups.map(group => <DesktopMenu key={group.id} group={group} pathname={pathname} openId={openId} setOpenId={setOpenId} />)}
      </div>
      <div className="flex items-center gap-2">
        {actions && <div className="hidden items-center gap-2 lg:flex">{actions}</div>}
        {primary}
        {!primary && !onStart && <Link href="/start" className="inline-flex min-h-10 items-center whitespace-nowrap rounded-full bg-sauce px-3.5 py-2 text-sm font-semibold text-bg hover:bg-[#ff824d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text sm:px-4">
          <span className="hidden max-[359px]:inline">Start</span><span className="max-[359px]:hidden sm:hidden">Find a mentor</span><span className="hidden sm:inline">Find your mentor</span><span aria-hidden="true" className="ms-1">↗</span>
        </Link>}
        <button ref={burger} type="button" aria-expanded={mobileOpen} aria-controls={panelId} aria-label="Open menu" onClick={() => setMobileOpen(true)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-text hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-sauce lg:hidden">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
    </nav>

    {mobileOpen && <div id={panelId} ref={panel} role="dialog" aria-modal="true" aria-label="Site menu" className="fixed inset-0 z-[70] overflow-y-auto bg-bg lg:hidden">
      <div className="sticky top-0 flex items-center justify-between border-b border-line bg-bg px-4 py-3 sm:px-6">
        <Link href="/" aria-label="GimmeTheSauce home" onClick={() => setMobileOpen(false)}><SauceLogo compact /></Link>
        <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line text-text hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-sauce">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        </button>
      </div>
      <div className="mx-auto max-w-2xl px-4 pb-10 pt-4 sm:px-6">
        {primary && <div className="flex justify-center" onClick={() => setMobileOpen(false)}>{primary}</div>}
        {!primary && !onStart && <Link href="/start" onClick={() => setMobileOpen(false)} className="flex min-h-12 items-center justify-center rounded-full bg-sauce px-5 font-semibold text-bg">Find your mentor ↗</Link>}
        {actions && <div className="mt-3 flex flex-wrap items-center gap-2" onClick={() => setMobileOpen(false)}>{actions}</div>}
        <Link href={COURSE_LINK.href} onClick={() => setMobileOpen(false)} className="mt-3 flex min-h-12 items-center justify-between rounded-2xl border border-line bg-panel px-4 py-3 hover:bg-panel-strong focus-visible:outline-2 focus-visible:outline-sauce">
          <span><span className="block font-semibold">{COURSE_LINK.label}</span><span className="block text-xs text-muted">{COURSE_LINK.note}</span></span><span aria-hidden="true" className="text-sauce">→</span>
        </Link>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {groups.map(group => <section key={group.id} aria-labelledby={panelId + group.id}>
            <h2 id={panelId + group.id} className="px-3 text-xs font-semibold uppercase tracking-[0.16em] text-dim">{group.label}</h2>
            <div className="mt-2"><MobileGroupLinks group={group} pathname={pathname} onNavigate={() => setMobileOpen(false)} /></div>
          </section>)}
        </div>
      </div>
    </div>}
  </header>;
}

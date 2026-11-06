"use client";

import Link from "next/link";
import { SauceLogo } from "./SauceLogo";
import { openAppProfiles } from "./app-profile-store";
import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { personaConversations, searchConversations, type Conversation, type HistorySnapshot } from "@/lib/chat-history";
import { personaExpertise, type Founder } from "@/lib/founders";
import { PERSONA_TOPICS, discoveryPersona, filterPersonas, type PersonaFilters } from "@/lib/persona-discovery";
import { getPersonaFilters, usePersonaFilters } from "./persona-filter-store";
import { getSidebarPins, useSidebarPins } from "./sidebar-pins-store";
import { availableSidebarPins, sidebarPinKey, type SidebarPin } from "@/lib/sidebar-pins";

export function HistoryIcon({ name, size = 18 }: { name: "plus" | "search" | "chevron" | "chat" | "edit" | "trash" | "sidebar" | "close" | "pin" | "up" | "down"; size?: number }) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    search: "m16.5 16.5 4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
    chevron: "m9 5 7 7-7 7",
    chat: "M21 15a3 3 0 0 1-3 3H8l-5 3V7a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8ZM7.5 9h9M7.5 13h6",
    edit: "m14 5 5 5M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15l-1 5Z",
    trash: "M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7",
    sidebar: "M8 3v18M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z",
    close: "m6 6 12 12M6 18 18 6",
    pin: "m16 3 5 5-4 2-3 5-2 1-4-4 1-2 5-3 2-4ZM8 16l-5 5",
    up: "M12 19V5m-6 6 6-6 6 6",
    down: "M12 5v14m-6-6 6 6 6-6",
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={paths[name]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

type Props = {
  roster: Founder[];
  founder: Founder;
  snapshot: HistorySnapshot;
  activeId?: string;
  mobileOpen: boolean;
  onClose: () => void;
  onSelect: (chat: Conversation) => void;
  onNew: (slug: string) => void;
  onRename: (chat: Conversation, title: string) => void;
  onDelete: (chat: Conversation) => void;
  onRestore: (chat: Conversation) => void;
};

export function PersonaSidebar({ roster, founder, snapshot, activeId, mobileOpen, onClose, onSelect, onNew, onRename, onDelete, onRestore }: Props) {
  const slugs = useMemo(() => roster.map(persona => persona.slug), [roster]);
  const pins = useSidebarPins(slugs);
  const [expanded, setExpanded] = useState<string[]>([founder.slug]);
  const filters = usePersonaFilters();
  const search = filters.q;
  const setSearch = (q: string) => getPersonaFilters().update({ q });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const discovery = useMemo(() => roster.map(discoveryPersona), [roster]);
  const [menu, setMenu] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [trash, setTrash] = useState(false);
  const [deleted, setDeleted] = useState<Conversation | null>(null);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    panel?.querySelector<HTMLButtonElement>("button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !panel) return;
      const items = Array.from(panel.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, select')).filter(item => item.getClientRects().length > 0);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); previous?.focus(); };
  }, [mobileOpen, onClose]);

  useEffect(() => {
    if (!menu) return;
    const close = (event: MouseEvent) => { if (!(event.target as Element).closest("[data-chat-actions]")) setMenu(null); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenu(null); };
    document.addEventListener("click", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", escape); };
  }, [menu]);

  const query = search.trim().toLowerCase();
  const matchingNames = new Set(filterPersonas(discovery, filters).map(persona => persona.slug));
  const visibleProjects = filterPersonas(discovery, { ...filters, q: "" }).map(item => {
    const persona = roster.find(candidate => candidate.slug === item.slug)!;
    return { persona, chats: searchConversations(personaConversations(snapshot, persona.slug), search) };
  }).filter(({ persona, chats }) => !query || chats.length || matchingNames.has(persona.slug));
  const activeFilters = Number(filters.topic !== "all") + Number(filters.product !== "all") + Number(filters.kind !== "all") + Number(filters.sort !== "popular");
  const hasFilters = activeFilters > 0 || !!search;
  const currentHidden = !visibleProjects.some(({ persona }) => persona.slug === founder.slug);
  const deletedChats = snapshot.conversations.filter(chat => chat.deletedAt).sort((a, b) => b.deletedAt! - a.deletedAt!);

  const pinnedKeys = new Set(pins.items.map(sidebarPinKey));
  const visiblePins = availableSidebarPins(pins.items, new Set(slugs), snapshot.conversations).filter(pin => {
    const project = visibleProjects.find(item => item.persona.slug === pin.slug);
    return project && (pin.kind === "persona" || project.chats.some(chat => chat.id === pin.id) || (!!query && matchingNames.has(pin.slug)));
  });
  const visiblePinKeys = visiblePins.map(sidebarPinKey);
  const unpinnedProjects = visibleProjects.filter(({ persona }) => !pinnedKeys.has(sidebarPinKey({ kind: "persona", slug: persona.slug })));

  function pinActions(pin: SidebarPin) {
    const key = sidebarPinKey(pin);
    const pinned = pinnedKeys.has(key);
    const position = visiblePinKeys.indexOf(key);
    const actionClass = "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted hover:bg-panel-strong disabled:opacity-35 disabled:hover:bg-panel";
    return <>
      <button onClick={() => { getSidebarPins(slugs).setPinned(pin, !pinned); setMenu(null); }} className={actionClass}><HistoryIcon name="pin" size={14} />{pinned ? "Unpin" : pin.kind === "persona" ? "Pin persona" : "Pin chat"}</button>
      {pinned && <>
        <button disabled={position <= 0} onClick={() => { getSidebarPins(slugs).move(pin, -1, visiblePinKeys); setMenu(null); }} className={actionClass}><HistoryIcon name="up" size={14} />Move up</button>
        <button disabled={position < 0 || position === visiblePins.length - 1} onClick={() => { getSidebarPins(slugs).move(pin, 1, visiblePinKeys); setMenu(null); }} className={actionClass}><HistoryIcon name="down" size={14} />Move down</button>
      </>}
    </>;
  }

  function chatRow(chat: Conversation, persona: Founder, shortcut = false) {
    const pin: SidebarPin = { kind: "chat", slug: chat.slug, id: chat.id };
    const key = `${shortcut ? "shortcut" : "history"}:${sidebarPinKey(pin)}`;
    const pinned = pinnedKeys.has(sidebarPinKey(pin));
    const selected = chat.slug === founder.slug && chat.id === activeId;
    return <div key={key} className={`group relative rounded-lg ${selected ? "bg-panel-strong" : "hover:bg-panel-strong"}`}>
      {editing === key ? <form className="px-2 py-2" onSubmit={event => { event.preventDefault(); if (name.trim()) { onRename(chat, name); setEditing(null); } }}>
        <input autoFocus aria-label="Conversation name" maxLength={100} value={name} onChange={event => setName(event.target.value)} onKeyDown={event => { if (event.key === "Escape") setEditing(null); }} className="w-full rounded-md border border-sauce bg-bg px-2 py-1 text-xs outline-none" />
        <div className="mt-1.5 flex gap-3 text-[11px]"><button type="submit" disabled={!name.trim()} className="text-sauce disabled:opacity-30">Save</button><button type="button" onClick={() => setEditing(null)} className="text-dim">Cancel</button></div>
      </form> : <div className="flex items-center gap-0.5">
        <button onClick={() => { setMenu(null); onSelect(chat); }} aria-current={selected ? "page" : undefined} title={chat.title} className="flex min-w-0 flex-1 items-start gap-2 py-2.5 pl-3 text-left">
          <span className={`mt-px shrink-0 transition-colors ${selected ? "text-muted" : "text-dim group-hover:text-muted"}`}><HistoryIcon name={pinned ? "pin" : "chat"} size={16} /></span>
          <span className="min-w-0"><span className={`block truncate text-[12px] ${selected ? "text-text" : "text-muted"}`}>{chat.title}</span><span className="mt-0.5 block truncate text-[10px] text-dim">{shortcut ? persona.name : `${!chat.messages.length && chat.draft ? "Draft · " : ""}${new Date(chat.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`}</span></span>
        </button>
        <div data-chat-actions className="relative shrink-0 pr-1">
          <button aria-label={`Options for ${shortcut ? `pinned chat ${chat.title}` : chat.title}`} aria-expanded={menu === key} onClick={() => setMenu(menu === key ? null : key)} className="rounded-md px-2 py-2 text-sm text-dim hover:bg-panel-strong hover:text-text">···</button>
          {menu === key && <div className="absolute right-1 top-8 z-20 w-40 rounded-xl border border-line-strong bg-[#1b1b20] p-1 shadow-xl">
            {pinActions(pin)}
            <button onClick={() => { setEditing(key); setName(chat.title); setMenu(null); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted hover:bg-panel-strong"><HistoryIcon name="edit" size={14} />Rename</button>
            <button onClick={() => { onDelete(chat); setDeleted(chat); setMenu(null); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-red-300 hover:bg-panel-strong"><HistoryIcon name="trash" size={14} />Delete chat</button>
          </div>}
        </div>
      </div>}
    </div>;
  }

  function personaProject({ persona, chats }: typeof visibleProjects[number]) {
    const active = persona.slug === founder.slug;
    const open = expanded.includes(persona.slug) || !!search.trim();
    const allChats = personaConversations(snapshot, persona.slug);
    const pin: SidebarPin = { kind: "persona", slug: persona.slug };
    const key = sidebarPinKey(pin);
    const pinned = pinnedKeys.has(key);
    return <div key={key}>
      <div className={`group flex items-center gap-1 rounded-xl pr-1 transition ${active ? "bg-panel" : "hover:bg-panel-strong"}`}>
        <button aria-label={`${open ? "Collapse" : "Expand"} ${persona.name}`} aria-expanded={open} onClick={() => setExpanded(current => current.includes(persona.slug) ? current.filter(slug => slug !== persona.slug) : [...current, persona.slug])} className={`shrink-0 rounded-lg py-3 pl-2 pr-0.5 text-dim transition ${open ? "rotate-90" : ""}`}><HistoryIcon name="chevron" size={12} /></button>
        <Link href={`/chat/${persona.slug}${allChats[0] ? `?chat=${allChats[0].id}` : ""}`} onClick={onClose} className="flex min-w-0 flex-1 items-center gap-2 py-2.5">
          <Avatar src={persona.avatar} name={persona.name} size={30} accent={persona.accent} />
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5"><span title={persona.name} className={`block truncate text-[13px] ${active ? "font-medium text-text" : "text-muted"}`}>{persona.name}</span>{pinned && <span className="shrink-0 text-muted" title="Pinned persona"><HistoryIcon name="pin" size={11} /></span>}</span>
            <span className="mt-0.5 block text-[10px] leading-4 text-dim">{personaExpertise(persona)}</span>
          </span>
        </Link>
        <span className="font-mono text-[10px] text-dim">{allChats.length || ""}</span>
        <button aria-label={`New chat with ${persona.name}`} onClick={() => onNew(persona.slug)} disabled={!snapshot.ready} className="rounded-lg p-1 text-dim hover:bg-panel-strong hover:text-text"><HistoryIcon name="plus" size={14} /></button>
        <div data-chat-actions className="relative shrink-0">
          <button aria-label={`Options for persona ${persona.name}`} aria-expanded={menu === key} disabled={!pins.ready} onClick={() => setMenu(menu === key ? null : key)} className="rounded-lg px-1.5 py-2 text-sm text-dim hover:bg-panel-strong hover:text-text">···</button>
          {menu === key && <div className="absolute right-0 top-8 z-20 w-40 rounded-xl border border-line-strong bg-[#1b1b20] p-1 shadow-xl">{pinActions(pin)}</div>}
        </div>
      </div>
      {open && <div className="ml-[22px] mt-1 mb-2 border-l border-line pl-2">
        {!chats.length ? <button onClick={() => onNew(persona.slug)} className="w-full px-3 py-2 text-left text-xs text-dim hover:text-muted">{search ? "No matching chats" : "Start a conversation"}</button> : chats.map(chat => chatRow(chat, persona))}
      </div>}
    </div>;
  }

  return <>
    {mobileOpen && <div className="fixed inset-0 z-30 bg-bg lg:hidden" onClick={onClose} aria-hidden="true" />}
    <aside ref={panelRef} aria-label="Persona chat history" role={mobileOpen ? "dialog" : undefined} aria-modal={mobileOpen || undefined}
      className={`${mobileOpen ? "flex" : "hidden"} fixed inset-y-0 left-0 z-40 w-[300px] max-w-[88vw] flex-col border-r border-line bg-[#0c0c10] lg:static lg:flex lg:w-[292px] lg:shrink-0`}>
      <div className="flex items-center justify-between px-5 pt-5 pb-4">
        <Link href="/" aria-label="Sauce home" className="shrink-0"><SauceLogo /></Link>
        <button onClick={onClose} aria-label="Close chat history" className="rounded-lg p-2 text-muted hover:bg-panel-strong lg:hidden"><HistoryIcon name="close" /></button>
        <span className="hidden rounded-md border border-line px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-dim lg:block bg-panel">WORKSPACE</span>
      </div>
      <div className="max-h-[55dvh] shrink-0 space-y-3 overflow-y-auto px-3 pb-4">
        <button onClick={() => onNew(founder.slug)} disabled={!snapshot.ready} className="flex w-full items-center gap-2.5 rounded-xl bg-panel-strong px-3 py-2.5 text-sm text-text transition hover:bg-panel-strong disabled:opacity-40"><HistoryIcon name="edit" />New chat<span className="ml-auto text-dim"><HistoryIcon name="plus" size={15} /></span></button>
        <a href="/workspace" className="mt-2 flex w-full items-center justify-between rounded-xl border border-line px-3 py-2.5 text-sm text-text hover:bg-panel-strong"><span>My workspace</span><span className="text-xs text-sauce">Tests & results ↗</span></a>
        <button onClick={() => openAppProfiles()} className="mt-2 flex w-full items-center justify-between rounded-xl border border-line px-3 py-2 text-sm text-muted hover:text-text hover:bg-panel-strong bg-panel"><span>Product profiles</span><span className="text-xs text-dim">Context ↗</span></button>
        <Link href="/connect" onClick={onClose} className="flex min-h-11 items-center justify-between rounded-xl border border-line bg-panel px-3 py-2 text-sm text-text hover:bg-panel-strong"><span>MCP & skill</span><span className="text-xs text-muted">Use in your AI ↗</span></Link>
        <label className="flex items-center gap-2 rounded-xl border border-line bg-bg px-3 py-2 text-dim focus-within:border-line-strong">
          <HistoryIcon name="search" size={16} /><input aria-label="Search personas and chats" placeholder="Name, app, expertise, or chat…" maxLength={120} value={search} onChange={event => { setSearch(event.target.value); setTrash(false); }} className="min-w-0 flex-1 bg-bg text-xs text-text outline-none placeholder:text-dim" />
          {search && <button onClick={() => setSearch("")} aria-label="Clear search"><HistoryIcon name="close" size={14} /></button>}
        </label>
        {!trash && <section aria-label="Filter personas" className="space-y-2.5 rounded-xl border border-line bg-panel p-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <button aria-expanded={filtersOpen} aria-controls="persona-filter-options" onClick={() => setFiltersOpen(open => !open)} className="flex items-center gap-1.5 rounded py-1 text-muted hover:text-text"><span className={`transition ${filtersOpen ? "rotate-90" : ""}`}><HistoryIcon name="chevron" size={11} /></span>Filters{activeFilters > 0 && <span className="rounded bg-sauce-soft px-1.5 text-sauce">{activeFilters}</span>}</button>
            {hasFilters && <button onClick={() => getPersonaFilters().reset()} className="rounded py-1 text-sauce hover:underline" aria-label="Reset persona filters">Reset</button>}
          </div>
          {filtersOpen && <div id="persona-filter-options" className="space-y-2.5 border-t border-line pt-2.5">
          <label className="block text-[10px] font-medium uppercase tracking-wider text-dim">Expertise
            <select aria-label="Filter by expertise" value={filters.topic} onChange={event => getPersonaFilters().update({ topic: event.target.value as PersonaFilters["topic"] })} className="mt-1.5 w-full rounded-lg border border-line bg-[#131317] px-2 py-2 text-xs font-normal normal-case tracking-normal text-text outline-none focus:border-sauce">
              <option value="all">All expertise</option>{PERSONA_TOPICS.map(topic => <option key={topic.id} value={topic.id}>{topic.label}</option>)}
            </select>
          </label>
            <label className="block text-[10px] text-dim">Product focus<select aria-label="Filter by product focus" value={filters.product} onChange={event => getPersonaFilters().update({ product: event.target.value as PersonaFilters["product"] })} className="mt-1 block w-full rounded-lg border border-line bg-[#131317] px-2 py-2 text-xs text-text outline-none focus:border-sauce"><option value="all">Any product</option><option value="mobile">Mobile apps</option><option value="saas">SaaS & web</option></select></label>
            <label className="block text-[10px] text-dim">Persona type<select aria-label="Filter by persona type" value={filters.kind} onChange={event => getPersonaFilters().update({ kind: event.target.value as PersonaFilters["kind"] })} className="mt-1 block w-full rounded-lg border border-line bg-[#131317] px-2 py-2 text-xs text-text outline-none focus:border-sauce"><option value="all">Founders & specialists</option><option value="founder">Founders</option><option value="expert">Specialists</option></select></label>
            <label className="block text-[10px] text-dim">Sort by<select aria-label="Sort personas" value={filters.sort} onChange={event => getPersonaFilters().update({ sort: event.target.value as PersonaFilters["sort"] })} className="mt-1 block w-full rounded-lg border border-line bg-[#131317] px-2 py-2 text-xs text-text outline-none focus:border-sauce"><option value="popular">Popular first</option><option value="name">Name A–Z</option></select></label>
          </div>}
        </section>}
      </div>
      <nav aria-label={trash ? "Deleted chats" : "Personas and conversations"} className="min-h-0 flex-1 overflow-y-auto px-2 pb-6 scrollbar-none">
        {!snapshot.ready && <p className="px-3 py-4 text-xs text-dim">Loading your chats…</p>}
        {trash ? <>
          <div className="flex items-center justify-between px-3 pb-2"><p className="text-[10px] font-medium uppercase tracking-[0.18em] text-dim">Recently deleted</p><button onClick={() => setTrash(false)} className="text-xs text-muted hover:text-text">Back</button></div>
          {deletedChats.length ? deletedChats.map(chat => {
            const persona = roster.find(persona => persona.slug === chat.slug);
            return <div key={`${chat.slug}/${chat.id}`} className="flex items-start gap-2.5 rounded-xl p-3 hover:bg-panel-strong">
              {persona && <Avatar src={persona.avatar} name={persona.name} size={32} accent={persona.accent} />}
              <div className="min-w-0 flex-1">
                <p title={chat.title} className="truncate text-sm text-muted">{chat.title}</p>
                <p className="mt-0.5 text-[10px] text-dim">{persona?.name || chat.slug}</p>
                <button onClick={() => { onRestore(chat); setDeleted(null); }} className="mt-2 text-xs text-sauce hover:underline">Restore chat</button>
              </div>
            </div>;
          }) : <p className="px-3 py-4 text-xs text-dim">No deleted chats.</p>}
        </> : <>
          {visiblePins.length > 0 && <section aria-label="Pinned personas and chats" className="mb-4 space-y-1">
            <div className="flex items-center justify-between px-3 pb-1"><h2 className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-muted"><HistoryIcon name="pin" size={12} />Pinned</h2><span className="text-[10px] text-dim">{visiblePins.length}</span></div>
            <p className="px-3 pb-1 text-[10px] text-dim">Your order · use ··· to move or unpin</p>
            {visiblePins.map(pin => pin.kind === "persona"
              ? personaProject(visibleProjects.find(project => project.persona.slug === pin.slug)!)
              : chatRow(snapshot.conversations.find(chat => chat.slug === pin.slug && chat.id === pin.id)!, roster.find(persona => persona.slug === pin.slug)!, true))}
          </section>}
          <div className="flex items-center justify-between px-3 pb-2"><h2 className="text-[10px] font-medium uppercase tracking-[0.18em] text-dim">Your personas</h2><span className="text-[10px] text-dim">{visibleProjects.length} / {roster.length}</span></div>
          <p className="px-3 pb-2 text-[10px] text-dim" title="Your pins come first. The remaining personas follow these filters and the selected sort order.">{filters.sort === "popular" ? "Review experts first · Popular founders next" : "Review experts first · Alphabetical"}</p>
          {!pins.items.length && <p className="px-3 pb-2 text-[10px] text-dim">Use ··· on a persona or chat to pin it here.</p>}
          {currentHidden && <p className="mx-1 mb-2 rounded-lg bg-panel px-2.5 py-2 text-[10px] leading-relaxed text-dim">{founder.name} is outside these filters. Your current chat stays open.</p>}
          <div className="space-y-1">{unpinnedProjects.map(personaProject)}</div>
          {!visibleProjects.length && <p className="px-3 py-5 text-xs text-dim">No personas match{search ? ` “${search}” and these filters` : " these filters"}. <button onClick={() => getPersonaFilters().reset()} className="mt-2 block text-sauce hover:underline">Show all personas</button></p>}
        </>}
      </nav>
      <div className="border-t border-line p-3">
        {pins.error && <p role="status" className="mb-2 px-2 text-[10px] leading-relaxed text-amber-200">{pins.error}</p>}
        {deleted && <div role="status" className="mb-3 flex items-center justify-between rounded-lg bg-panel px-3 py-2 text-xs text-muted">Chat deleted<button onClick={() => { onRestore(deleted); setDeleted(null); }} className="text-sauce">Undo</button></div>}
        <button onClick={() => { setTrash(value => !value); setMenu(null); }} className="mb-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-dim hover:bg-panel-strong hover:text-muted"><HistoryIcon name="trash" size={14} />Recently deleted{deletedChats.length > 0 && <span className="ml-auto">{deletedChats.length}</span>}</button>
        <p className="px-2 text-[10px] leading-relaxed text-dim">Saved in this browser · private to this device</p>
        <Link href="/advertise" target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-between rounded-lg border border-[#3a3028] bg-[#191511] px-3 py-2.5 text-xs text-[#d7b99b] hover:border-[#73543c]">Advertise on Sauce <span aria-hidden="true">↗</span><span className="sr-only"> (opens in a new tab)</span></Link>
      </div>
    </aside>
  </>;
}

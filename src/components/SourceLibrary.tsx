"use client";

import { useEffect, useMemo, useState } from "react";
import type { Founder } from "@/lib/founders";
import { EVIDENCE_LABEL, hasKnowledge, type KnowledgeSource } from "@/lib/knowledge";

// One request per persona and page view, shared by the desktop panel and the mobile disclosure.
const loads = new Map<string, Promise<KnowledgeSource[] | null>>();
function loadLibrary(slug: string): Promise<KnowledgeSource[] | null> {
  let load = loads.get(slug);
  if (!load) {
    load = fetch(`/chat/${slug}/sources.json`)
      .then(response => response.ok ? response.json() : null)
      .then(data => Array.isArray(data?.library) ? data.library as KnowledgeSource[] : null)
      .catch(() => null);
    void load.then(library => { if (!library) loads.delete(slug); });
    loads.set(slug, load);
  }
  return load;
}

/** The persona's source library. The chat page does not inline it (it made mentor pages ~1.7 MB): it loads on mount. */
export function SourceLibrary({ founder }: { founder: Founder }) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState("notes");
  const [limit, setLimit] = useState(6);
  const [loaded, setLoaded] = useState<{ slug: string; library: KnowledgeSource[] | null } | null>(null);
  useEffect(() => {
    if (founder.library) return;
    let live = true;
    void loadLibrary(founder.slug).then(library => { if (live) setLoaded({ slug: founder.slug, library }); });
    return () => { live = false; };
  }, [founder.slug, founder.library]);
  const current = founder.library ? { slug: founder.slug, library: founder.library } : loaded?.slug === founder.slug ? loaded : null;
  const library = current?.library;
  const sources = useMemo(() => library || [], [library]);
  const notes = sources.filter(hasKnowledge).length;
  const filtered = useMemo(() => {
    const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    return sources.filter(source => (scope === "all" || hasKnowledge(source)) && terms.every(term =>
      `${source.title} ${source.topics?.join(" ") || ""} ${source.url} ${EVIDENCE_LABEL[source.evidence]} ${source.publishedAt || ""}`.toLocaleLowerCase().includes(term)
    )).sort((a, b) => {
      const order = { verified: 0, captured: 1, curated: 2, secondary: 3, reference: 4 };
      return order[a.evidence] - order[b.evidence] || (b.publishedAt || "").localeCompare(a.publishedAt || "") || a.title.localeCompare(b.title);
    });
  }, [sources, scope, query]);
  if (!current) return <p className="text-[11px] uppercase tracking-[0.16em] text-dim" role="status">Loading sources…</p>;
  if (!sources.length) return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.16em] text-dim">Report & skill</p>
      <ul className="mt-2 space-y-2">{founder.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="text-muted hover:text-text">{source.title} ↗</a></li>)}</ul>
    </div>
  );
  return (
    <section aria-label={`${founder.name} source library`} className="space-y-3">
      <div>
        <h2 className="text-[11px] uppercase tracking-[0.16em] text-dim">Source library</h2>
        <p className="mt-2 text-text"><strong>{notes}</strong> with notes <span className="text-dim">· {sources.length} indexed</span></p>
        <p className="mt-1 text-[11px] leading-relaxed text-dim">{founder.specialty === "app-review" ? "The full official guidelines are fetched before replies. This dated source note is background; each reply shows the actual check time." : "Posts, articles and interviews. Relevant notes inform replies. Counts are distinct links, not transcript sections."}</p>
      </div>
      <input aria-label="Search sources" placeholder="Search sources or topics…" value={query} onChange={event => { setQuery(event.target.value); setLimit(6); }} className="w-full min-w-0 rounded-xl border border-line bg-panel px-3 py-2 text-xs text-text outline-none focus:border-line-strong" />
      <select aria-label="Source coverage" value={scope} onChange={event => { setScope(event.target.value); setLimit(6); }} className="w-full rounded-xl border border-line bg-bg px-3 py-2 text-xs text-muted">
        <option value="notes">With notes ({notes})</option>
        <option value="all">All links ({sources.length})</option>
      </select>
      <p className="text-[10px] leading-relaxed text-dim">“Original checked” means we read the text; claims are not audited. Archived excerpts are partial. Curated research may use summaries. Unverified leads and reference-only links are excluded from the extra chat lookup.</p>
      <ul className="space-y-3">
        {filtered.slice(0, limit).map(source => <li key={source.id} className="border-b border-white/[0.05] pb-3">
          <a href={source.url} target="_blank" rel="noreferrer" className="block break-words text-xs leading-relaxed text-muted hover:text-text">{source.type === "youtube" ? "▶ " : ""}{source.title} ↗</a>
          <p className="mt-1 text-[10px] text-dim">{EVIDENCE_LABEL[source.evidence]}{source.publishedAt ? ` · ${source.publishedAt}` : ""}</p>
        </li>)}
      </ul>
      {!filtered.length && <p className="text-xs text-dim">No matching sources. Try another topic or select all links.</p>}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-dim" aria-live="polite">{Math.min(limit, filtered.length)} of {filtered.length}</span>
        {limit < filtered.length ? <button className="rounded-lg border border-line px-3 py-2 text-muted hover:text-text hover:bg-panel-strong bg-panel" onClick={() => setLimit(filtered.length)}>Show all {filtered.length}</button> : limit > 6 && <button className="rounded-lg border border-line px-3 py-2 text-muted hover:text-text hover:bg-panel-strong bg-panel" onClick={() => setLimit(6)}>Show fewer</button>}
      </div>
    </section>
  );
}

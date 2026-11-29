"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { DEFAULT_PERSONA_FILTERS, PERSONA_TOPICS, filterPersonas, type DiscoverablePersona, type PersonaFilters, type TopicId } from "@/lib/persona-discovery";
import styles from "./MentorFilters.module.css";

const groups = [
  { label: "Product & experience", topics: ["product-design", "build", "retention", "app-review", "paywalls"] },
  { label: "Growth & distribution", topics: ["creators", "organic", "launch", "ads", "apple-ads", "google-ads", "search", "youtube", "x-growth", "account-warming", "clipping", "copywriting", "campus", "personal-brand"] },
] as const;
function groupFor(id: TopicId) {
  return groups.find(group => group.topics.some(topic => topic === id))?.label ?? "Business & operations";
}

const facets = [
  { key: "product", title: "Product focus", choices: [["all", "Any product"], ["mobile", "Mobile apps"], ["saas", "SaaS & web"]] },
  { key: "kind", title: "Mentor type", choices: [["all", "Everyone"], ["founder", "Founders"], ["expert", "Specialists"]] },
  { key: "sort", title: "Sort by", choices: [["popular", "Popular first"], ["newest", "Recently added"], ["name", "Name A–Z"]] },
] as const;

export function FilterGlyph() {
  return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <path d="M3 7h7m4 0h7M3 17h12m4 0h2" /><circle cx="12" cy="7" r="2"/><circle cx="17" cy="17" r="2"/>
  </svg>;
}

export function MentorFilters({ filters, candidates, onApply, onClose }: {
  filters: PersonaFilters; candidates: DiscoverablePersona[]; onApply: (filters: PersonaFilters) => void; onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(filters);
  const [query, setQuery] = useState("");
  const [mobilePane, setMobilePane] = useState<"expertise" | "options">("expertise");
  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);
  // candidates already includes matches from the sidebar's chat history search.
  const eligible = filterPersonas(candidates, { ...draft, topic: "all", q: "" });
  const selectedTopic = draft.topic;
  const matches = selectedTopic === "all" ? eligible : eligible.filter(mentor => mentor.topics.includes(selectedTopic));
  const needle = query.toLowerCase().trim();
  const topics = PERSONA_TOPICS.map(topic => ({ ...topic, mentors: eligible.filter(mentor => mentor.topics.includes(topic.id)) }))
    .filter(topic => [topic.label, topic.keywords, ...topic.mentors.map(mentor => mentor.name)].some(term => term.toLowerCase().includes(needle)));
  const reset = () => { setDraft({ ...DEFAULT_PERSONA_FILTERS, q: filters.q }); setQuery(""); };
  const close = () => dialog.current?.close();
  function choice(id: PersonaFilters["topic"], label: string, mentors: DiscoverablePersona[]) {
    const selected = draft.topic === id;
    const examples = id === "all" ? null : mentors.slice(0, 2);
    return <label key={id} className={styles.choice} data-selected={selected}>
      <input type="radio" name="mentor-expertise" checked={selected} onChange={() => setDraft({ ...draft, topic: id })} aria-label={label}/>
      <span className={styles.radio} aria-hidden="true" />
      <span className={styles.choiceText}><strong>{label}</strong>
        {examples && examples.length > 0 && <small>{examples.map(person => person.name).join(" · ")}</small>}
      </span>
      {examples && examples.length > 0 && <span className={styles.portraits} aria-hidden="true">{examples.map(person => <Avatar key={person.slug} name={person.name} src={person.avatar} size={22}/>)}</span>}
      <span className={styles.count} aria-label={`${mentors.length} mentors`}>{mentors.length}</span>
    </label>;
  }
  return <dialog ref={dialog} id="mentor-filters" aria-labelledby="mentor-filter-title" className={styles.dialog}
    onClose={event => { if (!event.currentTarget.open) onClose(); }} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className={styles.surface}>
      <header className={styles.header}>
        <h2 id="mentor-filter-title">Filter <em>mentors</em></h2>
        <button type="button" onClick={close} className={styles.close} aria-label="Close filters"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></button>
      </header>
      <div className={styles.mobileNav}>
        <button type="button" aria-pressed={mobilePane === "expertise"} onClick={() => setMobilePane("expertise")}>Expertise</button>
        <button type="button" aria-pressed={mobilePane === "options"} onClick={() => setMobilePane("options")}>More filters</button>
      </div>
      <div className={styles.body} data-pane={mobilePane}>
        <section className={styles.expertise} aria-label="Expertise">
          <label className={styles.search}>
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="8" r="5.25"/><path d="m12 12 5 5"/></svg>
            <input aria-label="Search expertise or mentor" placeholder="Search expertise or mentor" value={query} onChange={event => setQuery(event.target.value)} />
            {query && <button type="button" aria-label="Clear expertise search" onClick={() => setQuery("")}>×</button>}
          </label>
          <div className={styles.topics} role="radiogroup" aria-label="Filter by expertise">
            {!needle && choice("all", "All expertise", eligible)}
            {[...groups.map(group => group.label), "Business & operations"].map(group => {
              const members = topics.filter(topic => groupFor(topic.id) === group);
              return members.length > 0 && <div key={group}><h3>{group}</h3>
                {members.map(topic => choice(topic.id, topic.label, topic.mentors))}
              </div>;
            })}
            {!topics.length && <div className={styles.empty}><strong>No matching expertise</strong><button type="button" onClick={() => setQuery("")}>Clear search</button></div>}
          </div>
        </section>
        <aside className={styles.refine} aria-label="More filters">
          {facets.map(facet => <fieldset key={facet.key}><legend>{facet.title}</legend>
            {facet.choices.map(([value, label]) => <label key={value} className={styles.facet} data-selected={draft[facet.key] === value}>
              <input type="radio" name={facet.key} checked={draft[facet.key] === value} onChange={() => setDraft({ ...draft, [facet.key]: value })}/>
              <span>{label}</span><span className={styles.facetCheck} aria-hidden="true">✓</span>
            </label>)}
          </fieldset>)}
        </aside>
      </div>
      <footer className={styles.footer}>
        <button type="button" className={styles.reset} onClick={reset}>Reset filters</button>
        <button type="button" className={styles.apply} onClick={() => { onApply(draft); close(); }}>
          Show {matches.length} {matches.length === 1 ? "mentor" : "mentors"} <span aria-hidden="true">→</span>
        </button>
      </footer>
    </div>
  </dialog>;
}

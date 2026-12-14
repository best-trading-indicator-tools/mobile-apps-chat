"use client";

import Image from "next/image";
import Link from "@/components/Link";
import { useRef, useState } from "react";
import {
  DEFAULT_PERSONA_FILTERS, PERSONA_TOPICS, filterPersonas,
  type DiscoverablePersona, type PersonaFilters,
} from "@/lib/persona-discovery";
import styles from "./directory.module.css";

export function MentorDirectory({ mentors }: { mentors: DiscoverablePersona[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<PersonaFilters["topic"]>("all");
  const [sort, setSort] = useState<PersonaFilters["sort"]>("popular");
  const input = useRef<HTMLInputElement>(null);
  const matches = filterPersonas(mentors, { ...DEFAULT_PERSONA_FILTERS, q: query, topic, sort });
  const filtered = Boolean(query || topic !== "all" || sort !== "popular");

  function reset() {
    setQuery("");
    setTopic("all");
    setSort("popular");
    input.current?.focus({ preventScroll: true });
  }

  return <section aria-label="Browse mentors" className={styles.browse}>
    <div className={styles.controls} role="search" aria-label="Find a mentor">
      <label>
        <span>Search mentors</span>
        <span className={styles.searchField}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" />
          </svg>
          <input ref={input} type="search" placeholder="Name, product, or topic" value={query}
            maxLength={120} onChange={event => setQuery(event.target.value)} />
        </span>
      </label>
      <label>
        <span>Specialty</span>
        <select value={topic} onChange={event => setTopic(event.target.value as PersonaFilters["topic"])}>
          <option value="all">All specialties</option>
          {PERSONA_TOPICS.map(item => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select>
      </label>
      <label>
        <span>Sort by</span>
        <select value={sort} onChange={event => setSort(event.target.value as PersonaFilters["sort"])}>
          <option value="popular">Popular first</option>
          <option value="newest">Recently added</option>
          <option value="name">Name A–Z</option>
        </select>
      </label>
    </div>
    <div className={styles.resultBar}>
      <p role="status">{matches.length} {matches.length === 1 ? "mentor" : "mentors"}</p>
      {filtered && matches.length > 0 && <button onClick={reset}>Clear filters</button>}
    </div>
    {matches.length > 0 ? <ul className={styles.grid}>
      {matches.map((mentor, index) => <li key={mentor.slug}>
        <Link href={`/chat/${mentor.slug}`} prefetch={false} className={styles.card}
          aria-label={`Open ${mentor.name}’s AI chat`}>
          <div className={styles.identity}>
            <Image src={mentor.avatar} width={72} height={72} unoptimized alt=""
              loading={index < 6 ? "eager" : "lazy"} className={styles.avatar} />
            <div>
              <h2>{mentor.name}</h2>
              <p>{mentor.apps[0] || mentor.tags[0]}</p>
            </div>
          </div>
          <p className={styles.bestFor}>{mentor.bestFor}</p>
          <span className={styles.chatAction}>Open chat <span aria-hidden="true">↗</span></span>
        </Link>
      </li>)}
    </ul> : <div className={styles.empty}>
      <h2>No matching mentors</h2>
      <p>Try another name, product, or specialty.</p>
      <button onClick={reset}>Clear filters</button>
    </div>}
  </section>;
}

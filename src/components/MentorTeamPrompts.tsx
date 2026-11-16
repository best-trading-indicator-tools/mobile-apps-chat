'use client';

import Link from 'next/link';
import { useId, useState, type CSSProperties } from 'react';
import type { websiteTeamPrompts } from '@/lib/team-prompt-catalog';
import { Avatar } from './Avatar';
import styles from './MentorTeamPrompts.module.css';

type Team = ReturnType<typeof websiteTeamPrompts>[number];

function TeamArrow({ diagonal = false }: { diagonal?: boolean }) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><path d={diagonal ? 'M4 12 12 4M4 4h8v8' : 'M3 8h10M8 3l5 5-5 5'} /></svg>;
}

export function MentorTeamPrompts({ teams }: { teams: Team[] }) {
  const [selected, setSelected] = useState(teams[0].id);
  const panelId = useId();
  const team = teams.find(item => item.id === selected) ?? teams[0];

  return <section id="mentor-teams" aria-labelledby="mentor-teams-title" className={styles.section}>
    <div className={styles.headingRow}>
      <div>
        <p className={styles.eyebrow}>Better together</p>
        <h2 id="mentor-teams-title">One question.<br />The right <em>people.</em></h2>
      </div>
      <p className={styles.intro}>Give each AI mentor a different job. Bring their perspectives into one chat, then turn them into a next step.</p>
    </div>

    <div className={styles.workspace}>
      <div className={styles.selector}>
        <p className={styles.selectorLabel}>What are you working on?</p>
        <div role="group" aria-label="Choose a mentor team" className={styles.choices}>
          {teams.map((item, index) => <button key={item.id} type="button" aria-pressed={selected === item.id} aria-controls={panelId} onClick={() => setSelected(item.id)} className={styles.choice}>
            <span className={styles.choiceIndex} aria-hidden="true">0{index + 1}</span>
            <span className={styles.choiceCopy}><span>{item.label}</span><span className={styles.choiceDetail}>{item.people.map(person => person.name.split(' ')[0]).join(' + ')}</span></span>
            <span className={styles.choiceArrow}><TeamArrow /></span>
          </button>)}
        </div>
      </div>

      <div id={panelId} className={styles.panel}>
        <div className={styles.panelTop}><span>YOUR NEXT CONVERSATION</span><span>{team.people.length} AI mentors</span></div>
        <div key={team.id} className={styles.selectedTeam}>
          <h3>{team.question}</h3>
          <ul className={styles.people} aria-label="Mentors and their roles">
            {team.people.map((person, index) => <li key={person.slug} style={{ '--seat': index } as CSSProperties}>
              <Avatar src={person.avatar} name={person.name} size={42} className={styles.portrait} />
              <div><Link href={`/chat/${person.slug}`} prefetch={false}>{person.name}</Link><p>{team.roles[index]}</p></div>
            </li>)}
          </ul>
          <div className={styles.outcome}><span><TeamArrow /></span><p>{team.outcome}</p></div>
          {team.deeper.length > 0 && <nav aria-label={`Go deeper: ${team.label}`} className={styles.deeper}>
            <span>Go deeper</span>
            {team.deeper.map(link => <Link key={link.href} href={link.href} prefetch={false}>{link.label}</Link>)}
          </nav>}
          <details className={styles.prompt}>
            <summary>Read the chat prompt <span aria-hidden="true"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round"><path d="M3 7h8M7 3v8" /></svg></span></summary>
            <p>{team.draft}</p>
          </details>
        </div>
        <div className={styles.action}>
          <Link href={team.href} prefetch={false} className={styles.start}>Open this team <TeamArrow diagonal /></Link>
          <p>Add your context in chat.<br /> Review the draft before sending.</p>
        </div>
      </div>
    </div>
    <p role="status" className="sr-only">{team.label}: {team.people.map(person => person.name).join(', ')} selected.</p>
    <p className={styles.footnote}>Your brief, your chosen model. Researched AI perspectives, not the actual founders. <Link href="/start">Build your own team ↗</Link></p>
  </section>;
}

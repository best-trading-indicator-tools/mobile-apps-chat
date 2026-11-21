'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent, type ReactNode } from 'react';
import { Avatar } from '@/components/Avatar';
import { trackHomeRoast } from '@/lib/datafast-browser';
import { prepareImage } from '@/lib/images';
import type { ImageAttachment } from '@/lib/chat-types';
import { stashTeamRoast, TEAM_ROAST_MAX_IMAGES, TEAM_ROAST_MAX_LENGTH, TEAM_ROAST_MAX_MENTORS, teamRoastUrl } from '@/lib/roast-entry';
import styles from './HomeRoastBox.module.css';

type Mentor = { slug: string; name: string; avatar: string; accent?: string; headline?: string };

// The first is the static placeholder; "Try an example" fills them one after another.
const EXAMPLES = [
  'A calorie tracker that logs meals from a photo, for busy people who quit food diaries after a week.',
  'My paywall: $9.99/week after a 3-day trial. Most people close it. Too expensive, or the wrong moment?',
  'A habit app for students with ADHD. 2,000 downloads, 4% pay. What would you change first?',
  'An AI headshot app. My TikToks get views but almost no installs. What’s wrong with my hooks?',
  'A tool that chases unpaid invoices for small agencies. How do I get my first 10 customers?',
  'A language app for adult beginners. Only 9% are still here on day 7. Where do they drop?',
  'A Notion template shop for freelancers. Should I launch on Product Hunt or go all in on X?',
];

// One tap starts the sentence; the visitor finishes it or adds a screenshot.
const STARTERS = [
  { id: 'idea', label: 'App idea', text: 'Roast my app idea: ' },
  { id: 'paywall', label: 'Paywall', text: 'Roast my paywall: ' },
  { id: 'onboarding', label: 'Onboarding', text: 'Roast my onboarding: ' },
  { id: 'hook', label: 'TikTok hook', text: 'Roast my TikTok hook: ' },
] as const;

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
// Small enough that three screenshots fit in session storage on the way to the chat.
const IMAGE_MAX_BYTES = 700_000;

const firstName = (name: string) => name.split(' ')[0];

/** The homepage roast: one question (and screenshots), answered by up to three founders the visitor picks. */
export function HomeRoastBox({ mentors, founders, roster, children }: { mentors: Mentor[]; founders: Mentor[]; roster: Mentor[]; children?: ReactNode }) {
  const router = useRouter();
  const field = useRef<HTMLTextAreaElement>(null);
  const filePicker = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [flash, setFlash] = useState(0);
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  const [busy, setBusy] = useState(false);
  const [team, setTeam] = useState<Mentor[]>(mentors);
  const [custom, setCustom] = useState(false);
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const nextExample = useRef(0);
  const focused = useRef(false);
  // The box grows with its text (up to the CSS max-height), so a filled example is fully visible.
  useEffect(() => {
    const box = field.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight}px`;
  }, [text]);

  const names = team.map(mentor => firstName(mentor.name));
  const teamLabel = names.length > 1 ? `${names.slice(0, -1).join(', ')} & ${names.at(-1)}` : names[0];
  const starter = STARTERS.find(item => text.startsWith(item.text));

  function focusEnd(value: string) {
    requestAnimationFrame(() => { field.current?.focus(); field.current?.setSelectionRange(value.length, value.length); });
  }

  function applyStarter(item: typeof STARTERS[number]) {
    const rest = starter ? text.slice(starter.text.length) : text;
    const value = item.text + rest.trimStart();
    setText(value); setHint(''); focusEnd(value);
  }

  const full = team.length >= TEAM_ROAST_MAX_MENTORS;
  const inTeam = (slug: string) => team.some(mentor => mentor.slug === slug);

  // In the picker: a tap adds or removes; the box always shows who will answer.
  function toggle(founder: Mentor) {
    setHint(''); setCustom(true);
    if (inTeam(founder.slug)) { setTeam(team.filter(mentor => mentor.slug !== founder.slug)); return; }
    if (!full) setTeam([...team, founder]);
  }

  function openPicker() {
    setPickerOpen(true); setQuery('');
    requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
  }

  function closePicker() {
    setPickerOpen(false);
    if (!team.length) { setTeam(mentors); setCustom(false); }
  }

  // From the avatar row under the box: the founder goes into the box, which scrolls back into view.
  function addFromRow(founder: Mentor) {
    setHint('');
    if (!custom) { setTeam([founder]); setCustom(true); }
    else if (inTeam(founder.slug)) setTeam(team.length > 1 ? team.filter(mentor => mentor.slug !== founder.slug) : team);
    else if (!full) setTeam([...team, founder]);
    else { setHint(`Up to ${TEAM_ROAST_MAX_MENTORS} founders per roast. Remove one in the box to add ${firstName(founder.name)}.`); openPicker(); }
    setFlash(value => value + 1);
    boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const search = query.trim().toLowerCase();
  const options = search ? roster.filter(f => `${f.name} ${f.headline ?? ''}`.toLowerCase().includes(search)) : roster;

  async function addImages(files: File[]) {
    const pictures = files.filter(file => IMAGE_TYPES.includes(file.type));
    if (!pictures.length) { if (files.length) setHint('Add a PNG, JPEG or WebP screenshot.'); return; }
    const room = TEAM_ROAST_MAX_IMAGES - images.length;
    if (room <= 0) { setHint(`Up to ${TEAM_ROAST_MAX_IMAGES} screenshots.`); return; }
    setPreparing(true); setHint('');
    try {
      const prepared = await Promise.all(pictures.slice(0, room).map(file => prepareImage(file, { maxBytes: IMAGE_MAX_BYTES })));
      setImages(current => [...current, ...prepared].slice(0, TEAM_ROAST_MAX_IMAGES));
      if (pictures.length > room) setHint(`Up to ${TEAM_ROAST_MAX_IMAGES} screenshots: the extra ones were left out.`);
    } catch (error) { setHint((error as Error).message); }
    finally { setPreparing(false); }
  }

  function paste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const files = [...event.clipboardData.files];
    if (!files.some(file => IMAGE_TYPES.includes(file.type))) return;
    event.preventDefault();
    void addImages(files);
  }

  function drop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault(); setDragging(false);
    void addImages([...event.dataTransfer.files]);
  }

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (busy || preparing) return;
    if (!team.length) { setHint('Pick at least one founder.'); openPicker(); return; }
    const words = (starter ? text.slice(starter.text.length) : text).trim();
    if (!words && !images.length) {
      setHint(starter ? 'Add a few words or a screenshot.' : 'Describe your app first: what it does and who it’s for.');
      field.current?.focus(); return;
    }
    setBusy(true);
    trackHomeRoast('home_roast_submit', {
      team: custom ? 'custom' : 'default', mentors: String(team.length), starter: starter?.id ?? 'none', screenshots: String(images.length),
    });
    // Blocked storage still opens the team chat; the visitor sends from there.
    stashTeamRoast(text.trim(), team.map(mentor => mentor.slug), images);
    router.push(teamRoastUrl(team[0].slug));
  }

  const selected = new Set(custom ? team.map(mentor => mentor.slug) : []);
  const rows = [founders.slice(0, 12), founders.slice(12)].filter(row => row.length);

  return <>
    <form className={styles.form} onSubmit={submit} aria-label="Roast my product">
      <div ref={boxRef} className={`${styles.field} ${dragging ? styles.dragging : ''}`}
        onDragOver={event => { if ([...event.dataTransfer.items].some(item => item.kind === 'file')) { event.preventDefault(); setDragging(true); } }}
        onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false); }}
        onDrop={drop}>
        <div className={styles.top}>
          <label htmlFor="home-roast" className={styles.label}>Describe your app or SaaS</label>
          <button type="button" className={styles.example}
            onClick={() => { const value = EXAMPLES[nextExample.current++ % EXAMPLES.length]; setText(value); setHint(''); focusEnd(value); }}>Try an example</button>
        </div>
        <textarea id="home-roast" ref={field} className={styles.input} rows={3} maxLength={TEAM_ROAST_MAX_LENGTH} value={text}
          placeholder={`e.g. ${EXAMPLES[0]}`}
          onFocus={() => { if (!focused.current) { focused.current = true; trackHomeRoast('home_roast_focus'); } }}
          onPaste={paste}
          onChange={event => { setText(event.target.value); if (hint) setHint(''); }}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }} />
        {(images.length > 0 || preparing) && <ul className={styles.shots} aria-label="Screenshots">
          {images.map(image => <li key={image.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img src={image.dataUrl} alt={image.name} />
            <button type="button" aria-label={`Remove ${image.name}`} onClick={() => setImages(current => current.filter(item => item.id !== image.id))}>×</button>
          </li>)}
          {preparing && <li className={styles.shotLoading} aria-live="polite">Preparing…</li>}
        </ul>}
        <div className={styles.starters} role="group" aria-label="Start with">
          {STARTERS.map(item => <button key={item.id} type="button" aria-pressed={starter?.id === item.id}
            className={`${styles.chip} ${starter?.id === item.id ? styles.chipOn : ''}`} onClick={() => applyStarter(item)}>{item.label}</button>)}
          <input ref={filePicker} type="file" accept={IMAGE_TYPES.join(',')} multiple hidden
            onChange={event => { void addImages([...(event.target.files ?? [])]); event.target.value = ''; }} />
        </div>
        <button type="button" className={styles.attach} disabled={images.length >= TEAM_ROAST_MAX_IMAGES || preparing} onClick={() => filePicker.current?.click()}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="2.5" y="4" width="15" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" /><circle cx="7.5" cy="8.5" r="1.5" fill="currentColor" /><path d="m3 14 4.5-4 3.5 3 2.5-2 3.5 3" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
          <span className={styles.attachText}>
            <b>Add screenshots of your app, paywall, onboarding, App Store page or an ad</b>
            <span>Up to {TEAM_ROAST_MAX_IMAGES} · click, paste or drop them here</span>
          </span>
        </button>
        {hint && <p className={styles.hint} role="alert">{hint}</p>}
        {pickerOpen && <div className={styles.panel} role="group" aria-labelledby="home-roast-panel-title"
          onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); closePicker(); } }}>
          <div className={styles.panelHead}>
            <p id="home-roast-panel-title"><b>Who roasts you?</b> <span>{team.length} of {TEAM_ROAST_MAX_MENTORS} picked{full ? ' · tap a name to remove it' : ''}</span></p>
            <div className={styles.panelActions}>
              {team.length > 0 && <button type="button" className={styles.clear} onClick={() => { setTeam([]); setCustom(true); }}>Clear</button>}
              <button type="button" className={styles.done} onClick={closePicker}>Done</button>
            </div>
          </div>
          <input ref={searchRef} type="search" className={styles.search} value={query} onChange={event => setQuery(event.target.value)}
            placeholder={`Search ${roster.length} founders and experts`} aria-label="Search founders and experts" />
          <ul className={styles.options}>
            {options.map(founder => {
              const on = inTeam(founder.slug);
              return <li key={founder.slug}>
                <button type="button" aria-pressed={on} disabled={!on && full} className={`${styles.option} ${on ? styles.optionOn : ''}`} onClick={() => toggle(founder)}>
                  <Avatar src={founder.avatar} name={founder.name} size={36} accent="#1c1d21" ring />
                  <span className={styles.optionText}><b>{founder.name}</b>{founder.headline && <span>{founder.headline}</span>}</span>
                  <span className={styles.check} aria-hidden="true">{on ? '✓' : '+'}</span>
                </button>
              </li>;
            })}
            {!options.length && <li className={styles.empty}>No founder or expert matches “{query.trim()}”.</li>}
          </ul>
        </div>}
        <div className={styles.foot}>
          <p key={flash} className={`${styles.team} ${flash ? styles.flash : ''}`}>
            <span className={styles.faces} aria-hidden="true">
              {team.map(mentor => <Avatar key={mentor.slug} src={mentor.avatar} name={mentor.name} size={34} accent="#141416" ring eager />)}
            </span>
            <span aria-live="polite">
              <b>{team.length ? teamLabel : 'Pick at least one founder'}</b>
              {!pickerOpen && <button type="button" className={styles.change} aria-expanded={false} onClick={openPicker}>Change mentors</button>}
            </span>
          </p>
          <button type="submit" className={styles.go} disabled={busy || preparing}>
            <span>{busy ? 'Opening…' : <>Roast <em>it</em></>}</span>
            <svg className={styles.arrow} width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </form>
    {children}
    <div className={styles.picker}>
      <p className={styles.pickerLabel} id="home-roast-pick">Tap a founder to add them to your roast <span aria-hidden="true">↑</span></p>
      <div role="group" aria-labelledby="home-roast-pick" className={styles.pickerRows}>
        {rows.map((row, index) => <div key={index} className={styles.pickerRow}>
          {row.map(founder => <button key={founder.slug} type="button" aria-pressed={selected.has(founder.slug)} aria-label={`${founder.name}${selected.has(founder.slug) ? ', in your roast' : ''}`} title={founder.name}
            className={`${styles.pick} ${selected.has(founder.slug) ? styles.pickOn : ''}`} onClick={() => addFromRow(founder)}>
            <Avatar src={founder.avatar} name={founder.name} size={42} accent="#07070a" ring eager />
          </button>)}
        </div>)}
      </div>
    </div>
  </>;
}

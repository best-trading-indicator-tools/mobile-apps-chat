'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ClipboardEvent, type DragEvent, type FormEvent, type ReactNode } from 'react';
import { Avatar } from '@/components/Avatar';
import { trackHomeRoast } from '@/lib/datafast-browser';
import { prepareImage } from '@/lib/images';
import type { ImageAttachment } from '@/lib/chat-types';
import { stashTeamRoast, TEAM_ROAST_MAX_IMAGES, TEAM_ROAST_MAX_LENGTH, TEAM_ROAST_MAX_MENTORS, teamRoastUrl } from '@/lib/roast-entry';
import { homeMentorsForQuestion } from '@/lib/question-mentors';
import { HOME_EXAMPLES } from '@/lib/home-examples';
import { HOME_ROAST_EVENT, type HomeRoastRequest } from '@/lib/home-roast-events';
import { DictationButton, useDictation } from './Dictation';
import { HeroExampleRoast } from './HeroExampleRoast';
import styles from './HomeRoastBox.module.css';

type Mentor = { slug: string; name: string; avatar: string; accent?: string; headline?: string; publisher?: string | null };

// The first is the static placeholder; "Try an example" fills them one after another, and the panel beside the box shows the matching roast.
const EXAMPLES = HOME_EXAMPLES.map(example => example.question);

// One tap starts the sentence; the visitor finishes it or adds a screenshot.
const STARTERS = [
  { id: 'idea', label: 'App idea', text: 'Roast my app idea: ' },
  { id: 'paywall', label: 'Paywall', text: 'Roast my paywall: ' },
  { id: 'onboarding', label: 'Onboarding', text: 'Roast my onboarding: ' },
  { id: 'ugc-video', label: 'UGC video', text: 'Roast my UGC video: ' },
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
  const dictation = useDictation(field, value => { setText(value); setHint(''); });
  const [busy, setBusy] = useState(false);
  const [pickedTeam, setPickedTeam] = useState<Mentor[]>([]);
  const custom = pickedTeam.length > 0;
  const suggestions = useMemo(() => custom ? [] : homeMentorsForQuestion(text, roster, TEAM_ROAST_MAX_MENTORS), [custom, text, roster]);
  const team = custom ? pickedTeam : suggestions.length ? suggestions.map(match => match.persona) : mentors;
  const [images, setImages] = useState<ImageAttachment[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [examplesTried, setExamplesTried] = useState(0);
  // Which example roast the side panel shows, and a counter that replays its entrance.
  const [example, setExample] = useState(0);
  const [replay, setReplay] = useState(0);
  const focused = useRef(false);
  // The box grows with its text (up to the CSS max-height), so a filled example is fully visible.
  useEffect(() => {
    const box = field.current;
    if (!box) return;
    box.style.height = 'auto';
    box.style.height = `${box.scrollHeight}px`;
  }, [text]);

  const firstNames = team.map(mentor => firstName(mentor.name));
  const names = team.map((mentor, i) => firstNames.indexOf(firstNames[i]) === firstNames.lastIndexOf(firstNames[i]) ? firstNames[i] : mentor.name);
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

  function tryExample() {
    const index = examplesTried % EXAMPLES.length;
    const value = EXAMPLES[index];
    setText(value);
    setHint('');
    setExample(index);
    setReplay(count => count + 1);
    setExamplesTried(count => count + 1);
    focusEnd(value);
  }

  const full = pickedTeam.length >= TEAM_ROAST_MAX_MENTORS;
  const inTeam = (slug: string) => pickedTeam.some(mentor => mentor.slug === slug);

  // In the picker: a tap adds or removes; the box always shows who will answer.
  function toggle(founder: Mentor) {
    setHint('');
    if (inTeam(founder.slug)) { setPickedTeam(pickedTeam.filter(mentor => mentor.slug !== founder.slug)); return; }
    if (!full) setPickedTeam([...pickedTeam, founder]);
  }

  function openPicker() {
    setPickerOpen(true); setQuery('');
    requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }));
  }

  function closePicker() {
    setPickerOpen(false);
  }

  // From the avatar row under the box: the founder goes into the box, which scrolls back into view.
  function addFromRow(founder: Mentor) {
    setHint('');
    if (inTeam(founder.slug) || !full) toggle(founder);
    else { setHint(`Up to ${TEAM_ROAST_MAX_MENTORS} founders per roast. Remove one in the box to add ${firstName(founder.name)}.`); openPicker(); }
    setFlash(value => value + 1);
    boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  const cancelDictation = dictation.cancel;

  // Other homepage sections (a mentor team, the closing box, any Roast it button) send people back here.
  useEffect(() => {
    const onRequest = (event: Event) => {
      const { team: slugs, text: starterText } = (event as CustomEvent<HomeRoastRequest>).detail ?? {};
      const picked = (slugs ?? []).map(slug => roster.find(mentor => mentor.slug === slug)).filter(mentor => mentor !== undefined).slice(0, TEAM_ROAST_MAX_MENTORS);
      if (picked.length) { setPickedTeam(picked); setFlash(value => value + 1); }
      if (starterText) { cancelDictation(); setText(starterText); }
      setHint('');
      boxRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
      window.setTimeout(() => field.current?.focus({ preventScroll: true }), 450);
    };
    window.addEventListener(HOME_ROAST_EVENT, onRequest);
    return () => window.removeEventListener(HOME_ROAST_EVENT, onRequest);
  }, [roster, cancelDictation]);

  const search = query.trim().toLowerCase();
  const reasons = new Map(suggestions.map(match => [match.persona.slug, match.reason]));
  const options = search ? roster.filter(f => `${f.name} ${f.headline ?? ''}`.toLowerCase().includes(search))
    : [...suggestions.map(match => match.persona), ...roster.filter(person => !reasons.has(person.slug) && (!person.publisher || inTeam(person.slug)))];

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
    if (busy || preparing || dictation.listening) return;
    const words = (starter ? text.slice(starter.text.length) : text).trim();
    if (!words && !images.length) {
      setHint(starter ? 'Add a few words or a screenshot.' : 'Describe your app first: what it does and who it’s for.');
      field.current?.focus(); return;
    }
    setBusy(true);
    trackHomeRoast('home_roast_submit', {
      team: custom ? 'custom' : suggestions.length ? 'suggested' : 'default', mentors: String(team.length), starter: starter?.id ?? 'none', screenshots: String(images.length),
    });
    // Blocked storage still opens the team chat; the visitor sends from there.
    stashTeamRoast(text.trim() || 'Roast these screenshots.', team.map(mentor => mentor.slug), images);
    router.push(teamRoastUrl(team[0].slug));
  }

  const selected = new Set(pickedTeam.map(mentor => mentor.slug));
  const rows = [founders.slice(0, 12), founders.slice(12)].filter(row => row.length);

  return <>
    <div className={`${styles.row} ${pickerOpen ? styles.rowPicking : ''}`}>
    <form className={styles.form} onSubmit={submit} aria-label="Roast my product">
      <div ref={boxRef} id="roast-box" className={`${styles.field} ${dragging ? styles.dragging : ''}`}
        onDragOver={event => { if ([...event.dataTransfer.items].some(item => item.kind === 'file')) { event.preventDefault(); setDragging(true); } }}
        onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false); }}
        onDrop={drop}>
        <div className={styles.top}>
          <label htmlFor="home-roast" className={styles.label}>Describe your app or SaaS</label>
          <button type="button" className={styles.example} disabled={dictation.listening} onClick={tryExample}>
            {examplesTried === 0 ? 'Try an example' : 'Try another example'}
          </button>
        </div>
        <textarea id="home-roast" ref={field} className={styles.input} rows={3} readOnly={dictation.listening} maxLength={TEAM_ROAST_MAX_LENGTH} value={text}
          placeholder={`e.g. ${EXAMPLES[0]}`}
          onFocus={() => { if (!focused.current) { focused.current = true; trackHomeRoast('home_roast_focus'); } }}
          onPaste={paste}
          onChange={event => { setText(event.target.value); if (hint) setHint(''); }}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event); }} />
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <DictationButton listening={dictation.listening} toggle={dictation.toggle} working={dictation.working} language={dictation.language} label="Dictate your idea" showLabel disabled={busy} />
          <span role="status" className="text-sm text-muted">{dictation.notice || (dictation.listening ? 'Listening…' : '')}</span>
        </div>
        {(images.length > 0 || preparing) && <ul className={styles.shots} aria-label="Screenshots">
          {images.map(image => <li key={image.id}>
            {/* eslint-disable-next-line @next/next/no-img-element -- local data URL preview */}
            <img src={image.dataUrl} alt={image.name} />
            <button type="button" aria-label={`Remove ${image.name}`} onClick={() => setImages(current => current.filter(item => item.id !== image.id))}>×</button>
          </li>)}
          {preparing && <li className={styles.shotLoading} aria-live="polite">Preparing…</li>}
        </ul>}
        <div className={styles.starters} role="group" aria-label="Start with">
          {STARTERS.map(item => <button key={item.id} type="button" disabled={dictation.listening} aria-pressed={starter?.id === item.id}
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
            <p id="home-roast-panel-title"><b>Who roasts you?</b> <span>{custom ? `${pickedTeam.length} of ${TEAM_ROAST_MAX_MENTORS} picked` : 'Auto · pick a name to choose your own'}</span></p>
            <div className={styles.panelActions}>
              {custom && <button type="button" className={styles.clear} onClick={() => { setPickedTeam([]); setHint(''); }}>Use auto</button>}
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
                  <span className={styles.optionText}><b>{founder.name}</b>{(reasons.has(founder.slug) || founder.headline) && <span title={reasons.get(founder.slug)}>{reasons.has(founder.slug) ? 'Suggested for this question' : founder.headline}</span>}</span>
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
              {suggestions.length > 0 && <small>Suggested for your question</small>}
              <b>{teamLabel}</b>
              {!pickerOpen && <button type="button" className={styles.change} aria-expanded={false} onClick={openPicker}>Change mentors</button>}
            </span>
          </p>
          <button type="submit" className={styles.go} disabled={busy || preparing || dictation.listening}>
            <span>{busy ? 'Opening…' : <>Roast <em>it</em></>}</span>
            <svg className={styles.arrow} width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 15 15 5M6 5h9v9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </form>
    <span className={styles.seam} aria-hidden="true"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" /></svg></span>
    <HeroExampleRoast examples={HOME_EXAMPLES} people={roster} index={example} replay={replay} onSelect={index => { setExample(index); setReplay(count => count + 1); }} onReplay={() => setReplay(count => count + 1)} />
    </div>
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

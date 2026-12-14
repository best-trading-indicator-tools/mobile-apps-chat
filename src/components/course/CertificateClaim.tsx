'use client';

import Link from '@/components/Link';
import { useMemo, useState, useSyncExternalStore } from 'react';
import { CERT_COURSE, CERT_NAME_KEY, CERT_NAME_MAX, certPath, certRef, cleanName, encodeCertificate, type Certificate } from '@/lib/course-certificate';
import { CertificateCard } from './Certificate';
import { chapterPassed, nextChapter, useCourse, type CourseMap } from './progress';

const ORIGIN = 'https://gimmethesauce.com';
const SAMPLE_DATE = '2026-11-28';

const Icon = {
  linkedin: <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" /></svg>,
  x: <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.65l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" /></svg>,
  down: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  link: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 1 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 1 0 5.66 5.66l1-1" strokeLinecap="round" /></svg>,
  share: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3v12m0-12L8 7m4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" strokeLinecap="round" strokeLinejoin="round" /></svg>,
};

const NAME_EVENT = 'sauce-certificate-name';
let memoryName = ''; // Used when the browser blocks storage, so typing still works.
const readName = () => { try { return localStorage.getItem(CERT_NAME_KEY) ?? memoryName; } catch { return memoryName; } };
function subscribeName(onChange: () => void) {
  window.addEventListener(NAME_EVENT, onChange);
  window.addEventListener('storage', onChange);
  return () => { window.removeEventListener(NAME_EVENT, onChange); window.removeEventListener('storage', onChange); };
}

const localDay = (iso: string) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/** /course/certificate: locked with the progress left until every chapter quiz is passed, then the learner's own certificate to share. */
export function CertificateClaim({ map }: { map: CourseMap }) {
  const { ready, progress } = useCourse();
  const total = map.reduce((n, s) => n + s.chapters.length, 0);
  const passed = map.reduce((n, s) => n + s.chapters.filter(c => chapterPassed(progress, s.id, c.id)).length, 0);
  const complete = ready && total > 0 && passed === total;
  const name = useSyncExternalStore(subscribeName, readName, () => '');
  const canShare = useSyncExternalStore(() => () => {}, () => typeof navigator.share === 'function', () => false);
  const [copied, setCopied] = useState(false);
  const save = (v: string) => { setCopied(false); memoryName = v; try { localStorage.setItem(CERT_NAME_KEY, v); } catch { /* storage blocked */ } window.dispatchEvent(new Event(NAME_EVENT)); };

  const cert: Certificate | null = useMemo(() => {
    if (!complete) return null;
    const results = map.flatMap(s => s.chapters.map(c => progress.quizzes[`${s.id}/${c.id}`])).filter(r => r?.passed);
    const at = results.map(r => r.at).filter(Boolean).sort().at(-1) ?? new Date().toISOString();
    const score = results.reduce((a, r) => a + r.score, 0) / Math.max(1, results.reduce((a, r) => a + r.total, 0));
    return { name: cleanName(name), date: localDay(at), chapters: total, score: Math.round(score * 100) };
  }, [complete, map, progress.quizzes, name, total]);

  if (!ready) return <div className="cert-stage"><CertificateCard cert={{ name: '', date: SAMPLE_DATE, chapters: total, score: 100 }} sample /></div>;

  if (!cert) {
    const next = nextChapter(progress, map);
    return <div className="cert-locked">
      <div className="cert-progress">
        <p className="course-resume-label">{passed} of {total} chapters passed</p>
        <div className="cert-progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={passed} aria-label="Course progress"><i style={{ width: `${(passed / total) * 100}%` }} /></div>
        <ol>{map.map(s => { const done = s.chapters.filter(c => chapterPassed(progress, s.id, c.id)).length; return <li key={s.id} className={done === s.chapters.length ? 'is-done' : ''}>
          <span>{s.n}. {s.short}</span><span>{done === s.chapters.length ? '✓ passed' : `${done}/${s.chapters.length}`}</span>
        </li>; })}</ol>
        {next && <Link href={`/course/${next.step.id}/${next.chapter.id}`} className="course-primary" style={{ marginTop: 18 }}>{passed ? `Continue: ${next.chapter.title}` : 'Start chapter 1'} <span aria-hidden="true">→</span></Link>}
      </div>
      <CertificateCard cert={{ name: '', date: SAMPLE_DATE, chapters: total, score: 100 }} sample />
    </div>;
  }

  const id = cert.name ? encodeCertificate(cert) : '';
  const url = id ? ORIGIN + certPath(id) : '';
  const post = `I just finished ${CERT_COURSE}, the free ${map.length}-step app growth course on GimmeTheSauce: ${cert.chapters} chapters, a quiz after every one.`;
  const date = new Date(cert.date + 'T12:00:00');
  const profile = id && `https://www.linkedin.com/profile/add?${new URLSearchParams({ startTask: 'CERTIFICATION_NAME', name: `${CERT_COURSE}: the app growth course`, organizationName: 'GimmeTheSauce', issueYear: String(date.getFullYear()), issueMonth: String(date.getMonth() + 1), certUrl: url, certId: certRef(id) })}`;
  const off = !id;
  async function copy() { try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setCopied(false); } }
  async function share() {
    try {
      const png = await fetch(`${certPath(id)}/image`).then(r => r.ok ? r.blob() : null).catch(() => null);
      const file = png && new File([png], 'GimmeTheSauce certificate.png', { type: 'image/png' });
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text: `${post} ${url}` });
      else await navigator.share({ title: CERT_COURSE, text: post, url });
    } catch { /* cancelled */ }
  }

  return <>
    <div className="cert-stage"><CertificateCard cert={cert} fresh refCode={id ? certRef(id) : undefined} /></div>
    <div className="cert-tools">
      <div className="cert-field">
        <label htmlFor="cert-name">Name on the certificate</label>
        <input id="cert-name" value={name} maxLength={CERT_NAME_MAX} autoComplete="name" placeholder="Your full name" onChange={e => save(e.target.value)} />
        <p>Shown as you type it. It goes into the share link, nowhere else.</p>
      </div>
      <div className="cert-actions" aria-disabled={off}>
        {canShare && <button type="button" className="course-primary" disabled={off} onClick={share}>{Icon.share} Share</button>}
        <a className={canShare ? 'course-secondary' : 'course-primary'} href={off ? undefined : `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" aria-disabled={off}>{Icon.linkedin} Post on LinkedIn</a>
        <a className="course-secondary" href={off ? undefined : profile} target="_blank" rel="noopener noreferrer" aria-disabled={off}>{Icon.linkedin} Add to profile</a>
        <a className="course-secondary" href={off ? undefined : `https://x.com/intent/post?${new URLSearchParams({ text: post, url })}`} target="_blank" rel="noopener noreferrer" aria-disabled={off}>{Icon.x} Post on X</a>
        <a className="course-secondary" href={off ? undefined : `${certPath(id)}/image?download=1`} download aria-disabled={off}>{Icon.down} Download PNG</a>
        <button type="button" className="course-secondary" disabled={off} onClick={copy}>{Icon.link} {copied ? 'Link copied' : 'Copy link'}</button>
      </div>
    </div>
    <p className="cert-note">{off ? 'Type your name to unlock the share buttons. ' : <><Link href={certPath(id)} className="underline underline-offset-4">Open your public certificate page</Link>. </>}Anyone with the link sees the certificate; it is never listed in search engines.</p>
  </>;
}

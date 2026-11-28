// The course certificate: what a learner gets once every chapter quiz of the course is passed.
// Progress lives in the learner's browser, so a certificate carries its own data in its link
// (name, date, chapters, quiz average). It shows completion; it is not a verified credential.

export const CERT_COURSE = 'From idea to revenue';
export const CERT_SUBTITLE = 'The app growth course';
export const CERT_ISSUER = 'GimmeTheSauce';
export const CERT_NAME_KEY = 'sauce.course.certificate-name.v1';
export const CERT_NAME_MAX = 48;

export type Certificate = {
  /** Learner's name, as they typed it. */
  name: string;
  /** Completion date, YYYY-MM-DD. */
  date: string;
  /** Chapters passed. */
  chapters: number;
  /** Average quiz score in percent, 0–100. */
  score: number;
};

const b64url = {
  encode(text: string) {
    const bytes = new TextEncoder().encode(text);
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  decode(text: string) {
    const bin = atob(text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4));
    return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
  },
};

/** A short checksum so a mistyped or cut link shows "not found" instead of a wrong name. */
function check(payload: string) {
  let h = 2166136261;
  for (let i = 0; i < payload.length; i++) h = Math.imul(h ^ payload.charCodeAt(i), 16777619) >>> 0;
  return h.toString(36).padStart(7, '0').slice(-7);
}

export function cleanName(name: string) {
  return name.replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, CERT_NAME_MAX);
}

export function encodeCertificate(c: Certificate) {
  const payload = b64url.encode(JSON.stringify([cleanName(c.name), c.date, c.chapters, Math.round(c.score)]));
  return `${payload}.${check(payload)}`;
}

export function decodeCertificate(id: string): Certificate | null {
  try {
    const [payload, sum] = decodeURIComponent(id).split('.');
    if (!payload || sum !== check(payload) || payload.length > 400) return null;
    const raw: unknown = JSON.parse(b64url.decode(payload));
    if (!Array.isArray(raw) || raw.length !== 4) return null;
    const [name, date, chapters, score] = raw;
    if (typeof name !== 'string' || !cleanName(name) || typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    if (!Number.isInteger(chapters) || chapters < 1 || chapters > 200 || !Number.isInteger(score) || score < 0 || score > 100) return null;
    return { name: cleanName(name), date, chapters, score };
  } catch { return null; }
}

/** "28 November 2026". */
export function certDate(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

/** The reference printed on the certificate: stable for one link. */
export const certRef = (id: string) => 'SAUCE-' + id.split('.')[1]?.toUpperCase();

/** Name size in px on the 1200-wide layout: as large as fits beside the seal (Instrument Serif italic averages ~0.43em a letter). */
export const certNameSize = (name: string) => Math.max(40, Math.min(88, Math.floor(770 / (Math.max(1, name.length) * 0.43))));

export const certPath = (id: string) => `/course/certificate/${id}`;

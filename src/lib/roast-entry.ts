import type { ChatHistory } from './chat-history';

export const ROAST_ENTRY = 'mobile_roast_v1' as const;
export const ROAST_ENTRY_URL = '/chat/marc-louvion?mode=roast&starter=free-roast';
export const ROAST_DRAFT = "I'm building [your app idea] for [your audience]. What's the weakest assumption, and what should I test first?";

export function hasRoastPlaceholders(text: string) {
  return /\[your (?:app idea|audience)\]/i.test(text);
}

/** An untouched example can sit before or after the user's own question in a saved draft. */
export function roastOpeningMessage(text: string, hasMedia: boolean): string | null {
  let question = text.trim();
  if (question.startsWith(ROAST_DRAFT)) question = question.slice(ROAST_DRAFT.length).trim();
  else if (question.endsWith(ROAST_DRAFT)) question = question.slice(0, -ROAST_DRAFT.length).trim();
  if (hasRoastPlaceholders(question) || (!question && !hasMedia)) return null;
  return question;
}

/** Effect replays and return visits preserve an unfinished draft, never another chat. */
export function openRoastStarter(history: ChatHistory) {
  const unfinished = history.getSnapshot().conversations
    .filter(chat => chat.slug === 'marc-louvion' && chat.entry === ROAST_ENTRY && !chat.deletedAt && !chat.messages.length)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  return unfinished ?? history.create('marc-louvion', 'roast', null, { entry: ROAST_ENTRY, draft: ROAST_DRAFT });
}

// Homepage roast box: one question, answered by a team of three mentors in one round.
export const TEAM_ROAST_ENTRY = 'home_team_roast_v1' as const;
export const TEAM_ROAST_HOST = 'marc-louvion';
export const TEAM_ROAST_GUESTS = ['pieter-levels', 'nikita-bier'];
export const TEAM_ROAST_URL = `/chat/${TEAM_ROAST_HOST}?mode=roast&starter=team-roast`;
export const TEAM_ROAST_MAX_LENGTH = 600;
const PENDING_KEY = 'sauce:team-roast:pending';
const AUTOSEND_KEY = 'sauce:team-roast:autosend';
const IMAGES_KEY = 'sauce:team-roast:images:';
export const TEAM_ROAST_MAX_MENTORS = 3;
export const TEAM_ROAST_MAX_IMAGES = 3;
const SLUG = /^[a-z0-9-]{1,80}$/;

/** The chat that opens a team roast hosted by `host`. */
export const teamRoastUrl = (host = TEAM_ROAST_HOST) => `/chat/${host}?mode=roast&starter=team-roast`;

type PendingImage = { id: string; name: string; mediaType: 'image/jpeg' | 'image/png' | 'image/webp'; dataUrl: string };
type Pending = { question: string; mentors: string[]; images: PendingImage[] };

/**
 * The question, the chosen team (host first) and any screenshots travel in session storage,
 * never in the URL. Screenshots too large for storage are dropped and the question still goes.
 */
export function stashTeamRoast(text: string, mentors: string[] = [TEAM_ROAST_HOST, ...TEAM_ROAST_GUESTS], images: PendingImage[] = []) {
  const question = text.trim().slice(0, TEAM_ROAST_MAX_LENGTH);
  const team = [...new Set(mentors.filter(slug => SLUG.test(slug)))].slice(0, TEAM_ROAST_MAX_MENTORS);
  if (!question || !team.length) return false;
  const value = { question, mentors: team, at: Date.now() };
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify({ ...value, images: images.slice(0, TEAM_ROAST_MAX_IMAGES) }));
    return true;
  } catch {
    try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ ...value, images: [] })); return true; }
    catch { return false; }
  }
}

function validImage(image: unknown): image is PendingImage {
  const x = image as PendingImage;
  return !!x && typeof x.id === 'string' && typeof x.name === 'string' && ['image/jpeg', 'image/png', 'image/webp'].includes(x.mediaType)
    && typeof x.dataUrl === 'string' && x.dataUrl.startsWith(`data:${x.mediaType};base64,`);
}

function takePendingTeamRoast(host: string, now = Date.now()): Pending | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    const value = JSON.parse(raw || 'null');
    if (typeof value?.question !== 'string' || !value.question.trim() || !Number.isFinite(value.at) || now - value.at >= 10 * 60_000) return null;
    // Older stashes carry no team: they belong to the default host.
    const mentors: string[] = Array.isArray(value.mentors) ? value.mentors.filter((slug: unknown) => typeof slug === 'string' && SLUG.test(slug)) : [TEAM_ROAST_HOST, ...TEAM_ROAST_GUESTS];
    if (mentors[0] !== host) return null;
    const images = Array.isArray(value.images) ? value.images.filter(validImage).slice(0, TEAM_ROAST_MAX_IMAGES) : [];
    return { question: value.question.trim().slice(0, TEAM_ROAST_MAX_LENGTH), mentors: mentors.slice(0, TEAM_ROAST_MAX_MENTORS), images };
  } catch { return null; }
}

/**
 * With a question from the roast box: a new team chat that sends it once when it opens.
 * Without one (reload, shared link, effect replay): the latest unsent team chat, or an empty one.
 */
export function openTeamRoast(history: ChatHistory, host = TEAM_ROAST_HOST) {
  const pending = takePendingTeamRoast(host);
  if (!pending) {
    const unfinished = history.getSnapshot().conversations
      .filter(chat => chat.slug === host && chat.entry === TEAM_ROAST_ENTRY && !chat.deletedAt && !chat.messages.length)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (unfinished) return unfinished;
  }
  const draft = pending?.question || '';
  const guests = pending ? pending.mentors.slice(1) : host === TEAM_ROAST_HOST ? TEAM_ROAST_GUESTS : [];
  const chat = history.create(host, 'roast', null, { entry: TEAM_ROAST_ENTRY, draft });
  history.update(chat.slug, chat.id, { messages: [], draft, mode: 'roast', mentorSlugs: guests });
  if (pending) try {
    if (pending.images.length) sessionStorage.setItem(IMAGES_KEY + chat.id, JSON.stringify(pending.images));
    sessionStorage.setItem(AUTOSEND_KEY, chat.id);
  } catch { /* the draft stays ready to send */ }
  return history.getSnapshot().conversations.find(item => item.id === chat.id) ?? chat;
}

/** Screenshots from the roast box, waiting to join the first message of this chat. */
export function hasTeamRoastImages(chatId: string) {
  try { return sessionStorage.getItem(IMAGES_KEY + chatId) !== null; } catch { return false; }
}
export function takeTeamRoastImages(chatId: string): PendingImage[] {
  try {
    const raw = sessionStorage.getItem(IMAGES_KEY + chatId);
    sessionStorage.removeItem(IMAGES_KEY + chatId);
    const value = JSON.parse(raw || '[]');
    return Array.isArray(value) ? value.filter(validImage).slice(0, TEAM_ROAST_MAX_IMAGES) : [];
  } catch { return []; }
}

/** True once for the chat created by the roast box; effect replays and reloads never resend. */
export function claimTeamRoastAutosend(chatId: string) {
  try {
    if (sessionStorage.getItem(AUTOSEND_KEY) !== chatId) return false;
    sessionStorage.removeItem(AUTOSEND_KEY);
    return true;
  } catch { return false; }
}

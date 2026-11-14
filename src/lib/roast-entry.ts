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

/** The question travels in session storage, never in the URL. */
export function stashTeamRoast(text: string) {
  const question = text.trim().slice(0, TEAM_ROAST_MAX_LENGTH);
  if (!question) return false;
  try { sessionStorage.setItem(PENDING_KEY, JSON.stringify({ question, at: Date.now() })); return true; }
  catch { return false; }
}

function takePendingTeamRoast(now = Date.now()): string | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    const value = JSON.parse(raw || 'null');
    return typeof value?.question === 'string' && value.question.trim() && Number.isFinite(value.at) && now - value.at < 10 * 60_000
      ? value.question.trim().slice(0, TEAM_ROAST_MAX_LENGTH) : null;
  } catch { return null; }
}

/**
 * With a question from the roast box: a new team chat that sends it once when it opens.
 * Without one (reload, shared link, effect replay): the latest unsent team chat, or an empty one.
 */
export function openTeamRoast(history: ChatHistory) {
  const question = takePendingTeamRoast();
  if (!question) {
    const unfinished = history.getSnapshot().conversations
      .filter(chat => chat.slug === TEAM_ROAST_HOST && chat.entry === TEAM_ROAST_ENTRY && !chat.deletedAt && !chat.messages.length)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0];
    if (unfinished) return unfinished;
  }
  const draft = question || '';
  const chat = history.create(TEAM_ROAST_HOST, 'roast', null, { entry: TEAM_ROAST_ENTRY, draft });
  history.update(chat.slug, chat.id, { messages: [], draft, mode: 'roast', mentorSlugs: TEAM_ROAST_GUESTS });
  if (question) try { sessionStorage.setItem(AUTOSEND_KEY, chat.id); } catch { /* the draft stays ready to send */ }
  return history.getSnapshot().conversations.find(item => item.id === chat.id) ?? chat;
}

/** True once for the chat created by the roast box; effect replays and reloads never resend. */
export function claimTeamRoastAutosend(chatId: string) {
  try {
    if (sessionStorage.getItem(AUTOSEND_KEY) !== chatId) return false;
    sessionStorage.removeItem(AUTOSEND_KEY);
    return true;
  } catch { return false; }
}

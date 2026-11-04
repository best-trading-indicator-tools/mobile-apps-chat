import type { ChatHistory } from './chat-history';

export const ROAST_ENTRY = 'mobile_roast_v1' as const;
export const ROAST_ENTRY_URL = '/chat/marc-louvion?mode=roast&starter=free-roast';
export const ROAST_DRAFT = "I'm building [your app idea] for [your audience]. What's the weakest assumption, and what should I test first?";

export function hasRoastPlaceholders(text: string) {
  return /\[your (?:app idea|audience)\]/i.test(text);
}

/** Effect replays and return visits preserve an unfinished draft, never another chat. */
export function openRoastStarter(history: ChatHistory) {
  const unfinished = history.getSnapshot().conversations
    .filter(chat => chat.slug === 'marc-louvion' && chat.entry === ROAST_ENTRY && !chat.deletedAt && !chat.messages.length)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  return unfinished ?? history.create('marc-louvion', 'roast', null, { entry: ROAST_ENTRY, draft: ROAST_DRAFT });
}

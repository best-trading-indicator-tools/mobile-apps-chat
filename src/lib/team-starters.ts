import type { ChatHistory } from './chat-history';

export type TeamStarter = { id: string; title: string; mentors: string[]; draft: string };

export function teamStarterHref(example: { id: string; mentors: string[] }) {
  return `/chat/${example.mentors[0]}?team=${encodeURIComponent(example.id)}`;
}

/** Open a draft, never send it. Returning to an unfinished example preserves the user's edits. */
export function openTeamStarter(history: ChatHistory, starter: TeamStarter, appProfileId?: string | null) {
  const existing = history.getSnapshot().conversations
    .filter(chat => chat.slug === starter.mentors[0] && chat.promptExampleId === starter.id && !chat.deletedAt && !chat.messages.length)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  if (existing) return existing;
  const chat = history.create(starter.mentors[0], 'normal', appProfileId, { draft: starter.draft, promptExampleId: starter.id });
  history.update(chat.slug, chat.id, { messages: [], draft: starter.draft, mode: 'normal', mentorSlugs: starter.mentors.slice(1) });
  history.rename(chat.slug, chat.id, starter.title);
  return history.getSnapshot().conversations.find(item => item.id === chat.id)!;
}

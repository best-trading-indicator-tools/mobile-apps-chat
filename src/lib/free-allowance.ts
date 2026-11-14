export const FREE_REPLIES_PER_DAY = 3;
export const freeAllowanceDay = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
export function readFreeAllowance(raw: string | null, now = Date.now()): number {
  try { const value = JSON.parse(raw || 'null'); return value?.day === freeAllowanceDay(now) && Number.isInteger(value.count) ? Math.max(0, Math.min(FREE_REPLIES_PER_DAY, value.count)) : 0; } catch { return 0; }
}
/** A keyless visitor can spend the day's free replies on one team round: one question, up to three mentors. */
export const FREE_TEAM_SIZE = 3;
export function freeConversationAllowed(messages: { role: string; video?: unknown; personaSlug?: string }[], participants: string[]) {
  if (participants.length > 1) {
    // The opening question, then the earlier replies of this same round, each from a different team member.
    const replies = messages.slice(1);
    return participants.length <= FREE_TEAM_SIZE && messages[0]?.role === 'user' && !messages[0].video && replies.length < participants.length
      && replies.every(m => m.role === 'assistant' && !m.video && !!m.personaSlug && participants.includes(m.personaSlug))
      && new Set(replies.map(m => m.personaSlug)).size === replies.length;
  }
  return participants.length === 1 && messages.length > 0 && messages.length <= FREE_REPLIES_PER_DAY * 2 - 1 && messages.length % 2 === 1
    && messages.every((m, index) => !m.video && m.role === (index % 2 ? 'assistant' : 'user') && (!m.personaSlug || m.personaSlug === participants[0]));
}

export const FREE_REPLIES_PER_DAY = 3;
export const freeAllowanceDay = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
export function readFreeAllowance(raw: string | null, now = Date.now()): number {
  try { const value = JSON.parse(raw || 'null'); return value?.day === freeAllowanceDay(now) && Number.isInteger(value.count) ? Math.max(0, Math.min(FREE_REPLIES_PER_DAY, value.count)) : 0; } catch { return 0; }
}
export function freeConversationAllowed(messages: { role: string; video?: unknown; personaSlug?: string }[], participants: string[]) {
  return participants.length === 1 && messages.length > 0 && messages.length <= FREE_REPLIES_PER_DAY * 2 - 1 && messages.length % 2 === 1
    && messages.every((m, index) => !m.video && m.role === (index % 2 ? 'assistant' : 'user') && (!m.personaSlug || m.personaSlug === participants[0]));
}

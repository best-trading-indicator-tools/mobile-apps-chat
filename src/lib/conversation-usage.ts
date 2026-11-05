import type { ContentAttribution } from './content-attribution';
import { trackChatStarted, type ChatEntry } from './datafast-browser';
import { countUsage, type UsageEvent } from './usage';

type Channel = 'text' | 'voice';
type Milestones = { first?: number; voiceStarted?: boolean; followed?: boolean; pairs: string[] };
const memory = new Map<string, Milestones>();
const dayMs = 86_400_000;

// The local conversation ID is used only to keep a per-chat receipt in this browser.
export function advanceMilestones(current: Milestones, participants: string[], firstSend: boolean, now: number, channel: Channel = 'text') {
  const state = { ...current, pairs: [...current.pairs] };
  const events: UsageEvent[] = [];
  const chatStarted = firstSend && state.first === undefined && !state.voiceStarted;
  // Voice shares the DataFast goal, while the public Vercel milestones measure text chats.
  if (channel === 'voice') {
    if (chatStarted) state.voiceStarted = true;
    return { state, events, chatStarted };
  }
  const persona = participants[0];
  if (firstSend && state.first === undefined) {
    state.first = now;
    events.push({ name: 'Tracked Chat Start', props: { persona } });
  } else if (!firstSend && state.first !== undefined && !state.followed && now >= state.first && now - state.first <= dayMs) {
    state.followed = true;
    const nextDay = Math.floor(now / dayMs) > Math.floor(state.first / dayMs);
    events.push({ name: nextDay ? 'Follow-up Next UTC Day' : 'Follow-up Same UTC Day', props: { persona } });
  }
  const team = [...new Set(participants)].sort();
  for (let i = 0; i < team.length; i++) {
    for (const other of team.slice(i + 1)) {
      const pair = team[i] + '|' + other;
      if (!state.pairs.includes(pair)) {
        state.pairs.push(pair);
        events.push({ name: 'Mentor Duo', props: { pair, first: team[i] } });
      }
    }
  }
  return { state, events, chatStarted };
}

export function recordConversationUsage(id: string, participants: string[], firstSend: boolean, channel: Channel = 'text', entry: ChatEntry = 'standard', source?: ContentAttribution) {
  const key = 'sauce.usage.v1.' + participants[0] + '.' + id;
  const now = Date.now();
  function record() {
    let current = memory.get(key) ?? { pairs: [] };
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const saved = JSON.parse(raw) as Milestones;
        if (Array.isArray(saved.pairs)) current = {
          voiceStarted: current.voiceStarted || saved.voiceStarted,
          first: current.first ?? saved.first, followed: current.followed || saved.followed,
          pairs: [...new Set([...current.pairs, ...saved.pairs])],
        };
      }
    } catch { /* Storage can be disabled. Retain milestones in tab memory. */ }
    const { state, events, chatStarted } = advanceMilestones(current, participants, firstSend, now, channel);
    if (!events.length && !chatStarted) return;
    memory.set(key, state);
    try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Tab fallback. */ }
    if (chatStarted) trackChatStarted(participants[0], channel, entry, source);
    events.forEach(countUsage);
  }
  if (navigator.locks) void navigator.locks.request(key, record).catch(() => {});
  else record();
}

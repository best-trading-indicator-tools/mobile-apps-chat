import type { ContentAttribution } from './content-attribution';
import { trackEngagementGoal, type ChatEntry, type EngagementGoal } from './datafast-browser';

type State = { started?: boolean; firstReply?: boolean; continued?: boolean; connectionNeeded?: boolean };
type Event = 'first_submitted' | 'submitted' | 'reply_complete' | 'reply_failed' | 'connection_needed';
const memory = new Map<string, State>();

export function advanceEngagement(current: State, event: Event): { state: State; goal?: EngagementGoal } {
  const state = { ...current };
  if (event === 'first_submitted') state.started = true;
  if (event === 'reply_complete' && state.started && !state.firstReply) {
    state.firstReply = true;
    return { state, goal: 'chat_first_reply' };
  }
  if (event === 'submitted' && state.firstReply && !state.continued) {
    state.continued = true;
    return { state, goal: 'chat_continued' };
  }
  if (event === 'connection_needed' && !state.connectionNeeded) {
    state.connectionNeeded = true;
    return { state, goal: 'chat_connection_needed' };
  }
  return { state, ...(event === 'reply_failed' ? { goal: 'chat_reply_failed' as const } : {}) };
}

export function recordChatEngagement(id: string, persona: string, event: Event, entry: ChatEntry, access: 'free' | 'connected', source?: ContentAttribution) {
  // Conversation IDs stay in the browser solely to deduplicate milestones.
  const key = `sauce.engagement.v1.${persona}.${id}`;
  const record = () => {
    let state = memory.get(key) || {};
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '{}');
      state = { started: state.started || saved?.started === true,
        firstReply: state.firstReply || saved?.firstReply === true,
        continued: state.continued || saved?.continued === true,
        connectionNeeded: state.connectionNeeded || saved?.connectionNeeded === true };
    } catch { /* Storage may be blocked; retain this tab's receipt. */ }
    const next = advanceEngagement(state, event);
    memory.set(key, next.state);
    try { localStorage.setItem(key, JSON.stringify(next.state)); } catch { /* Tab memory remains available. */ }
    if (next.goal) trackEngagementGoal(next.goal, persona, entry, access, source);
  };
  if (navigator.locks) void navigator.locks.request(key, record).catch(() => {});
  else record();
}

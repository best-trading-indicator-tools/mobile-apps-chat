import { initDataFast } from 'datafast';
import { datafastSite, isDatafastHost } from './datafast';

let client: ReturnType<typeof initDataFast> | undefined;

export function getBrowserDataFast() {
  if (typeof window === 'undefined' || !isDatafastHost(window.location.hostname)) return;
  // Supply sanitized page paths explicitly so private chat and checkout IDs stay local.
  return client ??= initDataFast({
    ...datafastSite,
    cookieless: true,
    autoCapturePageviews: false,
    maxQueueSize: 1,
  }).catch(error => {
    client = undefined;
    throw error;
  });
}

export type ChatEntry = 'standard' | 'mobile_roast_v1';
export type EngagementGoal = 'chat_first_reply' | 'chat_continued' | 'chat_reply_failed' | 'chat_connection_needed';

export function trackChatStarted(persona: string, channel = 'text', entry: ChatEntry = 'standard') {
  void getBrowserDataFast()?.then(datafast => datafast.track('chat_started', { persona, channel, entry }))
    .catch(() => { /* Analytics must not interrupt a chat. */ });
}

export function trackEngagementGoal(goal: EngagementGoal, persona: string, entry: ChatEntry, access: 'free' | 'connected') {
  // Fixed metadata only: no messages, errors, keys, product names or conversation IDs.
  void getBrowserDataFast()?.then(datafast => datafast.track(goal, { persona, channel: 'text', entry, access }))
    .catch(() => { /* Analytics must not interrupt a chat. */ });
}

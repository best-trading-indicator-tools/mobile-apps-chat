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

export function trackChatStarted(persona: string) {
  void getBrowserDataFast()?.then(datafast => datafast.track('chat_started', { persona }))
    .catch(() => { /* Analytics must not interrupt a chat. */ });
}

// Mentor check-in notifications. Scope: /checkin-sw.js only handles push and notification clicks.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = {}; }
  if (typeof data.title !== 'string' || typeof data.url !== 'string') return;
  const url = new URL(data.url, self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(self.registration.showNotification(data.title, {
    body: typeof data.body === 'string' ? data.body : '',
    tag: typeof data.tag === 'string' ? data.tag : 'sauce-checkin',
    icon: '/icon.png',
    badge: '/icon.png',
    data: { url: url.href, token: typeof data.token === 'string' ? data.token : '' },
    actions: Array.isArray(data.actions) ? data.actions.slice(0, 2) : [],
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const { url, token } = event.notification.data || {};
  const action = event.action;
  const answer = ['improved', 'no_change', 'running'].includes(action) && token;
  event.waitUntil((async () => {
    if (answer) {
      // One tap from the notification records the answer; the page then confirms and offers chat or a call.
      const response = await fetch('/api/checkins/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, action }),
      }).catch(() => null);
      const ok = !!(response && response.ok);
      const done = new URL(url);
      done.hash += '&recorded=' + (ok ? action : 'error');
      // Confirm in place instead of pulling the user into the browser; a tap opens the details page.
      return self.registration.showNotification(ok ? 'Result recorded' : 'Could not record that', {
        body: ok ? 'Saved to your test. Tap to add the number or talk it through with your AI mentor.' : 'Tap to record your result in Sauce.',
        tag: event.notification.tag,
        icon: '/icon.png',
        data: { url: done.href, token: '' },
      });
    }
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const existing = windows.find((client) => client.url === url);
    return existing ? existing.focus() : self.clients.openWindow(url);
  })());
});

"use client";

// Remembers, in this browser only, whether the visitor joined the newsletter and when the
// signup popup may show again. Nothing here leaves the browser; the email is never stored.
const STORAGE_KEY = "sauce.newsletter.v1";
const DAY = 24 * 60 * 60 * 1000;
// After the popup shows, wait this long before showing it again, even if it was ignored.
const AFTER_SHOWN_DAYS = 3;
// After each close: 2 weeks, then 6 weeks, then 4 months.
const AFTER_CLOSE_DAYS = [14, 45, 120];

type State = { subscribed?: boolean; dismissals?: number; snoozedUntil?: number };

let fallback: State = {};

function read(): State {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...fallback, ...JSON.parse(raw) as State } : fallback;
  } catch {
    return fallback;
  }
}

function write(next: State) {
  fallback = next;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
  catch { /* Blocked storage: the in-memory copy still covers this visit. */ }
}

export function canOfferNewsletter(now = Date.now()) {
  const state = read();
  return !state.subscribed && now >= (state.snoozedUntil ?? 0);
}

export function noteNewsletterPopupShown(now = Date.now()) {
  const state = read();
  write({ ...state, snoozedUntil: Math.max(state.snoozedUntil ?? 0, now + AFTER_SHOWN_DAYS * DAY) });
}

export function snoozeNewsletterPopup(now = Date.now()) {
  const state = read();
  const dismissals = (state.dismissals ?? 0) + 1;
  const days = AFTER_CLOSE_DAYS[Math.min(dismissals, AFTER_CLOSE_DAYS.length) - 1];
  write({ ...state, dismissals, snoozedUntil: now + days * DAY });
}

export function markNewsletterSubscribed() {
  write({ ...read(), subscribed: true });
}

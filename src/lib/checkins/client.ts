import { workspaceFetch } from "../workspace/client";
import type { CheckinSettings } from "./schedule";

export type CheckinTest = { productId: string; testId: string; mentors: string[]; email: boolean; push: boolean; optedOut: boolean };
export type CheckinState = {
  settings: CheckinSettings;
  emailVerified: boolean;
  emailAvailable: boolean;
  pushKey: string | null;
  devices: number;
  tests: CheckinTest[];
};
export type PushSupport = "supported" | "ios-home-screen" | "denied" | "unsupported";

async function call<T>(account: string, path: string, init?: RequestInit): Promise<T> {
  const response = await workspaceFetch(path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } }, account);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Check-ins are unavailable right now.");
  return data as T;
}
export const browserTimeZone = () => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; }
};

let cached: { account: string; state: Promise<CheckinState> } | null = null;
export function loadCheckins(account: string, fresh = false) {
  if (!fresh && cached?.account === account) return cached.state;
  const state = call<CheckinState>(account, "/api/checkins/settings");
  cached = { account, state };
  state.catch(() => { if (cached?.state === state) cached = null; });
  return state;
}
export async function saveCheckinSettings(account: string, patch: Partial<CheckinSettings>) {
  const result = await call<{ settings: CheckinSettings }>(account, "/api/checkins/settings", { method: "POST", body: JSON.stringify(patch) });
  cached = null;
  return result.settings;
}
export async function setTestCheckin(account: string, test: { productId: string; testId: string; mentors: string[]; email: boolean; push: boolean }) {
  const result = await call<{ checkin: CheckinTest }>(account, "/api/checkins/tests", { method: "POST", body: JSON.stringify({ ...test, timeZone: browserTimeZone() }) });
  cached = null;
  return result.checkin;
}

/** iPhone and iPad Safari only deliver web push to a site opened from the Home Screen (iOS 16.4+). */
export function pushSupport(): PushSupport {
  if (typeof window === "undefined") return "unsupported";
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return ios && !standalone ? "ios-home-screen" : "unsupported";
  if (Notification.permission === "denied") return "denied";
  return "supported";
}

async function registration() {
  return navigator.serviceWorker.register("/checkin-sw.js", { scope: "/" }).then(() => navigator.serviceWorker.ready);
}
export async function devicePushEnabled() {
  if (pushSupport() !== "supported" || Notification.permission !== "granted") return false;
  const existing = await navigator.serviceWorker.getRegistration("/");
  return !!(await existing?.pushManager.getSubscription());
}
/** Must run inside a click: browsers only show the permission prompt for a user gesture. */
export async function enableDevicePush(account: string, key: string) {
  const support = pushSupport();
  if (support === "ios-home-screen") throw new Error("On iPhone and iPad, notifications need Sauce opened from your Home Screen. Use email for now.");
  if (support === "denied") throw new Error("Notifications are blocked for this site. Allow them in your browser settings, then try again.");
  if (support !== "supported") throw new Error("This browser can’t receive notifications. Use email instead.");
  if ((await Notification.requestPermission()) !== "granted") throw new Error("Notifications weren’t allowed. You can still use email.");
  const sw = await registration();
  const subscription = (await sw.pushManager.getSubscription()) || await sw.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: Uint8Array.from(atob(key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)),
  });
  await call(account, "/api/checkins/push", { method: "POST", body: JSON.stringify(subscription.toJSON()) });
  cached = null;
}
export async function disableDevicePush(account: string) {
  const existing = "serviceWorker" in navigator ? await navigator.serviceWorker.getRegistration("/") : undefined;
  const subscription = await existing?.pushManager.getSubscription();
  if (subscription) {
    await call(account, "/api/checkins/push", { method: "DELETE", body: JSON.stringify({ endpoint: subscription.endpoint }) });
    await subscription.unsubscribe().catch(() => false);
  }
  cached = null;
}

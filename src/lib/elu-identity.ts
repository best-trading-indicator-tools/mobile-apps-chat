declare global {
  interface Window {
    elu?: { identify(id: string): void; reset(): void };
  }
}

const tagSelector = 'script[src="https://elu.dev/v1/elu_pk_live_WDcAp22groVpgPDXRnGuMTBnAG.js"]';
const storageKey = 'sauce.elu.user';
let appliedId: string | null = null;
let cancelPending: (() => void) | undefined;
let logoutPending = false;

export function syncEluUser(userId: string | null, loggedOut = false) {
  if (typeof window === 'undefined') return;
  cancelPending?.();
  logoutPending ||= loggedOut;

  function apply() {
    if (typeof window !== 'undefined' && window.elu) {
      let previousId = appliedId;
      try {
        previousId = window.localStorage.getItem(storageKey) ?? appliedId;
      } catch { /* Storage can be unavailable in a private browser. */ }

      try {
        const switching = (previousId !== null && previousId !== userId)
          || (appliedId !== null && appliedId !== userId);
        if (logoutPending || switching) window.elu.reset();
        if (userId && (appliedId !== userId || switching || logoutPending)) {
          // ELU Analytics: associate this session with the signed-in user's stable
          // internal ID. Do not send direct identifiers or other PII.
          window.elu.identify(userId);
        }
        appliedId = userId;
        logoutPending = false;
      } catch { return; } // Analytics must not interrupt sign-in or logout.

      // Remember an identified session across reloads without rotating anonymous visitors.
      try {
        if (userId) window.localStorage.setItem(storageKey, userId);
        else if (previousId) window.localStorage.removeItem(storageKey);
      } catch { /* The in-memory identity still works for this page. */ }
    }
  }

  if (window.elu) {
    apply();
    return;
  }
  const tag = document.querySelector<HTMLScriptElement>(tagSelector);
  if (!tag) return;
  function cancel() {
    tag?.removeEventListener('load', onLoad);
    if (cancelPending === cancel) cancelPending = undefined;
  }
  function onLoad() {
    cancel();
    apply();
  }
  tag.addEventListener('load', onLoad, { once: true });
  cancelPending = cancel;
  return cancel;
}

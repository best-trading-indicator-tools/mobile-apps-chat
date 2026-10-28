"use client";

const STORAGE_KEY = "sauce.welcome.v1";
let dismissedThisVisit = false;

export function needsWelcome() {
  if (dismissedThisVisit) return false;
  try { return localStorage.getItem(STORAGE_KEY) !== "done"; }
  catch { return true; }
}

export function dismissWelcome() {
  dismissedThisVisit = true;
  try { localStorage.setItem(STORAGE_KEY, "done"); }
  catch { /* The tour can still be dismissed when browser storage is blocked. */ }
}

export function openWelcome() {
  window.dispatchEvent(new Event("sauce:open-welcome"));
}

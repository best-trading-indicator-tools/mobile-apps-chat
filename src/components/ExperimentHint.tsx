"use client";

import { useSyncExternalStore } from "react";
import Link from "@/components/Link";
import styles from "./ExperimentHint.module.css";

const STORAGE_KEY = "sauce.experiment-onboarding.v1";
const CHANGE_EVENT = "sauce:experiment-onboarding";
let dismissedThisVisit = false;
function isDismissed() {
  if (dismissedThisVisit) return true;
  try {
    return localStorage.getItem(STORAGE_KEY) === "done";
  } catch {
    return false;
  }
}
function subscribe(listener: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", storage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", storage);
  };
}
export function dismissExperimentHint() {
  dismissedThisVisit = true;
  try {
    localStorage.setItem(STORAGE_KEY, "done");
  } catch {
    /* Still dismiss for this visit when storage is unavailable. */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
export function ExperimentHint({ productId }: { productId?: string }) {
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => true);
  if (dismissed) return null;
  return (
    <aside className={styles.hint} aria-label="Save your first experiment">
      <div className={styles.heading}>
        <span className={styles.number} aria-hidden="true">
          01
        </span>
        <h3>Save your first experiment.</h3>
        <button
          type="button"
          aria-label="Dismiss experiment guide"
          onClick={dismissExperimentHint}
        >
          ×
        </button>
      </div>
      <p>
        Use <strong>Track this test</strong> above to choose one change and
        confirm it. Find it later in <strong>My workspace</strong>, ready for
        your results and a mentor review.
      </p>
      <div className={styles.bottom}>
        <span>
          Save a test <span aria-hidden="true">→</span> Add results{" "}
          <span aria-hidden="true">→</span> Review
        </span>
        <Link
          href={
            productId
              ? `/workspace?product=${encodeURIComponent(productId)}`
              : "/workspace"
          }
          onClick={dismissExperimentHint}
        >
          Open workspace <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </aside>
  );
}

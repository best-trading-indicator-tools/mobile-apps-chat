"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { refreshAccount } from "./AccountState";
import { workspaceFetch } from "@/lib/workspace/client";
import {
  EMAIL_CHANGE_PARAM,
  emailChangeNotice,
  isEmailChangeStatus,
} from "@/lib/workspace/email-change";

/**
 * Account email in Account & sync. Sign-in links and mentor check-in emails go to this address.
 * A change needs both confirmation links (current and new address), so the waiting state names both inboxes.
 */
export function AccountEmail({
  account,
  email,
  pendingEmail,
}: {
  account: string;
  email: string;
  pendingEmail?: string;
}) {
  const returned = useSearchParams().get(EMAIL_CHANGE_PARAM);
  // Keep the result of the link that brought the user here, then drop it from the address bar.
  const [status] = useState(() =>
    isEmailChangeStatus(returned) ? returned : null,
  );
  const [open, setOpen] = useState(false),
    [value, setValue] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [sent, setSent] = useState("");
  const input = useRef<HTMLInputElement>(null);
  // Coming back from a confirmation link: read the address Supabase now has on file.
  useEffect(() => {
    if (!status) return;
    void refreshAccount(true);
    const url = new URL(window.location.href);
    url.searchParams.delete(EMAIL_CHANGE_PARAM);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }, [status]);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  const waitingFor = sent || pendingEmail || "";
  // Supabase is waiting for links; after a returned link its own notice explains the next step.
  const waiting = !!waitingFor && waitingFor !== email && (!!sent || !status);
  async function submit() {
    setBusy(true);
    setError("");
    try {
      const response = await workspaceFetch(
        "/api/account/email",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: value.trim() }),
        },
        account,
      );
      const data = await response.json().catch(() => ({}));
      if (!response.ok)
        throw new Error(
          data.error === "Check your email address and code."
            ? "Enter a valid email address."
            : data.error || "Could not start the email change. Try again.",
        );
      setSent(data.pendingEmail || value.trim().toLowerCase());
      setOpen(false);
      setValue("");
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not start the email change. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ws-account-email">
      <p className="ws-account-email-label">Account email</p>
      <p className="ws-account-email-value">{email}</p>
      <p className="ws-account-email-note">
        Sign-in links and mentor check-in emails go here.
      </p>
      {status && !sent && (
        <p
          role={status === "failed" ? "alert" : "status"}
          className={status === "failed" ? "ws-account-email-error" : "ws-account-email-status"}
        >
          {emailChangeNotice[status]}
        </p>
      )}
      {waiting && !open && (
        <div role="status" className="ws-account-email-status">
          <p>
            <strong>Check both inboxes.</strong> We sent a confirmation link to{" "}
            <b>{email}</b> and to <b>{waitingFor}</b>. Open both within 10
            minutes, ideally in this browser. Your email changes after the
            second one.
          </p>
          <button
            type="button"
            className="ws-quiet"
            onClick={() => {
              setOpen(true);
              setError("");
            }}
          >
            Use a different address or resend
          </button>
        </div>
      )}
      {open ? (
        <form
          className="ws-signin ws-account-email-form"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label>
            New email address
            <input
              ref={input}
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={value}
              disabled={busy}
              onChange={(e) => setValue(e.target.value)}
              placeholder="you@company.com"
            />
          </label>
          <p className="ws-account-email-note">
            We’ll email a confirmation link to {email} and to the new address.
            Nothing changes until you open both.
          </p>
          {error && (
            <p role="alert" className="ws-account-email-error">
              {error}
            </p>
          )}
          <div className="ws-account-email-actions">
            <button className="ws-primary" disabled={busy || !value.trim()}>
              {busy ? "Sending…" : "Send confirmation links"}
            </button>
            <button
              type="button"
              className="ws-quiet"
              disabled={busy}
              onClick={() => {
                setOpen(false);
                setValue("");
                setError("");
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        !waiting && (
          <button
            type="button"
            className="ws-quiet ws-account-email-change"
            onClick={() => {
              setOpen(true);
              setError("");
            }}
          >
            Change email
          </button>
        )
      )}
    </div>
  );
}

"use client";
import { useState } from "react";
import { refreshAccount } from "./AccountState";
export function AccountSignIn({ next = "/workspace" }: { next?: string }) {
  const [email, setEmail] = useState(""),
    [code, setCode] = useState(""),
    [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(verify: boolean) {
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`/api/account/${verify ? "verify" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, next }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      if (verify) {
        await refreshAccount(true);
        if (next.startsWith("/oauth/")) window.location.assign(next);
      } else setSent(true);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Sign-in unavailable. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      className="ws-signin"
      onSubmit={(e) => {
        e.preventDefault();
        void submit(sent);
      }}
    >
      <h2>{sent ? "Check your inbox" : "Keep your next move."}</h2>
      <p>
        {sent
          ? "Open the sign-in link on this browser, or enter the code from your email. Your existing work stays on this device until you choose to import it."
          : "Save your products and tests across devices. You can keep trying Sauce without an account."}
      </p>
      <label>
        Email address
        <input
          autoComplete="email"
          type="email"
          required
          value={email}
          disabled={sent}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
        />
      </label>
      {sent && (
        <label>
          One-time code
          <input
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]{6,8}"
            value={code}
            required
            onChange={(e) => setCode(e.target.value)}
          />
        </label>
      )}
      {error && (
        <p role="alert" className="ws-error">
          {error}
        </p>
      )}
      <button className="ws-primary" disabled={busy}>
        {busy ? "One moment…" : sent ? "Sign in" : "Email me a sign-in link"}
      </button>
      {!sent && (
        <button
          type="button"
          className="ws-quiet"
          disabled={busy || !email.trim()}
          onClick={() => setSent(true)}
        >
          I already have a code
        </button>
      )}
      {sent && (
        <button
          type="button"
          className="ws-quiet"
          disabled={busy}
          onClick={() => {
            setSent(false);
            setCode("");
          }}
        >
          Use another email / resend
        </button>
      )}
      <small>
        No password needed. <a href="/trust">How Sauce handles your data</a>.
      </small>
    </form>
  );
}

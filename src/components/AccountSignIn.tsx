"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { refreshAccount } from "./AccountState";
export function AccountSignIn({ next = "/workspace" }: { next?: string }) {
  const reason = useSearchParams().get("signin");
  const signInErrors: Record<string, string> = {
    cancelled:
      "Google sign-in was cancelled. Try again or continue with email.",
    expired:
      "That sign-in attempt expired or was opened in another browser. Try Google again, or enter the code from your email.",
    failed:
      "We couldn’t finish signing you in. Try again or continue with email.",
    "link-expired":
      "That email link was already used or has expired. Request a new sign-in link or continue with Google.",
  };
  const [email, setEmail] = useState(""),
    [code, setCode] = useState(""),
    [sent, setSent] = useState(false),
    [emailOpen, setEmailOpen] = useState(false),
    [busy, setBusy] = useState<"google" | "email" | null>(null),
    [error, setError] = useState(signInErrors[reason || ""] || "");
  useEffect(() => {
    // A browser-back return from Google can restore this page from bfcache.
    const resume = () => setBusy(null);
    window.addEventListener("pageshow", resume);
    return () => window.removeEventListener("pageshow", resume);
  }, []);
  async function googleSignIn() {
    setBusy("google");
    setError("");
    try {
      const response = await fetch("/api/account/google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ next }),
      });
      const data = await response.json();
      if (!response.ok || !data.url)
        throw new Error(
          data.error ||
            "Google sign-in is unavailable. Try again or continue with email.",
        );
      window.location.assign(data.url);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Google sign-in is unavailable. Try again or continue with email.",
      );
      setBusy(null);
    }
  }
  async function submit(verify: boolean) {
    setBusy("email");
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
      setBusy(null);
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
      <h2>{sent ? "Check your inbox" : "Your work, everywhere."}</h2>
      <p>
        {sent
          ? "Open the sign-in link on this browser, or enter the code from your email. Your existing work stays on this device until you choose to import it."
          : "Sign in to keep your products and experiments in sync."}
      </p>
      {!sent && (
        <>
          <button
            type="button"
            className="ws-google"
            disabled={!!busy}
            onClick={() => void googleSignIn()}
          >
            <Image
              src="/auth/google-g.png"
              width={20}
              height={20}
              alt=""
              unoptimized
            />
            <span>
              {busy === "google" ? "Opening Google…" : "Continue with Google"}
            </span>
          </button>
          {emailOpen && (
            <div className="ws-signin-divider">
              <span>or use your email</span>
            </div>
          )}
          {!emailOpen && (
            <button
              type="button"
              className="ws-secondary ws-email-choice"
              disabled={!!busy}
              onClick={() => {
                setEmailOpen(true);
                setError("");
              }}
            >
              Continue with email
            </button>
          )}
        </>
      )}
      {emailOpen && (
        <>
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
          <button
            className={sent ? "ws-primary" : "ws-secondary"}
            disabled={!!busy}
          >
            {busy
              ? "One moment…"
              : sent
                ? "Sign in"
                : "Email me a sign-in link"}
          </button>
          {!sent && (
            <button
              type="button"
              className="ws-quiet"
              disabled={!!busy || !email.trim()}
              onClick={() => setSent(true)}
            >
              I already have a code
            </button>
          )}
          {sent && (
            <button
              type="button"
              className="ws-quiet"
              disabled={!!busy}
              onClick={() => {
                setSent(false);
                setCode("");
              }}
            >
              Use another email / resend
            </button>
          )}
        </>
      )}
      {sent && (
        <button
          type="button"
          className="ws-signin-back"
          disabled={!!busy}
          onClick={() => {
            setSent(false);
            setEmailOpen(false);
            setCode("");
            setError("");
          }}
        >
          Other sign-in options
        </button>
      )}
      {error && (
        <p role="alert" className="ws-error">
          {error}
        </p>
      )}
      <small>
        No password needed. <a href="/trust">Your data stays private.</a>
      </small>
    </form>
  );
}

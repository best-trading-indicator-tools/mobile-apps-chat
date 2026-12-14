"use client";
import { useEffect, useState } from "react";
import Link from "@/components/Link";
import { workspaceFetch } from "@/lib/workspace/client";
import { useSearchParams } from "next/navigation";
import { AccountSignIn } from "./AccountSignIn";
import { useAccount } from "./AccountState";
import type { OAuthAuthorizationDetails } from "@supabase/supabase-js";
export function WorkspaceConsent() {
  const account = useAccount(),
    params = useSearchParams(),
    id = params.get("authorization_id") || "";
  const [details, setDetails] = useState<OAuthAuthorizationDetails | null>(
      null,
    ),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!account.user || !id) return;
    let active = true;
    void workspaceFetch(
      `/api/workspace/oauth?authorization_id=${encodeURIComponent(id)}`,
    )
      .then((r) => r.json())
      .then((d) => {
        if (!active) return;
        if (d.error) throw new Error(d.error);
        if (d.data.redirect_url) window.location.assign(d.data.redirect_url);
        else setDetails(d.data);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [account.user, id]);
  async function decide(action: "approve" | "deny") {
    setBusy(true);
    try {
      const r = await workspaceFetch("/api/workspace/oauth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorization_id: id, action }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      window.location.assign(d.data.redirect_url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Connection failed.");
      setBusy(false);
    }
  }
  return (
    <main className="ws-shell ws-narrow">
      <Link className="ws-brand" href="/">
        GimmeTheSauce<span>●</span>
      </Link>
      {!account.ready ? (
        <p>Loading your account…</p>
      ) : !account.user ? (
        <AccountSignIn
          next={`/oauth/consent?authorization_id=${encodeURIComponent(id)}`}
        />
      ) : (
        <section className="ws-panel">
          <p className="ws-eyebrow">Connect your assistant</p>
          <h1>
            {details
              ? `Allow ${details.client.name || "this assistant"}?`
              : "Review this connection"}
          </h1>
          <p>Signed in as {account.user.email}</p>
          <ul className="ws-permissions">
            <li>See your saved product names and IDs.</li>
            <li>
              Save a planned test when you ask it to, including the selected
              recommendation and metrics.
            </li>
            <li>Receive a link to that test in Sauce.</li>
          </ul>
          <p>
            It cannot read your private product notes, saved pictures, chat
            history, API keys or advertiser reports. Public research remains
            available without signing in.
          </p>
          {details && (
            <>
              <details>
                <summary>Connection details</summary>
                <p className="break-all">Return to: {details.redirect_uri}</p>
                <p>
                  Identity permissions:{" "}
                  {details.scope || "Basic account identity"}
                </p>
              </details>
              <div className="ws-actions">
                <button
                  className="ws-primary"
                  disabled={busy}
                  onClick={() => void decide("approve")}
                >
                  Allow connection
                </button>
                <button
                  className="ws-secondary"
                  disabled={busy}
                  onClick={() => void decide("deny")}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
          {error && (
            <p role="alert" className="ws-error">
              {error}
            </p>
          )}
          <small>You can revoke this connection in My workspace.</small>
        </section>
      )}
    </main>
  );
}

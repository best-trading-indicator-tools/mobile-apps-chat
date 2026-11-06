"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { workspaceFetch } from "@/lib/workspace/client";
import { useRouter, useSearchParams } from "next/navigation";
import type { OAuthGrant } from "@supabase/supabase-js";
import { useAccount, refreshAccount } from "./AccountState";
import { AccountSignIn } from "./AccountSignIn";
import {
  getAppProfiles,
  getProductSync,
  useAppProfiles,
  openAppProfiles,
} from "./app-profile-store";
import { AppProfileLibrary } from "@/lib/app-profile-library";
import type { AppProfile } from "@/lib/app-profile";
import type { AppMemory } from "@/lib/app-memory";
import { openAppMemory } from "./AppMemoryDialog";
import { getChatHistory } from "./chat-history-store";
import { experimentReviewDraft } from "@/lib/workspace/experiments";
import { TestAssets } from "./TestAssets";
export function Workspace({
  mentors,
}: {
  mentors: { slug: string; name: string }[];
}) {
  const account = useAccount(),
    apps = useAppProfiles(),
    params = useSearchParams(),
    router = useRouter();
  const [productId, setProductId] = useState(params.get("product") || ""),
    [recordId, setRecordId] = useState(params.get("test") || ""),
    [error, setError] = useState(""),
    [guests, setGuests] = useState<AppProfile[]>([]),
    [grants, setGrants] = useState<OAuthGrant[]>([]),
    [copied, setCopied] = useState(false);
  const product =
      apps.profiles.find((p) => p.id === productId) || apps.profiles[0],
    records = product?.memories || [],
    selected = records.find((r) => r.id === recordId);
  // Hydrate guest records from external browser storage only after the account is known.
  useEffect(() => {
    if (!account.user) return;
    let active = true;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate external browser storage after account resolution
      setGuests(
        new AppProfileLibrary(window.localStorage).getSnapshot().profiles,
      );
    } catch {
      /* keep cloud usable */
    }
    void workspaceFetch("/api/workspace/oauth", {}, account.user.id)
      .then((r) => r.json())
      .then((d) => {
        if (active && Array.isArray(d.data)) setGrants(d.data);
      })
      .catch(() => {
        if (active)
          setError(
            "Could not load connected assistants. Refresh to try again.",
          );
      });
    return () => {
      active = false;
    };
  }, [account.user]);
  const pending = records.filter(
    (r) => r.kind === "experiment" && ["planned", "running"].includes(r.status),
  );
  function review(record: AppMemory) {
    if (!product) return;
    const slug = mentors.some((m) => m.slug === record.mentorSlug)
      ? record.mentorSlug!
      : "jesse-venticinque";
    const chat = getChatHistory(mentors.map((m) => m.slug)).create(
      slug,
      "normal",
      product.id,
      { draft: experimentReviewDraft(product.name, record) },
    );
    if (account.user)
      try {
        sessionStorage.setItem(
          `sauce.review.assets.${chat.id}`,
          JSON.stringify({ product: product.id, memory: record.id }),
        );
      } catch {
        /* pictures can be reattached */
      }
    router.push(`/chat/${slug}?chat=${chat.id}`);
  }
  function importGuest() {
    try {
      const library = getAppProfiles();
      for (const profile of guests) {
        if (!library.getSnapshot().profiles.some((p) => p.id === profile.id))
          library.save(profile);
      }
      setGuests([]);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Could not import. Your original products are still in this browser.",
      );
    }
  }
  async function logout() {
    try {
      const r = await fetch("/api/account/logout", { method: "POST" });
      if (r.ok) {
        await refreshAccount(true);
        setProductId("");
        setRecordId("");
        setGrants([]);
      } else setError("Could not sign out. Try again.");
    } catch {
      setError("Could not sign out. Try again.");
    }
  }
  const conflicts = [...(getProductSync()?.conflicts || [])];
  return (
    <main className="ws-shell">
      <header className="ws-header">
        <Link className="ws-brand" href="/">
          GimmeTheSauce<span>●</span>
        </Link>
        <nav>
          <a href="/start">Ask a mentor ↗</a>
          {account.user && (
            <button onClick={() => void logout()}>Sign out</button>
          )}
        </nav>
      </header>
      <div className="ws-intro">
        <p className="ws-eyebrow">Your product, in progress</p>
        <h1>
          Make the advice
          <br />
          <em>amount to something.</em>
        </h1>
        <p>
          Keep your next test, what changed, and what you learned. Pick up where
          you left off.
        </p>
      </div>
      {!account.ready ? (
        <p role="status">Loading your workspace…</p>
      ) : (
        <>
          {!account.user && params.get("signin") === "expired" && (
            <p role="alert" className="ws-error">
              That sign-in link expired or was opened in another browser. Enter
              the email code, or request a new link.
            </p>
          )}
          {!account.user && (
            <div className="ws-guest">
              <AccountSignIn />
              <div className="ws-guest-note">
                <span className="ws-step">01 → 02 → 03</span>
                <h2>Advice. Action. Evidence.</h2>
                <p>
                  Try a mentor first. Save a test when you have one worth
                  running. Return with the result.
                </p>
                <a href="/start" className="ws-secondary">
                  Keep trying Sauce ↗
                </a>
                <p className="ws-small">
                  Your existing products below are saved only in this browser.
                  Signing in does not automatically upload them.
                </p>
              </div>
            </div>
          )}
          {account.user && (
            <div className="ws-account-line">
              <span>{account.user.email}</span>
              <span role="status">{account.sync}</span>
              <button
                className="ws-quiet"
                onClick={() => void getProductSync()?.refresh()}
              >
                Refresh / retry sync
              </button>
            </div>
          )}
          {account.user &&
            guests.some((p) => !apps.profiles.some((a) => a.id === p.id)) && (
              <section className="ws-import">
                <div>
                  <strong>Bring your existing work with you.</strong>
                  <p>
                    {
                      guests.filter(
                        (p) => !apps.profiles.some((a) => a.id === p.id),
                      ).length
                    }{" "}
                    product(s) on this browser can be added to your account,
                    including saved tests and recommendations. Chats and API
                    keys stay on this device.
                  </p>
                </div>
                <button className="ws-secondary" onClick={importGuest}>
                  Import my products
                </button>
              </section>
            )}
          {error && (
            <p role="alert" className="ws-error">
              {error}
            </p>
          )}
          {conflicts.map((id) => (
            <section key={id} className="ws-import">
              <div>
                <strong>
                  {apps.profiles.find((p) => p.id === id)?.name || "Product"}{" "}
                  changed on another device.
                </strong>
                <p>
                  Your local edits are still saved here. Keep them as a separate
                  product, or load the cloud version.
                </p>
              </div>
              <div className="ws-actions">
                <button
                  className="ws-secondary"
                  onClick={() => void getProductSync()?.resolve(id, true)}
                >
                  Keep local copy
                </button>
                <button
                  className="ws-quiet"
                  onClick={() => void getProductSync()?.resolve(id, false)}
                >
                  Use cloud version
                </button>
              </div>
            </section>
          ))}
          <div className="ws-workbench">
            <aside className="ws-products">
              <div className="ws-row">
                <h2>My products</h2>
                <button
                  onClick={() =>
                    openAppProfiles({
                      quickSelect: true,
                      onSelect: (id) => {
                        if (id) setProductId(id);
                      },
                    })
                  }
                  aria-label="Add a product"
                >
                  +
                </button>
              </div>
              {apps.profiles.map((p) => (
                <button
                  className={`ws-product ${product?.id === p.id ? "is-active" : ""}`}
                  key={p.id}
                  onClick={() => {
                    setProductId(p.id);
                    setRecordId("");
                  }}
                >
                  <span>{p.name}</span>
                  <small>
                    {
                      (p.memories || []).filter(
                        (m) =>
                          m.kind === "experiment" && m.status === "running",
                      ).length
                    }{" "}
                    running · {(p.memories || []).length} records
                  </small>
                </button>
              ))}
              {!apps.profiles.length && (
                <p className="ws-small">
                  Add your app or SaaS to give your work a home.
                </p>
              )}
            </aside>
            <section className="ws-work">
              <div className="ws-work-heading">
                <div>
                  <p className="ws-eyebrow">
                    {product?.productType === "saas"
                      ? "SaaS / web"
                      : "Product workspace"}
                  </p>
                  <h2>
                    {product?.name || "Your next experiment starts here."}
                  </h2>
                </div>
                {product && (
                  <button
                    className="ws-quiet"
                    onClick={() => openAppProfiles({ id: product.id })}
                  >
                    Edit product
                  </button>
                )}
              </div>
              {product ? (
                <>
                  <div className="ws-summary">
                    <div>
                      <strong>{pending.length}</strong>
                      <span>planned or running</span>
                    </div>
                    <div>
                      <strong>
                        {
                          records.filter(
                            (r) =>
                              r.status === "completed" || r.kind === "result",
                          ).length
                        }
                      </strong>
                      <span>completed / reported</span>
                    </div>
                    <button
                      className="ws-primary"
                      onClick={() =>
                        openAppMemory(product.id, { kind: "experiment" })
                      }
                    >
                      + Track a test
                    </button>
                  </div>
                  {!records.length && (
                    <div className="ws-empty">
                      <h3>One clear next step is enough.</h3>
                      <p>
                        Save a test from a mentor answer, or write your own.
                        Define what you’ll change and what you’ll measure.
                      </p>
                      <a href="/start" className="ws-secondary">
                        Find my mentors ↗
                      </a>
                    </div>
                  )}
                  <div className="ws-records">
                    {[...records]
                      .sort((a, b) =>
                        b.confirmedAt.localeCompare(a.confirmedAt),
                      )
                      .map((record) => (
                        <article
                          className={`ws-record ${selected?.id === record.id ? "is-selected" : ""}`}
                          key={record.id}
                        >
                          <div className="ws-record-top">
                            <span
                              className={`ws-status status-${record.status}`}
                            >
                              {record.kind === "experiment"
                                ? record.status
                                : record.kind}
                            </span>
                            {record.reviewOn && (
                              <span className="ws-date">
                                Review {record.reviewOn}
                              </span>
                            )}
                          </div>
                          <h3>{record.title}</h3>
                          {record.detail && <p>{record.detail}</p>}
                          {record.metric && (
                            <p className="ws-small">
                              <strong>Metric:</strong> {record.metric}
                              {record.baseline && (
                                <>
                                  {" "}
                                  · <strong>Baseline:</strong> {record.baseline}
                                </>
                              )}
                            </p>
                          )}
                          {record.outcome && (
                            <div className="ws-outcome">
                              <span>Reported result</span>
                              <p>{record.outcome}</p>
                            </div>
                          )}
                          <div className="ws-actions">
                            <button
                              className="ws-secondary"
                              onClick={() =>
                                openAppMemory(product.id, undefined, record.id)
                              }
                            >
                              {record.status === "running"
                                ? "Add results"
                                : "Edit test"}
                            </button>
                            <button
                              className="ws-quiet"
                              onClick={() => review(record)}
                            >
                              Review with mentors ↗
                            </button>
                            <button
                              className="ws-quiet"
                              onClick={() =>
                                setRecordId(
                                  selected?.id === record.id ? "" : record.id,
                                )
                              }
                            >
                              {selected?.id === record.id
                                ? "Close details"
                                : "Pictures & original advice"}
                            </button>
                          </div>
                          {selected?.id === record.id && (
                            <div className="ws-record-details">
                              {record.sourceReply && (
                                <details>
                                  <summary>Original AI suggestion</summary>
                                  <p className="whitespace-pre-wrap">
                                    {record.sourceReply}
                                  </p>
                                </details>
                              )}
                              {record.evidence && (
                                <p className="ws-small">
                                  Evidence & limits: {record.evidence}
                                </p>
                              )}
                              {account.user ? (
                                <TestAssets
                                  key={account.user.id + record.id}
                                  product={product.id}
                                  memory={record.id}
                                />
                              ) : (
                                <p>
                                  Sign in and import this product to save
                                  before/after pictures.
                                </p>
                              )}
                            </div>
                          )}
                        </article>
                      ))}
                  </div>
                </>
              ) : (
                <button
                  className="ws-primary"
                  onClick={() =>
                    openAppProfiles({
                      quickSelect: true,
                      onSelect: (id) => {
                        if (id) setProductId(id);
                      },
                    })
                  }
                >
                  Add my product
                </button>
              )}
            </section>
          </div>
          <section className="ws-connector">
            <div>
              <p className="ws-eyebrow">Continue from Claude or ChatGPT</p>
              <h2>
                Good idea in another chat?
                <br />
                Give it a place to go.
              </h2>
              <p>
                Connect your Sauce workspace. Ask your assistant to save the
                selected experiment, then come here to run it and review the
                result.
              </p>
            </div>
            <div>
              <label className="ws-small" htmlFor="workspace-mcp">
                Workspace MCP address
              </label>
              <div className="ws-copy">
                <input
                  id="workspace-mcp"
                  readOnly
                  value="https://gimmethesauce.com/mcp/workspace"
                />
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        "https://gimmethesauce.com/mcp/workspace",
                      );
                      setCopied(true);
                    } catch {
                      setError("Select and copy the connection address.");
                    }
                  }}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="ws-small">
                Add this as a connector in your assistant, sign in, and approve
                access. Your existing public Sauce connector keeps working.
              </p>
              <a className="ws-quiet" href="/connect">
                Connection guide ↗
              </a>
            </div>
          </section>
          {account.user && grants.length > 0 && (
            <section className="ws-panel">
              <h2>Connected assistants</h2>
              {grants.map((grant) => (
                <div className="ws-account-line" key={grant.client.id}>
                  <span>{grant.client.name || "Assistant"}</span>
                  <button
                    className="ws-quiet"
                    onClick={async () => {
                      const r = await workspaceFetch("/api/workspace/oauth", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: "revoke",
                          clientId: grant.client.id,
                        }),
                      });
                      if (r.ok)
                        setGrants((g) =>
                          g.filter((x) => x.client.id !== grant.client.id),
                        );
                      else setError("Could not revoke this connection. Retry.");
                    }}
                  >
                    Revoke access
                  </button>
                </div>
              ))}
              <p className="ws-small">
                Revocation prevents renewal. An already-issued access token may
                remain valid until it expires.
              </p>
            </section>
          )}
        </>
      )}
      <footer className="ws-footer">
        Your records are private. Mentor advice is AI-generated; results are
        what you report, with their evidence and limitations.{" "}
        <a href="/trust">How Sauce handles your data</a>
      </footer>
    </main>
  );
}

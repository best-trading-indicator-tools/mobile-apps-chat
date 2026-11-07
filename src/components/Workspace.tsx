"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { workspaceFetch } from "@/lib/workspace/client";
import { useRouter, useSearchParams } from "next/navigation";
import type { OAuthGrant } from "@supabase/supabase-js";
import { syncEluUser } from "@/lib/elu-identity";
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
    [copied, setCopied] = useState(false),
    [filter, setFilter] = useState<"all" | "active" | "completed">("all");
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
        syncEluUser(null, true);
        await refreshAccount(true);
        setProductId("");
        setRecordId("");
        setGrants([]);
        setFilter("all");
      } else setError("Could not sign out. Try again.");
    } catch {
      setError("Could not sign out. Try again.");
    }
  }
  const conflicts = [...(getProductSync()?.conflicts || [])];
  const completed = records.filter(
    (r) => r.status === "completed" || r.kind === "result",
  );
  const visibleRecords =
    filter === "active"
      ? pending
      : filter === "completed"
        ? completed
        : records;
  function addProduct() {
    openAppProfiles({
      quickSelect: true,
      onSelect: (id) => {
        if (id) {
          setProductId(id);
          setRecordId("");
          setFilter("all");
        }
      },
    });
  }
  function selectProduct(id: string) {
    setProductId(id);
    setRecordId("");
    setFilter("all");
  }
  return (
    <main className="ws-shell ws-dashboard">
      <aside className="ws-sidebar" aria-label="Workspace navigation">
        <Link className="ws-brand" href="/">
          GimmeTheSauce<span aria-hidden="true">●</span>
        </Link>
        <nav className="ws-navigation" aria-label="Main navigation">
          <Link href="/workspace" aria-current="page">
            <WorkspaceIcon name="grid" /> Workspace
          </Link>
          <Link href="/start">
            <WorkspaceIcon name="spark" /> Ask a mentor{" "}
            <WorkspaceIcon name="arrow" />
          </Link>
        </nav>
        <div className="ws-products">
          <div className="ws-row">
            <h2>
              YOUR PRODUCTS <span>{apps.profiles.length}</span>
            </h2>
            <button onClick={addProduct} aria-label="Add a product">
              <WorkspaceIcon name="plus" />
            </button>
          </div>
          <div className="ws-product-list">
            {apps.profiles.map((p) => (
              <button
                className={`ws-product ${product?.id === p.id ? "is-active" : ""}`}
                key={p.id}
                aria-pressed={product?.id === p.id}
                onClick={() => selectProduct(p.id)}
              >
                <ProductMark product={p} />
                <span className="ws-product-name">
                  {p.name}
                  <small>
                    {(p.memories || []).length} saved
                    {(p.memories || []).length === 1 ? " record" : " records"}
                  </small>
                </span>
              </button>
            ))}
          </div>
          {!apps.profiles.length && (
            <p className="ws-sidebar-hint">A home for what you’re building.</p>
          )}
          <button className="ws-add-product" onClick={addProduct}>
            <WorkspaceIcon name="plus" /> Add product
          </button>
        </div>
        <div className="ws-sidebar-bottom">
          <span>
            <WorkspaceIcon name={account.user ? "cloud" : "device"} />
            {account.user ? "Account workspace" : "Saved on this device"}
          </span>
          <Link href="/trust">
            Privacy & your data <WorkspaceIcon name="arrow" />
          </Link>
        </div>
      </aside>
      <div className="ws-main">
        <header className="ws-topbar">
          <div className="ws-breadcrumb">
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <span>{product?.name || "Overview"}</span>
          </div>
          {account.user ? (
            <button className="ws-quiet" onClick={() => void logout()}>
              Sign out
            </button>
          ) : (
            <a className="ws-private" href="#workspace-account">
              <WorkspaceIcon name="lock" /> Sign in
            </a>
          )}
        </header>
        <div className="ws-content">
          <div className="ws-intro">
            <div>
              <h1>
                Your workspace<span>.</span>
              </h1>
              <p>Good advice. A clear next step. A place to follow through.</p>
            </div>
            <Link className="ws-intro-link" href="/start">
              Find your mentors <WorkspaceIcon name="arrow" />
            </Link>
          </div>
          {!account.ready ? (
            <p role="status" className="ws-loading">
              Loading your workspace…
            </p>
          ) : (
            <>
              {account.user &&
                guests.some(
                  (p) => !apps.profiles.some((a) => a.id === p.id),
                ) && (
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
                      {apps.profiles.find((p) => p.id === id)?.name ||
                        "Product"}{" "}
                      changed on another device.
                    </strong>
                    <p>
                      Your local edits are still saved here. Keep them as a
                      separate product, or load the cloud version.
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

              <div className="ws-columns">
                <section className="ws-work" aria-label="Product activity">
                  <div className="ws-work-heading">
                    <div className="ws-product-heading">
                      {product ? (
                        <ProductMark product={product} />
                      ) : (
                        <span className="ws-product-mark">
                          <WorkspaceIcon name="layers" />
                        </span>
                      )}
                      <div>
                        <p className="ws-eyebrow">
                          {product
                            ? product.productType === "saas"
                              ? "SaaS / web"
                              : product.productType === "both"
                                ? "Mobile + web"
                                : "Product workspace"
                            : "YOUR NEXT CHAPTER"}
                        </p>
                        <h2>{product?.name || "Something worth building."}</h2>
                      </div>
                    </div>
                    {product && (
                      <button
                        className="ws-edit"
                        onClick={() => openAppProfiles({ id: product.id })}
                        aria-label="Edit product"
                      >
                        <WorkspaceIcon name="edit" />
                      </button>
                    )}
                  </div>
                  {product && (
                    <>
                      <div className="ws-work-toolbar">
                        <h3>Activity</h3>
                        <button
                          className="ws-primary"
                          onClick={() =>
                            openAppMemory(product.id, { kind: "experiment" })
                          }
                        >
                          <WorkspaceIcon name="plus" /> New test
                        </button>
                      </div>
                      <div
                        className="ws-filters"
                        role="group"
                        aria-label="Filter activity"
                      >
                        {(
                          [
                            ["all", "All activity", records.length],
                            ["active", "In progress", pending.length],
                            ["completed", "Completed", completed.length],
                          ] as const
                        ).map(([value, label, count]) => (
                          <button
                            key={value}
                            aria-pressed={filter === value}
                            aria-controls="workspace-activity"
                            onClick={() => {
                              setFilter(value);
                              setRecordId("");
                            }}
                          >
                            {label}
                            <span>{count}</span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  {!visibleRecords.length && (
                    <div className="ws-empty">
                      <div className="ws-empty-symbol" aria-hidden="true">
                        <WorkspaceIcon
                          name={filter === "completed" ? "check" : "experiment"}
                        />
                        <span>
                          <WorkspaceIcon name="plus" />
                        </span>
                      </div>
                      <h3>
                        {!product
                          ? "Big ideas start small."
                          : !records.length
                            ? "One test. A little more clarity."
                            : filter === "active"
                              ? "Room for your next experiment."
                              : "The learning comes next."}
                      </h3>
                      <p>
                        {!product
                          ? "Add your app or SaaS. Keep the advice, experiments, and lessons that move it forward."
                          : !records.length
                            ? "Choose one thing to improve. Save a test from a mentor’s advice, or start with your own idea."
                            : filter === "active"
                              ? "Plan your next test and track it here, from the first change to the final result."
                              : "Complete a test and capture what happened. Your results will live here."}
                      </p>
                      {!product ? (
                        <button className="ws-primary" onClick={addProduct}>
                          <WorkspaceIcon name="plus" /> Add your product
                        </button>
                      ) : (
                        <Link href="/start" className="ws-secondary">
                          Find a starting point <WorkspaceIcon name="arrow" />
                        </Link>
                      )}
                      {(!product || !records.length) && (
                        <div
                          className="ws-loop"
                          aria-label="Your experiment workflow"
                        >
                          <span>
                            <b>01</b>Choose a change
                          </span>
                          <WorkspaceIcon name="forward" />
                          <span>
                            <b>02</b>Run your test
                          </span>
                          <WorkspaceIcon name="forward" />
                          <span>
                            <b>03</b>Keep the learning
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="ws-records" id="workspace-activity">
                    {[...visibleRecords]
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
                              aria-expanded={selected?.id === record.id}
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

                  <div className="ws-work-footnote">
                    <WorkspaceIcon name={account.user ? "cloud" : "device"} />
                    {account.user
                      ? "Your saved product records sync to your account."
                      : "Saved in this browser. Sign in when you’re ready to sync."}
                  </div>
                </section>
                <aside
                  className="ws-companion"
                  aria-label="Account and mentor help"
                >
                  {!account.user ? (
                    <section
                      className="ws-account-card"
                      id="workspace-account"
                      tabIndex={-1}
                    >
                      <div className="ws-account-symbol" aria-hidden="true">
                        <WorkspaceIcon name="cloud" />
                      </div>
                      <AccountSignIn />
                      {apps.profiles.length > 0 && (
                        <p className="ws-import-note">
                          You choose which local products to import after
                          signing in.
                        </p>
                      )}
                    </section>
                  ) : (
                    <section className="ws-account-card ws-signed-in">
                      <div className="ws-account-symbol">
                        <WorkspaceIcon name="cloud" />
                      </div>
                      <h2>Right where you left off.</h2>
                      <p className="ws-account-email">{account.user.email}</p>
                      <p className="ws-sync-status" role="status">
                        <WorkspaceIcon name="cloud" />
                        {account.sync}
                      </p>
                      <button
                        className="ws-quiet"
                        onClick={() => void getProductSync()?.refresh()}
                      >
                        Refresh sync <WorkspaceIcon name="refresh" />
                      </button>
                    </section>
                  )}
                  <section className="ws-mentor-note">
                    <div className="ws-mentor-portraits" aria-hidden="true">
                      <Image
                        src="/avatars/pieter-levels.jpg"
                        width={36}
                        height={36}
                        alt=""
                      />
                      <Image
                        src="/avatars/nikita-bier.jpg"
                        width={36}
                        height={36}
                        alt=""
                      />
                      <Image
                        src="/avatars/guillermo-rauch.jpg"
                        width={36}
                        height={36}
                        alt=""
                      />
                      <span>AI mentor perspectives</span>
                    </div>
                    <h2>A fresh pair of eyes.</h2>
                    <p>Bring your product question. Find a useful next move.</p>
                    <Link href="/start">
                      Ask a mentor <WorkspaceIcon name="arrow" />
                    </Link>
                  </section>
                </aside>
              </div>
              <details className="ws-connector">
                <summary>
                  <span className="ws-connector-symbol">
                    <WorkspaceIcon name="connect" />
                  </span>
                  <span>
                    <strong>Connect an assistant</strong>
                    <small>Bring a test over from Claude or ChatGPT.</small>
                  </span>
                  <WorkspaceIcon name="chevron" />
                </summary>
                <div className="ws-connector-body">
                  <p>
                    Connect your Sauce workspace, then ask your assistant to
                    save a selected experiment. Run it and review the result
                    here.
                  </p>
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
                    Add this connector in your assistant, sign in, and approve
                    access. Your public Sauce connector keeps working.
                  </p>
                  <Link className="ws-quiet" href="/connect">
                    Connection guide <WorkspaceIcon name="arrow" />
                  </Link>
                </div>
              </details>
              {account.user && grants.length > 0 && (
                <section className="ws-panel">
                  <h2>Connected assistants</h2>
                  {grants.map((grant) => (
                    <div className="ws-account-line" key={grant.client.id}>
                      <span>{grant.client.name || "Assistant"}</span>
                      <button
                        className="ws-quiet"
                        onClick={async () => {
                          const r = await workspaceFetch(
                            "/api/workspace/oauth",
                            {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                action: "revoke",
                                clientId: grant.client.id,
                              }),
                            },
                          );
                          if (r.ok)
                            setGrants((g) =>
                              g.filter((x) => x.client.id !== grant.client.id),
                            );
                          else
                            setError(
                              "Could not revoke this connection. Retry.",
                            );
                        }}
                      >
                        Revoke access
                      </button>
                    </div>
                  ))}
                  <p className="ws-small">
                    Revocation prevents renewal. An already-issued access token
                    may remain valid until it expires.
                  </p>
                </section>
              )}
            </>
          )}
          <footer className="ws-footer">
            <span>Built for the work between the ideas.</span>
            <span>
              AI advice. Your decisions.{" "}
              <Link href="/trust">Privacy & data</Link>
            </span>
          </footer>
        </div>
      </div>
    </main>
  );
}

function ProductMark({ product }: { product: AppProfile }) {
  const icon = product.listings.find((listing) => listing.icon)?.icon;
  const [failed, setFailed] = useState(false);
  return (
    <span className="ws-product-mark" aria-hidden="true">
      {icon && !failed ? (
        <Image
          src={icon}
          alt=""
          width={40}
          height={40}
          unoptimized
          onError={() => setFailed(true)}
        />
      ) : (
        product.name.slice(0, 2).toUpperCase()
      )}
    </span>
  );
}

type WorkspaceIconName =
  | "grid"
  | "spark"
  | "arrow"
  | "forward"
  | "plus"
  | "layers"
  | "cloud"
  | "device"
  | "lock"
  | "edit"
  | "experiment"
  | "check"
  | "refresh"
  | "connect"
  | "chevron";
function WorkspaceIcon({ name }: { name: WorkspaceIconName }) {
  const paths: Record<WorkspaceIconName, React.ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    spark: (
      <>
        <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />
        <path d="M20 2v4m-2-2h4" />
      </>
    ),
    arrow: <path d="M6 18 18 6M6 6h12v12" />,
    forward: <path d="M5 12h14m-5-5 5 5-5 5" />,
    plus: <path d="M12 5v14M5 12h14" />,
    layers: (
      <>
        <path d="m12 3 10 6-10 6L2 9l10-6Zm-9 11 9 5 9-5M3 18l9 5 9-5" />
      </>
    ),
    cloud: (
      <>
        <path d="M6 18a4 4 0 0 1-.9-7.9A7 7 0 0 1 18.8 8a5 5 0 0 1 .2 10H6Z" />
        <path d="m9 13 2 2 4-4" />
      </>
    ),
    device: (
      <>
        <rect x="3" y="4" width="18" height="13" rx="2" />
        <path d="M8 21h8m-4-4v4" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
      </>
    ),
    edit: (
      <>
        <path d="m16 3 5 5-12 12-6 1 1-6L16 3ZM13 6l5 5" />
      </>
    ),
    experiment: (
      <>
        <path d="M9 3h6m-5 0v6L4 19a1.3 1.3 0 0 0 1.1 2h13.8a1.3 1.3 0 0 0 1.1-2L14 9V3M7 15h10" />
        <path d="M10 17h.01M14 19h.01" />
      </>
    ),
    check: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 7v5h-5M4 17v-5h5" />
        <path d="M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1" />
      </>
    ),
    connect: (
      <>
        <path
          d="m10 13 4-4m-7 7-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m-1 4 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0"
          transform="translate(3 -2)"
        />
      </>
    ),
    chevron: <path d="m8 10 4 4 4-4" />,
  };
  return (
    <svg
      className="ws-icon"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

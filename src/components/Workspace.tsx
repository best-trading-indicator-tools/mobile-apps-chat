"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/Link";
import Image from "next/image";
import { workspaceFetch } from "@/lib/workspace/client";
import { useRouter, useSearchParams } from "next/navigation";
import type { OAuthGrant } from "@supabase/supabase-js";
import { useAccount, refreshAccount } from "./AccountState";
import { AccountEmail } from "./AccountEmail";
import { EMAIL_CHANGE_PARAM } from "@/lib/workspace/email-change";
import { AccountSignIn } from "./AccountSignIn";
import {
  getAppProfiles,
  getProductSync,
  useAppProfiles,
  openAppProfiles,
} from "./app-profile-store";
import { AppProfileLibrary } from "@/lib/app-profile-library";
import type { AppProfile } from "@/lib/app-profile";
import { DEFAULT_REVIEW_MENTOR, type AppMemory } from "@/lib/app-memory";
import { SupportLink } from "./SupportLink";
import { openAppMemory } from "./AppMemoryDialog";
import { getChatHistory, useChatHistory } from "./chat-history-store";
import { experimentReviewDraft, originalReplyHref } from "@/lib/workspace/experiments";
import { WorkspaceConnections } from "./WorkspaceConnections";
import { ExperimentEditor } from "./ExperimentEditor";
import { SauceLogo } from "./SauceLogo";
import { CheckInSettings } from "./CheckInSettings";
import { WorkspaceResume,WorkspaceDrafts,ReviewCalendarControls,dueReview } from "./WorkspaceContinuity";
import type { WorkDocument } from "@/lib/workspace/documents";
import { SyncedChats } from "./CloudChats";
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
  // Returning from an email-change link: keep Account & sync open after AccountEmail clears the URL.
  const [emailChangeReturn] = useState(() => params.has(EMAIL_CHANGE_PARAM));
  const slugs = useMemo(() => mentors.map(m => m.slug), [mentors]);
  const chatHistory = useChatHistory(slugs);
  const [productId, setProductId] = useState(params.get("product") || ""),
    [recordId, setRecordId] = useState(params.get("test") || ""),
    [error, setError] = useState(""),
    [guests, setGuests] = useState<AppProfile[]>([]),
    [grants, setGrants] = useState<OAuthGrant[]>([]),
    [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const product =
      apps.profiles.find((p) => p.id === productId) || apps.profiles[0],
    records = product?.memories || [],
    selected = records.find((r) => r.id === recordId);
  const [creating, setCreating] = useState(false), [notice, setNotice] = useState("");
  const [editing,setEditing] = useState<WorkDocument|null>(null);
  const openedCheckIn=useRef('');
  useEffect(()=>{
    const key=product?.id+'/' + selected?.id;
    if(params.get('review')==='1' && product?.id===params.get('product') && selected?.kind==='experiment' && selected.id===params.get('test') && openedCheckIn.current!==key){
      openedCheckIn.current=key;openAppMemory(product!.id,undefined,selected.id,true);
    }
  },[params,product,selected]);
  const accountPanel = useRef<HTMLDetailsElement>(null);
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
  const nextTest = [...pending].sort((a,b) => (a.reviewOn || "9999").localeCompare(b.reviewOn || "9999") || b.confirmedAt.localeCompare(a.confirmedAt))[0];
  const drafting = Boolean(product && (!records.length || creating));
  function savedTest(record: AppMemory) {
    setCreating(false); setRecordId(record.id); setFilter("all"); setNotice("Saved “" + record.title + "”.");
  }
  function review(record: AppMemory, from?: { checkIn: true; call: boolean }) {
    if (!product) return;
    const slug = mentors.some((m) => m.slug === record.mentorSlug)
      ? record.mentorSlug!
      : DEFAULT_REVIEW_MENTOR;
    const chat = getChatHistory(mentors.map((m) => m.slug)).create(
      slug,
      "normal",
      product.id,
      {
        draft: experimentReviewDraft(product.name, record),
        ...(from ? { checkIn: { productId: product.id, testId: record.id } } : {}),
      },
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
    router.push(`/chat/${slug}?chat=${chat.id}${from?.call ? "&call=1" : ""}`);
  }
  // Check-in emails and notifications link here with discuss=chat or discuss=call.
  const openedDiscussion = useRef("");
  useEffect(() => {
    const discuss = params.get("discuss");
    const key = product?.id + "/" + selected?.id + "/" + discuss;
    if ((discuss === "chat" || discuss === "call") && product?.id === params.get("product") && selected?.kind === "experiment"
      && selected.id === params.get("test") && openedDiscussion.current !== key) {
      openedDiscussion.current = key;
      review(selected, { checkIn: true, call: discuss === "call" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- open once per linked test; review reads current state
  }, [params, product, selected]);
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
        setFilter("all"); setCreating(false); setNotice("");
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
    setCreating(false); setNotice("");
    setProductId(id);
    setRecordId("");
    setFilter("all");
  }
  return (
    <main className="ws-shell ws-dashboard">
      <aside className="ws-sidebar" aria-label="Workspace navigation">
        <Link className="ws-brand" href="/" aria-label="Sauce home">
          <SauceLogo compact />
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
          <div className="flex shrink-0 items-center gap-2">
            {account.user ? (
              <button className="ws-quiet" onClick={() => void logout()}>
                Sign out
              </button>
            ) : (
              <a className="ws-private" href="#workspace-account" onClick={()=>{if(accountPanel.current) accountPanel.current.open=true;}}>
                <WorkspaceIcon name="lock" /> Sign in
              </a>
            )}
            <SupportLink surface="workspace" />
          </div>
        </header>
        <div className="ws-content">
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

              <section className="ws-studio" aria-label="Product workspace">
                <header className="ws-product-mast">
                  {product && <ProductMark product={product} />}
                  <h1>{product?.name || "Your workspace"}</h1>
                  {product && <button type="button" onClick={() => openAppProfiles({ id: product.id })}>Product details <WorkspaceIcon name="arrow" /></button>}
                </header>
                {notice && <p className="ws-saved-notice" role="status">{notice}</p>}
                {apps.error && <p className="ws-error" role="alert">{apps.error}</p>}
                {!product && <div className="ws-first-product"><h2>Add your product.</h2><p>Keep your mentor advice, experiments and results together.</p><button className="ws-primary" onClick={addProduct}>Add a product</button></div>}
                {(!product || !records.length) && <WorkspaceResume key={account.user?.id || "guest"} account={account.user?.id || null} product={product} onDraft={setEditing}/>}
                {drafting && product && <div className="ws-drafting">
                  <div className="ws-draft-intro">
                    <p className="ws-eyebrow">Experiments</p>
                    <h2>{records.length ? "Draft a new" : "Draft your first"} <em>test.</em></h2>
                    <p>Save the test here. Add the result when you have it.</p>
                  </div>
                  <div className="ws-draft-fields">
                    <ExperimentEditor key={product.id} productId={product.id} workspace onSaved={savedTest}/>
                    {records.length>0 && <button className="ws-quiet" onClick={()=>setCreating(false)}>Cancel draft</button>}
                  </div>
                </div>}
                {product && !!records.length && <>
                  {!drafting && <div className="ws-review-heading"><div><p className="ws-eyebrow">Experiments</p><h2>{nextTest ? "Ready to review" : "Product activity"}</h2></div>
                    <button className="ws-secondary" onClick={()=>setCreating(true)}><WorkspaceIcon name="plus"/> New test</button></div>}
                  {nextTest && !drafting && !dueReview(records) && <article className="ws-next-test">
                    <p className="ws-eyebrow">{nextTest.status === 'running' ? 'In progress' : 'Planned'}{nextTest.reviewOn && ' · Review '+nextTest.reviewOn}</p>
                    <h3>{nextTest.title}</h3>
                    <div className="ws-test-facts"><div><small>What changed</small><p>{nextTest.detail || nextTest.title}</p></div>
                      <div><small>Metric to check</small><p>{nextTest.metric || 'No metric recorded'}</p></div></div>
                    <footer><span>{nextTest.mentorSlug ? 'From your conversation with '+(mentors.find(m=>m.slug===nextTest.mentorSlug)?.name || nextTest.mentorSlug) : 'Product experiment'}</span>
                      <button className="ws-primary" onClick={()=>openAppMemory(product.id,undefined,nextTest.id,true)}>Add result</button></footer>
                  </article>}
                  <WorkspaceResume key={account.user?.id || "guest"} product={product} account={account.user?.id || null} onDraft={setEditing}/>
                  <h3 className="ws-activity-title">Activity</h3>
                  <div className="ws-filters" role="group" aria-label="Filter activity">{([["all","All activity",records.length],["active","In progress",pending.length],["completed","Completed",completed.length]] as const).map(([value,label,count])=><button key={value} aria-pressed={filter===value} aria-controls="workspace-activity" onClick={()=>{setFilter(value);setRecordId("");}}>{label}<span>{count}</span></button>)}</div>
                  {!visibleRecords.length && <p className="ws-filter-empty">{filter==="active" ? "No tests in progress." : "No completed records."} <button className="ws-quiet" onClick={()=>setFilter("all")}>Show all activity</button></p>}
                  <div className="ws-records" id="workspace-activity">
                    {[...visibleRecords]
                      .sort((a, b) =>
                        b.confirmedAt.localeCompare(a.confirmedAt),
                      )
                      .map((record) => {
                        const sourceHref = originalReplyHref(record, chatHistory.conversations);
                        return <article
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
                            {sourceHref && <Link className="ws-quiet" href={sourceHref}>Open original reply</Link>}
                            <button
                              className="ws-secondary"
                              onClick={() =>
                                openAppMemory(product.id, undefined, record.id, record.status === "running")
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
                              {record.replyOrigin && chatHistory.ready && !sourceHref && <p className="ws-small">The original reply is unavailable in this workspace.</p>}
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
                        </article>;
                      })}
                  </div>

                </>}
              </section>
              {product && <WorkspaceDrafts product={product} editing={product.documents?.some(d=>d.id===editing?.id)?editing:null} setEditing={setEditing}/>}
              <CheckInSettings key={"checkins-"+(account.user?.id || "guest")} account={account.user?.id || null} email={account.user?.email} product={product}/>
              <ReviewCalendarControls key={"cal-"+(account.user?.id || "guest")} account={account.user?.id || null} product={product}/>
              {account.user && <SyncedChats key={"chats-"+account.user.id} account={account.user.id} />}
              <details className="ws-sync-panel" id="workspace-account" ref={accountPanel} open={params.has("signin") || emailChangeReturn || (!account.user && (params.has("review") || params.has("discuss"))) || undefined}>
                <summary><WorkspaceIcon name={account.user ? "cloud" : "device"} />{account.user ? "Account & sync" : "Saved on this device · Sign in to sync"}</summary>
                {account.user ? <div><AccountEmail key={account.user.id} account={account.user.id} email={account.user.email} pendingEmail={account.user.pendingEmail}/><p role="status">{account.sync}</p><button className="ws-quiet" onClick={()=>void getProductSync()?.refresh()}>Refresh sync</button></div> : <div><AccountSignIn next={params.size ? "/workspace?"+params.toString() : "/workspace"}/>{apps.profiles.length>0 && <p className="ws-import-note">You choose which local products to import after signing in.</p>}</div>}
              </details>
              <WorkspaceConnections />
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

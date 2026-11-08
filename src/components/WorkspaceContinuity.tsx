"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useChatHistory, getChatHistory } from "./chat-history-store";
import { openAppMemory } from "./AppMemoryDialog";
import { WorkDocumentEditor } from "./WorkDocumentEditor";
import {
  cloudChats,
  receipt,
  syncChat,
  openCloud,
  type CloudRow,
} from "@/lib/workspace/chat-cloud";
import { workspaceFetch } from "@/lib/workspace/client";
import { localDate, reviewCalendar } from "@/lib/workspace/review-calendar";
import type { AppProfile } from "@/lib/app-profile";
import type { WorkDocument } from "@/lib/workspace/documents";
import type { AppMemory } from "@/lib/app-memory";
import roster from "../../content/roster.json";
const slugs = roster.map((person) => person.slug);
export function dueReview(records: AppMemory[], today = localDate()) {
  return records
    .filter(
      (r) =>
        r.kind === "experiment" &&
        r.remind &&
        r.reviewOn &&
        r.reviewOn <= today &&
        ["planned", "running"].includes(r.status),
    )
    .sort((a, b) => a.reviewOn!.localeCompare(b.reviewOn!))[0];
}
export function WorkspaceResume({
  product,
  account,
  onDraft,
}: {
  product?: AppProfile;
  account: string | null;
  onDraft: (d: WorkDocument) => void;
}) {
  const history = useChatHistory(slugs),
    router = useRouter();
  const [remote, setRemote] = useState<CloudRow[]>([]),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (account)
      void cloudChats(account)
        .then((rows) => {
          if (active) setRemote(rows);
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [account]);
  const due = dueReview(product?.memories || []);
  const chat = history.conversations
    .filter(
      (c) =>
        !c.deletedAt &&
        (c.messages.length || c.draft.trim()) &&
        (c.appProfileId || null) === (product?.id || null),
    )
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const doc = [...(product?.documents || [])].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )[0];
  const cloud =
    account &&
    remote.find(
      (r) => !r.deleted && (r.product || null) === (product?.id || null),
    );
  const latest = Math.max(
    chat?.updatedAt || 0,
    doc ? Date.parse(doc.updatedAt) : 0,
    cloud ? Date.parse(cloud.updated_at) : 0,
  );
  let title = "",
    action = "",
    detail = "",
    go: () => void;
  if (due && product) {
    title = due.title;
    detail =
      due.reviewOn === localDate()
        ? "Review due today"
        : "Review due · " + due.reviewOn;
    action = "Add results";
    go = () => openAppMemory(product.id, undefined, due.id, true);
  } else if (doc && latest === Date.parse(doc.updatedAt)) {
    title = doc.title;
    detail = doc.kind;
    action = "Continue draft";
    go = () => onDraft(doc);
  } else if (cloud && account && latest === Date.parse(cloud.updated_at)) {
    title = cloud.title;
    detail = "Synced conversation";
    action = "Continue chat";
    go = () =>
      void openCloud(account, cloud, getChatHistory(slugs))
        .then((c) =>
          router.push("/chat/" + c.slug + "?chat=" + encodeURIComponent(c.id)),
        )
        .catch((e) => setError(e.message));
  } else if (chat) {
    title = chat.title;
    detail =
      "Conversation with " +
      (roster.find((p) => p.slug === chat.slug)?.name || chat.slug);
    action = "Continue chat";
    const location =
      "/chat/" + chat.slug + "?chat=" + encodeURIComponent(chat.id);
    go = () => {
      if (!account || !receipt(account, chat.slug, chat.id)) {
        router.push(location);
        return;
      }
      void syncChat(account, chat)
        .then(() => openCloud(account, chat, getChatHistory(slugs)))
        .then(() => router.push(location))
        .catch((e) =>
          setError(
            e.message + " Use Synced conversations below to open both copies.",
          ),
        );
    };
  } else return null;
  return (
    <section className="ws-resume" aria-label="Continue your work">
      <div>
        <p>{detail}</p>
        <strong>{title}</strong>
      </div>
      <button className="ws-primary" onClick={go}>
        {action} ↗
      </button>
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
export function WorkspaceDrafts({
  product,
  editing,
  setEditing,
}: {
  product: AppProfile;
  editing: WorkDocument | null;
  setEditing: (d: WorkDocument | null) => void;
}) {
  const router = useRouter();
  const docs = [...(product.documents || [])].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  );
  return (
    <>
      <details
        className="ws-sync-panel ws-utility"
        open={editing ? true : undefined}
      >
        <summary>Working drafts · {docs.length}</summary>
        {docs.map((doc) => (
          <button
            key={doc.id}
            className="ws-cloud-row"
            onClick={() => setEditing(doc)}
          >
            <span>{doc.title}</span>
            <small>{doc.kind} ↗</small>
          </button>
        ))}
        {!docs.length && (
          <p>Choose “Save as draft” beneath a mentor reply to edit it here.</p>
        )}
      </details>
      {editing && (
        <WorkDocumentEditor
          key={editing.id}
          source={editing.body}
          existing={editing}
          mentor={editing.mentor}
          productId={product.id}
          onPrepare={(prompt) => {
            const slug = slugs.includes(editing.mentor)
              ? editing.mentor
              : "marc-louvion";
            const chat = getChatHistory(slugs).create(
              slug,
              "normal",
              product.id,
              { draft: prompt },
            );
            router.push(
              "/chat/" + slug + "?chat=" + encodeURIComponent(chat.id),
            );
            return true;
          }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
export function ReviewCalendarControls({
  account,
  product,
}: {
  account: string | null;
  product?: AppProfile;
}) {
  const [url, setUrl] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const items = (product?.memories || []).filter(
    (r) => r.remind && r.reviewOn && ["planned", "running"].includes(r.status),
  );
  async function connect(revoke = false) {
    if (!account) return;
    setBusy(true);
    setNotice("");
    try {
      const res = await workspaceFetch(
        "/api/workspace/review-calendar" + (revoke ? "?revoke=1" : ""),
        { method: "POST" },
        account,
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setUrl(data.url || "");
      if (revoke) setNotice("Private calendar link disconnected.");
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function download() {
    if (!product) return;
    const content = reviewCalendar(
      items.map((record) => ({ record, product: product.id })),
      location.origin,
    );
    const url = URL.createObjectURL(
      new Blob([content], { type: "text/calendar;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "sauce-reviews.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <details className="ws-sync-panel ws-utility">
      <summary>Experiment reminders</summary>
      <p>
        Choose a review date and enable a reminder on a test. Check-ins appear
        in Workspace when due.
      </p>
      {account && (
        <>
          <p>
            Subscribe in your calendar for 9 AM local reminders. Date changes
            follow your calendar’s refresh schedule. Anyone with the private
            link can see the selected test titles and dates.
          </p>
          {!url ? (
            <button
              className="ws-secondary"
              disabled={busy}
              onClick={() => connect()}
            >
              Get private calendar link
            </button>
          ) : (
            <>
              <a
                className="ws-secondary"
                href={url.replace(/^https?:/, "webcal:")}
              >
                Subscribe in calendar ↗
              </a>
              <label className="ws-calendar-url">
                Private subscription URL
                <input
                  value={url}
                  readOnly
                  onFocus={(e) => e.target.select()}
                />
              </label>
            </>
          )}
          <button
            className="ws-quiet"
            disabled={busy}
            onClick={() => connect(true)}
          >
            Revoke calendar link
          </button>
        </>
      )}
      {!!items.length && (
        <>
          <button className="ws-quiet" onClick={download}>
            Download calendar events
          </button>
          <p>
            Import downloaded events into your calendar. Download again after
            rescheduling.
          </p>
        </>
      )}
      {notice && <p role="status">{notice}</p>}
    </details>
  );
}

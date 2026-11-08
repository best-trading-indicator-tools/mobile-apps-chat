"use client";
import { useEffect, useRef, useState } from "react";
import { documentKinds, type WorkDocument } from "@/lib/workspace/documents";
import {
  getAppProfiles,
  openAppProfiles,
  useAppProfiles,
} from "./app-profile-store";
import { useAccount } from "./AccountState";
import { trapDialogFocus } from "./dialog-focus";
import styles from "./WorkDocumentEditor.module.css";

type Props = {
  source: string;
  mentor?: string;
  productId?: string;
  existing?: WorkDocument;
  onPrepare?: (prompt: string) => boolean;
  onClose: () => void;
};
export function WorkDocumentEditor({
  source,
  mentor = "",
  productId,
  existing,
  onClose,
  onPrepare,
}: Props) {
  const account = useAccount(),
    scope = useRef(account.user?.id);
  const library = useRef(getAppProfiles());
  const apps = useAppProfiles(),
    dialog = useRef<HTMLDialogElement>(null);
  const [product, setProduct] = useState(
    apps.profiles.find((p) => p.id === productId)?.id ||
      apps.defaultId ||
      (apps.profiles.length === 1 ? apps.profiles[0].id : ""),
  );
  const [kind, setKind] = useState<WorkDocument["kind"]>(
    existing?.kind || "Working note",
  );
  const [title, setTitle] = useState(
    existing?.title ||
      source
        .split(/[\n.!?]/)[0]
        .replace(/^#+\s*/, "")
        .slice(0, 100),
  );
  const [body, setBody] = useState(existing?.body ?? source),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);
  const [remove, setRemove] = useState(false),
    [busy, setBusy] = useState(false);
  const [id] = useState(() => existing?.id || crypto.randomUUID());
  const [version, setVersion] = useState(existing?.updatedAt);
  const previous = useRef({ title, body, kind });
  const [discard, setDiscard] = useState(false);
  function close() {
    if (
      !saved &&
      (title !== previous.current.title ||
        body !== previous.current.body ||
        kind !== previous.current.kind)
    )
      setDiscard(true);
    else onClose();
  }
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  async function persist(deleting = false) {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      const work = () => {
        if (
          library.current !== getAppProfiles() ||
          scope.current !== account.user?.id
        )
          throw new Error(
            "Your account changed. Reopen the draft in the correct workspace.",
          );
        const stamp = new Date().toISOString();
        library.current.updateDocuments(product, (docs) => {
          const current = docs.find((d) => d.id === id);
          if (current?.updatedAt !== version)
            throw new Error(
              "This draft changed elsewhere. Your text is still here. Reopen the latest copy before saving.",
            );
          return [
            ...docs.filter((d) => d.id !== id),
            ...(deleting
              ? []
              : [
                  {
                    id: id,
                    title,
                    kind,
                    body,
                    mentor,
                    updatedAt: stamp,
                  },
                ]),
          ];
        });
        setVersion(stamp);
      };
      if (navigator.locks)
        await navigator.locks.request("sauce-document-" + product, work);
      else work();
      if (deleting) onClose();
      else {
        previous.current = { title, body, kind };
        setSaved(true);
      }
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-label="Working draft"
      onKeyDown={trapDialogFocus}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <h2>{existing ? "Edit draft" : "Save a working draft"}</h2>
        <button aria-label="Close working draft" onClick={close}>
          ×
        </button>
      </header>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void persist();
        }}
        onChange={() => setSaved(false)}
      >
        <div className={styles.fields}>
          <label>
            Product
            <select
              aria-label="Product"
              value={product}
              disabled={!!version}
              required
              onChange={(e) => setProduct(e.target.value)}
            >
              <option value="">Choose a product</option>
              {apps.profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Format
            <select
              aria-label="Format"
              value={kind}
              onChange={(e) => setKind(e.target.value as WorkDocument["kind"])}
            >
              {documentKinds.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        </div>
        {!product && (
          <button
            type="button"
            onClick={() =>
              openAppProfiles({
                quickSelect: true,
                onSelect: (id) => {
                  if (id) setProduct(id);
                },
              })
            }
          >
            Add a product ↗
          </button>
        )}
        <label>
          Title
          <input
            required
            maxLength={140}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          Draft
          <textarea
            aria-label="Draft"
            required
            rows={12}
            maxLength={32000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <footer>
          <button
            className={styles.primary}
            disabled={!product || busy || !title.trim() || !body.trim()}
          >
            Save draft
          </button>
          {saved && (
            <span role="status">
              Saved to {apps.profiles.find((p) => p.id === product)?.name}.
            </span>
          )}
          {existing && (
            <button type="button" onClick={() => setRemove(true)}>
              Delete
            </button>
          )}
        </footer>
        {remove && (
          <p>
            Delete this draft?{" "}
            <button type="button" onClick={() => persist(true)}>
              Delete draft
            </button>{" "}
            <button type="button" onClick={() => setRemove(false)}>
              Keep it
            </button>
          </p>
        )}
        {discard && (
          <p>
            Close without saving your edits?{" "}
            <button type="button" onClick={onClose}>
              Discard edits
            </button>{" "}
            <button type="button" onClick={() => setDiscard(false)}>
              Keep editing
            </button>
          </p>
        )}
        {onPrepare && (
          <button
            type="button"
            disabled={busy || !product || !title.trim() || !body.trim()}
            onClick={async () => {
              const prompt =
                "Help me revise my " +
                kind.toLowerCase() +
                " titled “" +
                title +
                "”. Return an editable " +
                kind.toLowerCase() +
                " based on the text below. Preserve my facts and label unknowns.\n\n" +
                body;
              if (prompt.length > 12000) {
                setError(
                  "Shorten the draft before preparing a mentor message.",
                );
                return;
              }
              if (!(await persist())) return;
              if (onPrepare(prompt)) onClose();
              else
                setError(
                  "Your working draft is saved. Finish the unsent message in your composer before asking for a revision.",
                );
            }}
          >
            Save & prepare a mentor revision ↗
          </button>
        )}
      </form>
    </dialog>
  );
}

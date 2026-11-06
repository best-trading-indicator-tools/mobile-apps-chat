"use client";
/* Signed private URLs expire; render the compressed original without a public image proxy. */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { useAccount } from "./AccountState";
import { workspaceFetch } from "@/lib/workspace/client";
import { prepareImage } from "@/lib/images";
export type TestAsset = {
  id: string;
  name: string;
  stage: "before" | "after";
  url: string;
};
export async function fetchTestAssets(
  product: string,
  memory: string,
  signal?: AbortSignal,
): Promise<TestAsset[]> {
  const r = await workspaceFetch(
    `/api/workspace/assets?product=${encodeURIComponent(product)}&memory=${encodeURIComponent(memory)}`,
    { signal },
  );
  const d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d.assets;
}
export function TestAssets({
  product,
  memory,
}: {
  product: string;
  memory: string;
}) {
  const account = useAccount();
  const [assets, setAssets] = useState<TestAsset[]>([]),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    void fetchTestAssets(product, memory)
      .then((a) => {
        if (active) setAssets(a);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [product, memory]);
  async function upload(file: File, stage: "before" | "after") {
    setBusy(true);
    setError("");
    try {
      const image = await prepareImage(file, {
        maxBytes: 450000,
        minDimension: 1280,
      });
      const blob = await (await fetch(image.dataUrl)).blob();
      const form = new FormData();
      form.set("product", product);
      form.set("memory", memory);
      form.set("stage", stage);
      form.set("file", blob, file.name);
      const r = await workspaceFetch(
        "/api/workspace/assets",
        {
          method: "POST",
          body: form,
        },
        account.user?.id || null,
      );
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setAssets(await fetchTestAssets(product, memory));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="ws-assets">
      <div className="ws-row">
        <h3>Before & after</h3>
        <span>Private · up to 6 pictures</span>
      </div>
      <div className="ws-asset-grid">
        {assets.map((a) => (
          <figure key={a.id}>
            <a href={a.url} target="_blank" rel="noreferrer">
              <img src={a.url} alt={`${a.stage}: ${a.name}`} />
            </a>
            <figcaption>
              <strong>{a.stage}</strong> {a.name}
            </figcaption>
            <button
              className="ws-quiet"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const r = await workspaceFetch(
                    `/api/workspace/assets?id=${a.id}`,
                    {
                      method: "DELETE",
                    },
                  );
                  if (!r.ok) throw new Error();
                  setAssets((old) => old.filter((x) => x.id !== a.id));
                } catch {
                  setError("Could not remove the picture.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Remove picture
            </button>
          </figure>
        ))}
      </div>
      <div className="ws-actions">
        {(["before", "after"] as const).map((stage) => (
          <label className="ws-secondary" key={stage}>
            Add {stage}
            <input
              className="sr-only"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              disabled={busy || assets.length >= 6}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void upload(f, stage);
                e.target.value = "";
              }}
            />
          </label>
        ))}
      </div>
      {busy && <p role="status">Saving picture…</p>}
      {error && (
        <p role="alert" className="ws-error">
          {error}
        </p>
      )}
    </div>
  );
}

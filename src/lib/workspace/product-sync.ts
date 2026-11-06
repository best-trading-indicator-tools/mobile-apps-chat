import { AppProfileLibrary } from "../app-profile-library";
import { cleanAppProfile, type AppProfile } from "../app-profile";
export type CloudProduct = {
  id: string;
  profile: AppProfile;
  version: number;
  deleted_at: string | null;
};
type Pending = {
  profile: AppProfile | null;
  baseVersion: number;
  change: string;
};
const PENDING = "sauce.pending.v1.",
  VERSION = "sauce.version.v1.";
/** Separate records keep edits to different products from overwriting each other across tabs. */
export class ProductSync {
  conflicts = new Set<string>();
  closed = false;
  ready = false;
  busy = false;
  constructor(
    private library: AppProfileLibrary,
    private storage: Storage,
    private request: (path: string, init?: RequestInit) => Promise<Response>,
    private notify: (message: string) => void,
    private lock: (work: () => Promise<void>) => Promise<void> = (work) =>
      work(),
  ) {}
  private version(id: string) {
    return Number(this.storage.getItem(VERSION + id)) || 0;
  }
  private pending(id: string): Pending | null {
    const raw = this.storage.getItem(PENDING + id);
    return raw ? JSON.parse(raw) : null;
  }
  private entries(): [string, Pending][] {
    const entries: [string, Pending][] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const key = this.storage.key(i);
      if (key?.startsWith(PENDING)) {
        const id = key.slice(PENDING.length),
          value = this.pending(id);
        if (value) entries.push([id, value]);
      }
    }
    return entries;
  }
  changed(id: string, profile: AppProfile | null) {
    const prior = this.pending(id);
    this.storage.setItem(
      PENDING + id,
      JSON.stringify({
        profile,
        baseVersion: prior?.baseVersion ?? this.version(id),
        change: crypto.randomUUID(),
      }),
    );
    this.notify("Saving…");
    void this.flush();
  }
  async refresh() {
    if (this.closed || this.busy) return;
    this.busy = true;
    try {
      await this.lock(async () => {
        if (this.closed) return;
        const response = await this.request("/api/workspace/products");
        if (!response.ok)
          throw new Error(
            "Could not sync. Your changes are saved on this device.",
          );
        const { products } = (await response.json()) as {
          products: CloudProduct[];
        };
        if (this.closed) return;
        const merged: AppProfile[] = [],
          pending = new Map(this.entries());
        this.conflicts.clear();
        for (const row of products) {
          const local = pending.get(row.id);
          if (local) {
            if (row.version !== local.baseVersion) this.conflicts.add(row.id);
          } else {
            this.storage.setItem(VERSION + row.id, String(row.version));
            if (!row.deleted_at) merged.push(cleanAppProfile(row.profile));
          }
        }
        for (const [id, value] of pending) {
          if (!products.some((p) => p.id === id) && value.baseVersion !== 0)
            this.conflicts.add(id);
          if (value.profile) merged.push(cleanAppProfile(value.profile));
        }
        this.library.replaceFromCloud(merged);
        this.ready = true;
        this.notify(
          this.conflicts.size
            ? "Some products changed elsewhere. Review the conflicts below."
            : "Synced",
        );
      });
    } catch (error) {
      if (!this.closed)
        this.notify(
          error instanceof Error
            ? error.message
            : "Sync unavailable. Your local changes are safe.",
        );
    } finally {
      this.busy = false;
    }
    if (!this.closed && this.ready) await this.flush();
  }
  async flush() {
    if (this.closed || !this.ready || this.busy) return;
    this.busy = true;
    try {
      await this.lock(async () => {
        while (!this.closed) {
          const entry = this.entries().find(([id]) => !this.conflicts.has(id));
          if (!entry) break;
          const [id, pending] = entry;
          const response = await this.request("/api/workspace/products", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id,
              version: pending.baseVersion,
              profile: pending.profile,
              deleted: pending.profile === null,
            }),
          });
          const result = await response.json();
          if (this.closed) return;
          if (!response.ok) {
            if (response.status === 409) {
              this.conflicts.add(id);
              this.notify(result.error);
              continue;
            }
            throw new Error(
              result.error || "Could not sync. Retry when connected.",
            );
          }
          this.storage.setItem(VERSION + id, String(result.product.version));
          const latest = this.pending(id);
          if (latest?.change === pending.change)
            this.storage.removeItem(PENDING + id);
          else if (latest)
            this.storage.setItem(
              PENDING + id,
              JSON.stringify({
                ...latest,
                baseVersion: result.product.version,
              }),
            );
        }
        if (!this.closed)
          this.notify(
            this.conflicts.size
              ? "Some products changed elsewhere. Review the conflicts below."
              : "Synced",
          );
      });
    } catch (error) {
      if (!this.closed)
        this.notify(
          error instanceof Error
            ? error.message
            : "Sync unavailable. Your local changes are safe.",
        );
    } finally {
      this.busy = false;
    }
  }
  async resolve(id: string, keepCopy: boolean) {
    if (this.busy || this.closed) return;
    await this.lock(async () => {
      const local = this.pending(id)?.profile;
      if (keepCopy && local) {
        if (this.library.getSnapshot().profiles.length >= 10)
          throw new Error(
            "Remove an unused product before keeping another copy.",
          );
        const copy = {
          ...local,
          id: crypto.randomUUID(),
          name: `${local.name.slice(0, 145)} (local copy)`,
        };
        this.storage.setItem(
          PENDING + copy.id,
          JSON.stringify({
            profile: copy,
            baseVersion: 0,
            change: crypto.randomUUID(),
          }),
        );
      }
      this.storage.removeItem(PENDING + id);
      this.conflicts.delete(id);
    }).catch((error) => this.notify(error.message));
    await this.refresh();
  }
}

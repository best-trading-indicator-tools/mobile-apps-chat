// Per-instance, short-lived vectors only. No question text or API keys are kept.
// Durable quotas remain authoritative across regions and cold starts.
export class QueryEmbeddingCache {
  private entries = new Map<string, { until: number; value: Promise<number[] | null>; pending: boolean }>();
  async get(hash: string, create: () => Promise<number[] | null>, now = Date.now()): Promise<number[] | null> {
    for (const [key, entry] of this.entries) if (entry.until <= now) this.entries.delete(key);
    const existing = this.entries.get(hash);
    if (existing) return existing.value;
    if ([...this.entries.values()].filter(e => e.pending).length >= 32) return null;
    if (this.entries.size >= 512) {
      const oldest = [...this.entries].find(([, entry]) => !entry.pending);
      if (oldest) this.entries.delete(oldest[0]);
    }
    const entry = { until: now + 600_000, pending: true, value: Promise.resolve(null) as Promise<number[] | null> };
    entry.value = Promise.resolve().then(create).catch(() => null).then(value => {
      entry.pending = false;
      if (!value) entry.until = now + 10_000;
      return value;
    });
    this.entries.set(hash, entry);
    return entry.value;
  }
}
export const queryEmbeddingCache = new QueryEmbeddingCache();

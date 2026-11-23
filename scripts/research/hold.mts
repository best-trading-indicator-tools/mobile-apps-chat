// A new checked note can outrank a mentor's reviewed evidence in retrieval (16 and 23 November
// 2026). The evidence gate stays as strict as before, but it now applies per mentor: that
// mentor's new notes are held for review and every other mentor still publishes.

export type Held = { slug: string; reasons: string[]; urls: string[] };
type Baseline = { entries: { slug: string }[] };

// scripts/mentor-quality.mts names the mentor of a failed scenario as "<slug> #<n>: reason".
// Only mentors changed by this run can be fixed by holding their notes; any other failure
// (missing review, shared marketing, a mentor this run did not touch) is left to validation.
export function mentorsToHold(failures: string[], changed: string[]): string[] {
  const failing = new Set(failures.map(f => /^([a-z0-9-]+) #\d+: /.exec(f)?.[1]));
  return changed.filter(slug => failing.has(slug));
}

// The refresh appends machine evidence to the mentor's baseline entry; put the committed entry back.
export function restoreBaselineEntry<T extends Baseline>(current: T, committed: Baseline, slug: string): T {
  const original = committed.entries.find(e => e.slug === slug);
  if (!original) throw new Error('Missing committed mentor quality baseline');
  return { ...current, entries: current.entries.map(e => e.slug === slug ? original : e) };
}

// The report keeps the held notes visible: they are not published and not listed as changed.
export function withHeld<T extends { changed: string[]; held?: Held[] }>(report: T, held: Held[]): T & { held: Held[] } {
  const slugs = new Set(held.map(h => h.slug));
  return { ...report, changed: report.changed.filter(slug => !slugs.has(slug)), held: [...(report.held || []), ...held] };
}

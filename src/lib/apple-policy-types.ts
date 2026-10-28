export const APPLE_GUIDELINES_URL = "https://developer.apple.com/app-store/review/guidelines/";

export type ApplePolicyCheck = {
  status: "live" | "fallback";
  checkedAt: string;
  fetchedAt: string;
  sourceDate: string;
};

// Only this small provenance record may be saved in browser history.
export function cleanApplePolicyCheck(value: unknown): ApplePolicyCheck | undefined {
  if (!value || typeof value !== "object") return;
  const item = value as Record<string, unknown>;
  if (item.status !== "live" && item.status !== "fallback") return;
  for (const key of ["checkedAt", "fetchedAt"] as const) {
    if (typeof item[key] !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(item[key]) || !Number.isFinite(Date.parse(item[key]))) return;
  }
  if (typeof item.sourceDate !== "string" || item.sourceDate.length > 80) return;
  return { status: item.status, checkedAt: item.checkedAt as string, fetchedAt: item.fetchedAt as string, sourceDate: item.sourceDate };
}

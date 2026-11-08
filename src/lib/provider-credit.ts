/** SDK status/code fields distinguish billing exhaustion from transient rate limits. */
export function outOfCredit(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as {
    status?: number;
    code?: string;
    message?: string;
    error?: {
      code?: string;
      type?: string;
      message?: string;
      error?: { message?: string };
    };
  };
  if (e.status === 402) return true;
  const codes = [e.code, e.error?.code, e.error?.type];
  if (
    codes.some(
      (code) =>
        code === "insufficient_quota" ||
        code === "billing_hard_limit_reached" ||
        code === "insufficient_balance",
    )
  )
    return true;
  if (![400, 403, 429].includes(e.status || 0)) return false;
  return /credit balance is too low|insufficient (?:credits|balance|funds)|out of (?:api )?credits|exhausted (?:your )?credits/i.test(
    e.error?.error?.message || e.error?.message || e.message || "",
  );
}

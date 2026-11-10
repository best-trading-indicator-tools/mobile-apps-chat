/**
 * Changing the account email. Supabase's secure email change emails a link to the current and the new
 * address and applies the change once both are opened. The last link returns a PKCE code to /auth/callback.
 * Sign-in links and mentor check-in emails always use the account's confirmed email.
 */
export const EMAIL_CHANGE_COOKIE = "sauce-account-flow";
export const EMAIL_CHANGE_PARAM = "account-email";
export type EmailChangeStatus = "changed" | "confirmed" | "failed" | "used";

/**
 * Where a confirmation link lands. Returns null for an ordinary sign-in callback.
 * `pending` is the short-lived cookie set when this browser started the change; `message` is Supabase's
 * notice that one of the two links was accepted (sent when the link is opened in another browser).
 */
export function emailChangeOutcome(input: {
  pending: boolean;
  code: boolean;
  exchanged: boolean;
  error: boolean;
  message: boolean;
  /** Supabase's otp_expired: the email link was already used or has expired. */
  expiredLink?: boolean;
}): EmailChangeStatus | null {
  if (!input.pending) {
    // A reopened or prefetched link no longer works, whatever it was for. Say so plainly
    // instead of reporting a cancelled sign-in; the current address is shown alongside.
    if (input.error && input.expiredLink) return "used";
    return input.message && !input.code && !input.error ? "confirmed" : null;
  }
  if (input.error) return "failed";
  if (input.code) return input.exchanged ? "changed" : "confirmed";
  return "confirmed";
}

export const emailChangeNotice: Record<EmailChangeStatus, string> = {
  changed: "Your account email is updated. Sign-in links and mentor check-ins now go to this address.",
  confirmed:
    "Link confirmed. The change finishes once both links are opened: the one sent to your current address and the one sent to the new address.",
  failed:
    "That confirmation link expired or was already used. Check the address above: if it hasn’t changed, start the change again.",
  used: "That email link was already used or has expired. The address above is your current account email.",
};

export const isEmailChangeStatus = (value: string | null): value is EmailChangeStatus =>
  value === "changed" || value === "confirmed" || value === "failed" || value === "used";

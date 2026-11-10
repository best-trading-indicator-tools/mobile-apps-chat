import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  accountClient,
  safeNext,
  workspaceHeaders,
} from "@/lib/workspace/server";
import {
  EMAIL_CHANGE_COOKIE,
  EMAIL_CHANGE_PARAM,
  emailChangeOutcome,
} from "@/lib/workspace/email-change";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const jar = await cookies();
  const next = safeNext(jar.get("sauce-account-next")?.value);
  const code = url.searchParams.get("code");
  const pendingEmailChange = jar.get(EMAIL_CHANGE_COOKIE)?.value === "email";
  let exchanged = false;
  try {
    if (code && code.length < 4096) {
      const client = await accountClient();
      const { error } = await client.auth.exchangeCodeForSession(code);
      exchanged = !error;
    }
  } catch {
    // Keep provider details and credentials out of public errors.
  }
  const emailChange = emailChangeOutcome({
    pending: pendingEmailChange,
    code: !!code,
    exchanged,
    error: url.searchParams.has("error"),
    message: url.searchParams.has("message"),
    expiredLink: url.searchParams.get("error_code") === "otp_expired",
  });
  if (emailChange) {
    // The first of the two links keeps the flow open for the second one.
    if (emailChange !== "confirmed") jar.delete(EMAIL_CHANGE_COOKIE);
    jar.delete("sauce-account-next");
    // A dead link may belong to a sign-in that should return to its own page (OAuth consent).
    const destination = new URL(emailChange === "used" ? next : "/workspace", url.origin);
    destination.searchParams.set(EMAIL_CHANGE_PARAM, emailChange);
    // Signed out, Account & sync shows the sign-in form instead of the account email.
    if (emailChange === "used") destination.searchParams.set("signin", "link-expired");
    if (destination.pathname === "/workspace") destination.hash = "workspace-account";
    return NextResponse.redirect(destination, { headers: workspaceHeaders });
  }
  jar.delete("sauce-account-next");
  if (exchanged)
    return NextResponse.redirect(new URL(next, url.origin), {
      headers: workspaceHeaders,
    });
  const destination = new URL(next, url.origin);
  destination.searchParams.set(
    "signin",
    url.searchParams.get("error") === "access_denied"
      ? "cancelled"
      : code
        ? "expired"
        : "failed",
  );
  return NextResponse.redirect(destination, { headers: workspaceHeaders });
}

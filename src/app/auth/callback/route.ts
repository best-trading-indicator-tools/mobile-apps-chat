import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  accountClient,
  safeNext,
  workspaceHeaders,
} from "@/lib/workspace/server";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const jar = await cookies();
  const next = safeNext(jar.get("sauce-account-next")?.value);
  const code = url.searchParams.get("code");
  try {
    if (code && code.length < 4096) {
      const client = await accountClient();
      const { error } = await client.auth.exchangeCodeForSession(code);
      if (!error) {
        jar.delete("sauce-account-next");
        return NextResponse.redirect(new URL(next, url.origin), {
          headers: workspaceHeaders,
        });
      }
    }
  } catch {
    // Keep provider details and credentials out of public errors.
  }
  jar.delete("sauce-account-next");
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

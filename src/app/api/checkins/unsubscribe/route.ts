import { z } from "zod";
import { adminClient } from "@/lib/checkins/store";

const headers = { "Cache-Control": "no-store, private", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };

/**
 * Turns off every check-in email for the account that owns the token. Mail providers call this with
 * RFC 8058 one-click POSTs (token in the query); the /checkin page posts the token in the body.
 * A GET never changes anything, so link scanners cannot unsubscribe anyone.
 */
export async function POST(request: Request) {
  let token = new URL(request.url).searchParams.get("token");
  if (!token) {
    try { token = String(((await request.json()) as { token?: unknown }).token || ""); } catch { token = ""; }
  }
  if (!z.uuid().safeParse(token).success) return Response.json({ error: "This unsubscribe link is incomplete." }, { status: 400, headers });
  try {
    const { data, error } = await adminClient().from("sauce_checkin_settings")
      .update({ email_enabled: false, updated_at: new Date().toISOString() }).eq("unsubscribe_token", token).select("user_id");
    if (error) throw error;
    if (!data.length) return Response.json({ error: "This unsubscribe link is no longer valid." }, { status: 404, headers });
    return Response.json({ unsubscribed: true }, { headers });
  } catch {
    return Response.json({ error: "Could not unsubscribe right now. Try again shortly." }, { status: 503, headers });
  }
}

import { createClient } from "@supabase/supabase-js";
import {
  accountSession,
  sameOrigin,
  workspaceConfig,
  workspaceHeaders,
} from "@/lib/workspace/server";
import { reviewCalendar } from "@/lib/workspace/review-calendar";
import type { AppProfile } from "@/lib/app-profile";
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: workspaceHeaders });
export async function POST(req: Request) {
  try {
    sameOrigin(req);
    const { client, user } = await accountSession(req);
    if (new URL(req.url).searchParams.has("revoke")) {
      const { error } = await client
        .from("sauce_review_calendars")
        .delete()
        .eq("user_id", user.id);
      return error
        ? json({ error: "Could not disconnect calendar." }, 503)
        : json({ removed: true });
    }
    const added = await client
      .from("sauce_review_calendars")
      .insert({ user_id: user.id });
    if (added.error && added.error.code !== "23505") throw added.error;
    const { data, error } = await client
      .from("sauce_review_calendars")
      .select("token")
      .eq("user_id", user.id)
      .single();
    if (error) throw error;
    return json({
      url: new URL(
        "/api/workspace/review-calendar?token=" + data.token,
        req.url,
      ).href,
    });
  } catch {
    return json({ error: "Sign in to connect your review calendar." }, 400);
  }
}
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token");
  if (!token || !/^[0-9a-f-]{36}$/i.test(token))
    return json({ error: "Calendar unavailable." }, 404);
  const admin = createClient(
    workspaceConfig().url,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data: owner, error: ownerError } = await admin
    .from("sauce_review_calendars")
    .select("user_id")
    .eq("token", token)
    .maybeSingle();
  if (ownerError) return json({ error: "Try again later." }, 503);
  if (!owner) return json({ error: "Calendar disconnected." }, 404);
  const { data, error } = await admin
    .from("sauce_products")
    .select("id,profile")
    .eq("user_id", owner.user_id)
    .is("deleted_at", null);
  if (error) return json({ error: "Try again later." }, 503);
  const items = data.flatMap((row) =>
    ((row.profile as AppProfile).memories || [])
      .filter((record) => record.remind)
      .map((record) => ({ product: row.id, record })),
  );
  return new Response(reviewCalendar(items, "https://gimmethesauce.com"), {
    headers: {
      ...workspaceHeaders,
      "Content-Type": "text/calendar; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });
}

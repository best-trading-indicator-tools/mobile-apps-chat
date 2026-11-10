import { accountSession, sameOrigin, workspaceHeaders } from "@/lib/workspace/server";
import { cleanPushSubscription } from "@/lib/checkins/web-push";
import { smallJson } from "@/lib/small-json";
import { adminClient } from "@/lib/checkins/store";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: workspaceHeaders });

/** Register this browser for check-in notifications. The endpoint must belong to a browser vendor's push service. */
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { client, user } = await accountSession(request);
    const subscription = cleanPushSubscription(await smallJson(request, 4000));
    const { count } = await client.from("sauce_push_subscriptions").select("id", { count: "exact", head: true }).eq("user_id", user.id);
    if ((count ?? 0) >= 10) return json({ error: "Ten devices already get check-ins. Remove one in Workspace first." }, 400);
    // A browser belongs to the account that subscribed it last, so a shared device never notifies two accounts.
    const cleared = await adminClient().from("sauce_push_subscriptions").delete().eq("endpoint", subscription.endpoint);
    if (cleared.error) throw cleared.error;
    const { error } = await client.from("sauce_push_subscriptions").insert({ user_id: user.id, ...subscription });
    if (error) return json({ error: "Could not turn on notifications for this device." }, 503);
    await client.from("sauce_checkin_settings").upsert({ user_id: user.id, push_enabled: true, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
    return json({ subscribed: true });
  } catch (e) {
    return json({ error: e instanceof Error && e.message.startsWith("This browser") ? e.message : "Sign in to turn on notifications." }, 400);
  }
}

export async function DELETE(request: Request) {
  try {
    sameOrigin(request);
    const { client, user } = await accountSession(request);
    // The endpoint is a capability URL, so it travels in the body rather than the logged query string.
    const body = request.headers.get("content-length") === "0" || !request.body ? {} : await smallJson(request, 2000);
    const endpoint = typeof body.endpoint === "string" ? body.endpoint : null;
    const query = client.from("sauce_push_subscriptions").delete().eq("user_id", user.id);
    const { error } = endpoint ? await query.eq("endpoint", endpoint) : await query;
    if (error) return json({ error: "Could not remove this device." }, 503);
    return json({ removed: true });
  } catch {
    return json({ error: "Sign in to manage notifications." }, 400);
  }
}

import { z } from "zod";
import { adminClient, settingsFromRow } from "@/lib/checkins/store";
import { checkinMentor } from "@/lib/checkins/mentors";
import { checkinLinks, personaLabel } from "@/lib/checkins/message";
import { localParts } from "@/lib/checkins/schedule";
import { cleanAppProfile } from "@/lib/app-profile";
import { smallJson } from "@/lib/small-json";

const headers = { "Cache-Control": "no-store, private", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers });
const input = z.object({
  token: z.uuid(),
  action: z.enum(["view", "improved", "no_change", "running", "stop"]),
  note: z.string().max(600).optional(),
}).strict();

/**
 * Answers from a check-in email, notification or the /checkin page. The per-test response token is the only
 * credential: it can show this one test's summary, record the user's own result for it, or stop its check-ins.
 */
export async function POST(request: Request) {
  let body: z.infer<typeof input>;
  try { body = input.parse(await smallJson(request, 2000)); } catch { return json({ error: "This check-in link is incomplete." }, 400); }
  try {
    const admin = adminClient();
    const { data: row, error } = await admin.from("sauce_checkins").select("user_id,product_id,test_id,mentor_slugs,opted_out_at,response_token").eq("response_token", body.token).maybeSingle();
    if (error) throw error;
    if (!row) return json({ error: "This check-in is no longer available." }, 404);
    const { data: prefs } = await admin.from("sauce_checkin_settings").select("*").eq("user_id", row.user_id).maybeSingle();
    const settings = prefs ? settingsFromRow(prefs) : null;
    if (body.action !== "view") {
      const today = localParts(new Date(), settings?.timeZone || "UTC").date;
      const { error: saveError } = await admin.rpc("sauce_checkin_respond", { p_token: body.token, p_action: body.action, p_note: body.note?.trim() || "", p_today: today });
      if (saveError) return json({ error: saveError.message.includes("unavailable") ? "This test was removed or isn’t synced to your account." : "Could not record that. Try again." }, saveError.message.includes("unavailable") ? 404 : 503);
    }
    const { data: product } = await admin.from("sauce_products").select("profile").eq("user_id", row.user_id).eq("id", row.product_id).is("deleted_at", null).maybeSingle();
    let profile; try { profile = product ? cleanAppProfile(product.profile) : undefined; } catch { profile = undefined; }
    const record = profile?.memories?.find((m) => m.id === row.test_id && m.kind === "experiment");
    const mentors = (row.mentor_slugs as string[]).map(checkinMentor).filter((m) => !!m);
    const links = checkinLinks({ origin: new URL(request.url).origin, productId: row.product_id, testId: row.test_id, responseToken: row.response_token, unsubscribeToken: settings?.unsubscribeToken || "", replyOrigin: record?.replyOrigin });
    return json({
      mentors: mentors.map((m) => ({ slug: m!.slug, name: m!.name, label: personaLabel(m!) })),
      stopped: body.action === "stop" || !!row.opted_out_at,
      test: record ? {
        title: record.title, metric: record.metric || "", baseline: record.baseline || "", reviewOn: record.reviewOn || "",
        status: record.status, outcome: record.outcome, observedOn: record.observedOn,
      } : null,
      product: profile?.name || "",
      links: { test: links.test, chat: links.chat, call: links.call, reply: links.reply ?? null, settings: links.settings },
    });
  } catch {
    return json({ error: "Check-ins are temporarily unavailable. Try again shortly." }, 503);
  }
}

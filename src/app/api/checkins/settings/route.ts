import { z } from "zod";
import { accountSession, sameOrigin, workspaceHeaders } from "@/lib/workspace/server";
import { DEFAULT_CHECKIN_SETTINGS, validTimeZone } from "@/lib/checkins/schedule";
import { emailConfig } from "@/lib/checkins/email";
import { vapidConfig } from "@/lib/checkins/web-push";
import { settingsFromRow } from "@/lib/checkins/store";
import { smallJson } from "@/lib/small-json";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: workspaceHeaders });

export async function GET(request: Request) {
  try {
    const { client, user } = await accountSession(request);
    const [settings, tests, devices] = await Promise.all([
      client.from("sauce_checkin_settings").select("*").eq("user_id", user.id).maybeSingle(),
      client.from("sauce_checkins").select("product_id,test_id,mentor_slugs,email,push,opted_out_at").eq("user_id", user.id),
      client.from("sauce_push_subscriptions").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    ]);
    if (settings.error || tests.error || devices.error) throw new Error("read");
    const saved = settings.data ? settingsFromRow(settings.data) : { ...DEFAULT_CHECKIN_SETTINGS };
    return json({
      settings: { emailEnabled: saved.emailEnabled, pushEnabled: saved.pushEnabled, timeZone: saved.timeZone, quietStart: saved.quietStart, quietEnd: saved.quietEnd },
      emailVerified: !!user.email && !!user.email_confirmed_at,
      emailAvailable: !!emailConfig(),
      pushKey: vapidConfig()?.publicKey ?? null,
      devices: devices.count ?? 0,
      tests: tests.data.map((t) => ({ productId: t.product_id, testId: t.test_id, mentors: t.mentor_slugs, email: t.email, push: t.push, optedOut: !!t.opted_out_at })),
    });
  } catch {
    return json({ error: "Sign in to manage mentor check-ins." }, 401);
  }
}

const update = z.object({
  emailEnabled: z.boolean().optional(),
  pushEnabled: z.boolean().optional(),
  timeZone: z.string().refine(validTimeZone).optional(),
  quietStart: z.number().int().min(0).max(23).optional(),
  quietEnd: z.number().int().min(0).max(23).optional(),
}).strict();

export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { client, user } = await accountSession(request);
    const body = update.parse(await smallJson(request, 2000));
    const row = {
      user_id: user.id,
      ...(body.emailEnabled !== undefined ? { email_enabled: body.emailEnabled } : {}),
      ...(body.pushEnabled !== undefined ? { push_enabled: body.pushEnabled } : {}),
      ...(body.timeZone ? { time_zone: body.timeZone } : {}),
      ...(body.quietStart !== undefined ? { quiet_start: body.quietStart } : {}),
      ...(body.quietEnd !== undefined ? { quiet_end: body.quietEnd } : {}),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await client.from("sauce_checkin_settings").upsert(row, { onConflict: "user_id" }).select("*").single();
    if (error) return json({ error: "Could not save check-in settings. Try again." }, 503);
    const saved = settingsFromRow(data);
    return json({ settings: { emailEnabled: saved.emailEnabled, pushEnabled: saved.pushEnabled, timeZone: saved.timeZone, quietStart: saved.quietStart, quietEnd: saved.quietEnd } });
  } catch {
    return json({ error: "Could not save check-in settings. Sign in and try again." }, 400);
  }
}

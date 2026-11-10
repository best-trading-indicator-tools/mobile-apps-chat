import { z } from "zod";
import { accountSession, sameOrigin, workspaceHeaders } from "@/lib/workspace/server";
import { validTimeZone } from "@/lib/checkins/schedule";
import { knownMentor } from "@/lib/checkins/mentors";
import { smallJson } from "@/lib/small-json";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: workspaceHeaders });
const input = z.object({
  productId: z.string().regex(/^[\w-]{1,100}$/),
  testId: z.string().regex(/^[\w-]{1,100}$/),
  mentors: z.array(z.string().regex(/^[a-z0-9-]{1,100}$/)).min(1).max(3),
  email: z.boolean(),
  push: z.boolean(),
  timeZone: z.string().refine(validTimeZone).optional(),
}).strict();

/** Opt one tracked test in or out. Turning a channel on here is also the account-level consent for that channel. */
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const { client, user } = await accountSession(request);
    const body = input.parse(await smallJson(request, 4000));
    const mentors = body.mentors.filter(knownMentor);
    if (!mentors.length) return json({ error: "Choose a current mentor for these check-ins." }, 400);
    if (body.email && !user.email_confirmed_at) return json({ error: "Verify your account email before turning on email check-ins." }, 400);
    if (body.timeZone) {
      const zone = await client.from("sauce_checkin_settings").upsert({ user_id: user.id, time_zone: body.timeZone, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (zone.error) throw zone.error;
    }
    const { data, error } = await client.rpc("sauce_set_test_checkin", { p_product: body.productId, p_test: body.testId, p_mentors: mentors, p_email: body.email, p_push: body.push });
    if (error) return json({ error: error.message.includes("limit") ? "You have reached the check-in limit. Turn some off in Workspace." : "Could not save check-ins. Try again." }, 400);
    return json({ checkin: data });
  } catch {
    return json({ error: "Sign in to get mentor check-ins." }, 400);
  }
}

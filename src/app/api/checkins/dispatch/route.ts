import { timingSafeEqual } from "node:crypto";
import { dispatchCheckins } from "@/lib/checkins/dispatch";
import { emailConfig } from "@/lib/checkins/email";
import { checkinMentor, mentorDecisions } from "@/lib/checkins/mentors";
import { supabaseCheckinStore } from "@/lib/checkins/store";
import { vapidConfig } from "@/lib/checkins/web-push";

export const maxDuration = 60;
const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization") || "";
  const expected = `Bearer ${secret}`;
  return !!secret && secret.length >= 16 && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

/** Vercel Cron calls this hourly. Each test gets at most one message per stage and channel; see docs/mentor-checkins.md. */
export async function GET(request: Request) {
  if (!authorized(request)) return Response.json({ error: "Not allowed." }, { status: 401, headers });
  const started = Date.now();
  try {
    const summary = await dispatchCheckins({
      store: supabaseCheckinStore(),
      email: emailConfig(),
      vapid: vapidConfig(),
      mentor: checkinMentor,
      decisions: mentorDecisions,
      deadline: started + 45_000,
    });
    // Numeric only: no addresses, user IDs, test text or tokens.
    console.info(JSON.stringify({ event: "sauce_checkins", ms: Date.now() - started, ...summary }));
    return Response.json(summary, { headers });
  } catch {
    console.error(JSON.stringify({ event: "sauce_checkins", ms: Date.now() - started, error: 1 }));
    return Response.json({ error: "Check-in run failed." }, { status: 503, headers });
  }
}

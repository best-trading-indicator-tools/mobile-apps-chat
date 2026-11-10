import type { AppProfile } from "../app-profile";
import { composeCheckinEmail, composeCheckinPush, checkinLinks, relevantPrinciple, type CheckinMentor, type MentorPrinciple } from "./message";
import { DAILY_CHANNEL_LIMIT, planCheckin, type CheckinChannel, type CheckinSettings, type CheckinStage } from "./schedule";
import { sendWebPush, type PushResult, type PushSubscriptionKeys, type VapidConfig } from "./web-push";
import { sendCheckinEmail, type EmailConfig, type EmailResult } from "./email";

export type CheckinRow = { userId: string; productId: string; testId: string; mentors: string[]; email: boolean; push: boolean; optedOut: boolean; responseToken: string };
export type SettingsRow = CheckinSettings & { userId: string; unsubscribeToken: string };
export type DeliveryKey = { userId: string; productId: string; testId: string; reviewOn: string; stage: CheckinStage; channel: CheckinChannel };
export type DeliveryOutcome = { status: "sent" | "failed" | "skipped"; code?: string };

/** Everything the sender reads or writes. The Supabase implementation lives in store.ts; tests use memory. */
export interface CheckinStore {
  activeCheckins(limit: number): Promise<CheckinRow[]>;
  settings(userIds: string[]): Promise<Map<string, SettingsRow>>;
  products(userId: string, productIds: string[]): Promise<Map<string, AppProfile>>;
  verifiedEmail(userId: string): Promise<string | null>;
  pushSubscriptions(userId: string): Promise<(PushSubscriptionKeys & { id: string })[]>;
  pushDelivered(id: string, ok: boolean, gone: boolean): Promise<void>;
  recentSends(userId: string, channel: CheckinChannel, since: Date): Promise<number>;
  /** Returns a delivery ID only when this run may attempt it (first try, or a retry after 30 minutes, max 3 attempts). */
  claim(key: DeliveryKey): Promise<string | null>;
  finish(id: string, outcome: DeliveryOutcome): Promise<void>;
}

export type DispatchOptions = {
  store: CheckinStore;
  now?: Date;
  email: EmailConfig | null;
  vapid: VapidConfig | null;
  mentor: (slug: string) => CheckinMentor | undefined;
  decisions: (slug: string) => Parameters<typeof relevantPrinciple>[0];
  origin?: string;
  limit?: number;
  deadline?: number;
  sendEmail?: (message: Parameters<typeof sendCheckinEmail>[0], config: EmailConfig) => Promise<EmailResult>;
  sendPush?: (subscription: PushSubscriptionKeys, payload: object, vapid: VapidConfig) => Promise<PushResult>;
};

/** Counts only. Logs and responses must never contain test text, addresses, tokens or user IDs. */
export type DispatchSummary = { considered: number; due: number; sent: number; failed: number; skipped: number; deferred: number; claimedElsewhere: number };

export async function dispatchCheckins(options: DispatchOptions): Promise<DispatchSummary> {
  const { store, email, vapid, mentor, decisions } = options;
  const now = options.now ?? new Date();
  const sendEmail = options.sendEmail ?? sendCheckinEmail;
  const sendPush = options.sendPush ?? sendWebPush;
  const summary: DispatchSummary = { considered: 0, due: 0, sent: 0, failed: 0, skipped: 0, deferred: 0, claimedElsewhere: 0 };
  const rows = await store.activeCheckins(options.limit ?? 1000);
  const settings = await store.settings([...new Set(rows.map((r) => r.userId))]);
  const byUser = new Map<string, CheckinRow[]>();
  for (const row of rows) byUser.set(row.userId, [...(byUser.get(row.userId) || []), row]);
  const since = new Date(now.getTime() - 24 * 3600_000);

  for (const [userId, tests] of byUser) {
    if (options.deadline && Date.now() > options.deadline) break;
    const prefs = settings.get(userId);
    if (!prefs) continue;
    const products = await store.products(userId, [...new Set(tests.map((t) => t.productId))]);
    const sentThisRun: Record<CheckinChannel, number> = { email: 0, push: 0 };
    const recent: Partial<Record<CheckinChannel, number>> = {};
    let address: string | null | undefined, devices: Awaited<ReturnType<CheckinStore["pushSubscriptions"]>> | undefined;
    for (const test of tests) {
      summary.considered++;
      const product = products.get(test.productId);
      const record = product?.memories?.find((m) => m.id === test.testId);
      const plan = planCheckin({ record, settings: prefs, test, now });
      if (!plan || !record?.reviewOn || !product) continue;
      const mentors = test.mentors.map(mentor).filter((m): m is CheckinMentor => !!m);
      if (!mentors.length) continue;
      summary.due++;
      const principle: MentorPrinciple | undefined = relevantPrinciple(decisions(mentors[0].slug), record);
      const links = checkinLinks({ origin: options.origin, productId: test.productId, testId: test.testId, responseToken: test.responseToken, unsubscribeToken: prefs.unsubscribeToken, replyOrigin: record.replyOrigin });
      const message = { stage: plan.stage, record, productName: product.name, mentors, principle, links };
      for (const channel of plan.channels) {
        if (channel === "email" && !email) { summary.skipped++; continue; }
        if (channel === "push" && !vapid) { summary.skipped++; continue; }
        recent[channel] ??= await store.recentSends(userId, channel, since);
        if (recent[channel]! + sentThisRun[channel] >= DAILY_CHANNEL_LIMIT) { summary.deferred++; continue; }
        const id = await store.claim({ userId, productId: test.productId, testId: test.testId, reviewOn: record.reviewOn, stage: plan.stage, channel });
        if (!id) { summary.claimedElsewhere++; continue; }
        let outcome: DeliveryOutcome;
        if (channel === "email") {
          address ??= await store.verifiedEmail(userId);
          if (!address) outcome = { status: "skipped", code: "email_unverified" };
          else {
            const composed = composeCheckinEmail(message);
            const result = await sendEmail({ to: address, ...composed, oneClickUnsubscribe: links.oneClickUnsubscribe, idempotencyKey: `sauce-checkin-${id}` }, email!);
            outcome = result.ok ? { status: "sent" } : { status: result.retry ? "failed" : "skipped", code: result.code };
          }
        } else {
          devices ??= await store.pushSubscriptions(userId);
          if (!devices.length) outcome = { status: "skipped", code: "push_no_device" };
          else {
            const payload = composeCheckinPush({ ...message, responseToken: test.responseToken });
            const results = await Promise.all(devices.map(async (device) => {
              const result = await sendPush(device, payload, vapid!);
              await store.pushDelivered(device.id, result.ok, !result.ok && result.gone);
              return result;
            }));
            devices = devices.filter((_, i) => { const r = results[i]; return r.ok || !r.gone; });
            const failure = results.find((r): r is Extract<PushResult, { ok: false }> => !r.ok);
            outcome = results.some((r) => r.ok) ? { status: "sent" }
              : { status: results.some((r) => !r.ok && r.retry) ? "failed" : "skipped", code: failure?.code || "push_failed" };
          }
        }
        await store.finish(id, outcome);
        if (outcome.status === "sent") { summary.sent++; sentThisRun[channel]++; }
        else if (outcome.status === "failed") summary.failed++;
        else summary.skipped++;
      }
    }
  }
  return summary;
}

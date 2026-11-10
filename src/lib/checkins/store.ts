import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cleanAppProfile, type AppProfile } from "../app-profile";
import { workspaceConfig } from "../workspace/server";
import type { CheckinRow, CheckinStore, SettingsRow } from "./dispatch";

export function adminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Check-ins are unavailable.");
  return createClient(workspaceConfig().url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function settingsFromRow(row: Record<string, unknown>): SettingsRow {
  return {
    userId: String(row.user_id),
    emailEnabled: row.email_enabled === true,
    pushEnabled: row.push_enabled === true,
    timeZone: typeof row.time_zone === "string" ? row.time_zone : "UTC",
    quietStart: Number(row.quiet_start ?? 21),
    quietEnd: Number(row.quiet_end ?? 9),
    unsubscribeToken: String(row.unsubscribe_token),
  };
}

export function supabaseCheckinStore(admin: SupabaseClient = adminClient()): CheckinStore {
  return {
    async activeCheckins(limit) {
      const { data, error } = await admin.from("sauce_checkins")
        .select("user_id,product_id,test_id,mentor_slugs,email,push,opted_out_at,response_token")
        .is("opted_out_at", null).or("email.eq.true,push.eq.true").order("updated_at").limit(limit);
      if (error) throw new Error("checkins_read");
      return data.map((row): CheckinRow => ({
        userId: row.user_id, productId: row.product_id, testId: row.test_id, mentors: row.mentor_slugs,
        email: row.email, push: row.push, optedOut: !!row.opted_out_at, responseToken: row.response_token,
      }));
    },
    async settings(userIds) {
      const map = new Map<string, SettingsRow>();
      for (let i = 0; i < userIds.length; i += 200) {
        const { data, error } = await admin.from("sauce_checkin_settings").select("*").in("user_id", userIds.slice(i, i + 200));
        if (error) throw new Error("settings_read");
        for (const row of data) map.set(row.user_id, settingsFromRow(row));
      }
      return map;
    },
    async products(userId, productIds) {
      const { data, error } = await admin.from("sauce_products").select("id,profile").eq("user_id", userId).in("id", productIds).is("deleted_at", null);
      if (error) throw new Error("products_read");
      const map = new Map<string, AppProfile>();
      for (const row of data) {
        try { map.set(row.id, cleanAppProfile(row.profile)); } catch { /* an invalid profile is skipped, not sent */ }
      }
      return map;
    },
    async verifiedEmail(userId) {
      const { data, error } = await admin.auth.admin.getUserById(userId);
      if (error || !data.user?.email || !data.user.email_confirmed_at) return null;
      return data.user.email;
    },
    async pushSubscriptions(userId) {
      const { data, error } = await admin.from("sauce_push_subscriptions").select("id,endpoint,p256dh,auth").eq("user_id", userId).limit(10);
      if (error) throw new Error("push_read");
      return data;
    },
    async pushDelivered(id, ok, gone) {
      if (gone) await admin.from("sauce_push_subscriptions").delete().eq("id", id);
      else if (ok) await admin.from("sauce_push_subscriptions").update({ last_success_at: new Date().toISOString(), failures: 0 }).eq("id", id);
    },
    async recentSends(userId, channel, since) {
      const { count, error } = await admin.from("sauce_checkin_deliveries").select("id", { count: "exact", head: true })
        .eq("user_id", userId).eq("channel", channel).eq("status", "sent").gte("sent_at", since.toISOString());
      if (error) throw new Error("deliveries_read");
      return count ?? 0;
    },
    async claim(key) {
      const { data, error } = await admin.rpc("sauce_claim_checkin_delivery", {
        p_user: key.userId, p_product: key.productId, p_test: key.testId, p_review: key.reviewOn, p_stage: key.stage, p_channel: key.channel,
      });
      if (error) throw new Error("claim_failed");
      return typeof data === "string" ? data : null;
    },
    async finish(id, outcome) {
      await admin.from("sauce_checkin_deliveries").update({
        status: outcome.status, error_code: outcome.code ?? null, ...(outcome.status === "sent" ? { sent_at: new Date().toISOString() } : {}),
      }).eq("id", id);
    },
  };
}

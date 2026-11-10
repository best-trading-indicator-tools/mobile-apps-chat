import test from "node:test";
import assert from "node:assert/strict";
import { createDecipheriv, createECDH, createHmac, createPublicKey, verify, randomBytes } from "node:crypto";
import type { AppMemory } from "../src/lib/app-memory";
import type { AppProfile } from "../src/lib/app-profile";
import { checkinMentors, dueStage, inQuietHours, localParts, midpointDate, planCheckin, DEFAULT_CHECKIN_SETTINGS, type CheckinSettings } from "../src/lib/checkins/schedule";
import { checkinLinks, composeCheckinEmail, composeCheckinPush, relevantPrinciple, personaLabel } from "../src/lib/checkins/message";
import { dispatchCheckins, type CheckinRow, type CheckinStore, type DeliveryKey, type DeliveryOutcome, type SettingsRow } from "../src/lib/checkins/dispatch";
import { allowedPushEndpoint, cleanPushSubscription, encryptPushPayload, sendWebPush, vapidAuthorization } from "../src/lib/checkins/web-push";
import { sendCheckinEmail } from "../src/lib/checkins/email";
import { cleanCheckInLink } from "../src/lib/chat-history";

const experiment = (patch: Partial<AppMemory> = {}): AppMemory => ({
  id: "test-1", kind: "experiment", title: "Move the renewal price beside the trial button",
  detail: "Move the renewal price beside the trial button on the paywall.", status: "planned", outcome: "", evidence: "",
  observedOn: "", confirmedAt: "2026-11-01T10:00:00.000Z", metric: "Paid starts per paywall visitor", baseline: "3.2% over 900 visitors",
  reviewOn: "2026-11-11", remind: true, mentorSlug: "marc-louvion", sourceReply: "PRIVATE ORIGINAL REPLY TEXT",
  replyOrigin: { hostSlug: "pieter-levels", chatId: "chat_abc", messageIndex: 3 }, ...patch,
});
const settings = (patch: Partial<CheckinSettings> = {}): CheckinSettings => ({ ...DEFAULT_CHECKIN_SETTINGS, emailEnabled: true, pushEnabled: true, timeZone: "Europe/Paris", ...patch });
const on = { email: true, push: true, optedOut: false };
// 14:00 in Paris (UTC+1 in November).
const at = (date: string, utcHour = 13) => new Date(`${date}T${String(utcHour).padStart(2, "0")}:00:00Z`);

test("local date, hour and quiet hours follow the user's time zone", () => {
  assert.deepEqual(localParts(new Date("2026-11-10T23:30:00Z"), "Europe/Paris"), { date: "2026-11-11", hour: 0 });
  assert.deepEqual(localParts(new Date("2026-11-10T23:30:00Z"), "America/Los_Angeles"), { date: "2026-11-10", hour: 15 });
  assert.deepEqual(localParts(new Date("2026-11-10T23:30:00Z"), "Not/AZone"), { date: "2026-11-10", hour: 23 });
  assert.equal(inQuietHours(22, 21, 9), true);
  assert.equal(inQuietHours(8, 21, 9), true);
  assert.equal(inQuietHours(9, 21, 9), false);
  assert.equal(inQuietHours(13, 12, 14), true);
  assert.equal(inQuietHours(3, 5, 5), false);
});

test("a long test gets a midpoint, the review date and one overdue reminder, in non-overlapping windows", () => {
  const record = experiment();
  assert.equal(midpointDate(record, "Europe/Paris"), "2026-11-06");
  assert.equal(dueStage(record, "2026-11-05", "Europe/Paris"), undefined);
  assert.equal(dueStage(record, "2026-11-06", "Europe/Paris"), "midpoint");
  assert.equal(dueStage(record, "2026-11-10", "Europe/Paris"), "midpoint");
  assert.equal(dueStage(record, "2026-11-11", "Europe/Paris"), "review");
  assert.equal(dueStage(record, "2026-11-13", "Europe/Paris"), "review");
  assert.equal(dueStage(record, "2026-11-14", "Europe/Paris"), "overdue");
  assert.equal(dueStage(record, "2026-11-21", "Europe/Paris"), "overdue");
  assert.equal(dueStage(record, "2026-11-22", "Europe/Paris"), undefined);
  // Too short for a meaningful middle.
  assert.equal(midpointDate(experiment({ reviewOn: "2026-11-03" }), "Europe/Paris"), undefined);
  assert.equal(dueStage(experiment({ reviewOn: "2026-11-03" }), "2026-11-02", "Europe/Paris"), undefined);
});

test("closed, dateless or non-experiment records are never followed up", () => {
  for (const patch of [{ status: "completed" as const, outcome: "Done" }, { status: "stopped" as const }, { reviewOn: "" }, { kind: "decision" as const }])
    assert.equal(dueStage(experiment(patch), "2026-11-11", "Europe/Paris"), undefined, JSON.stringify(patch));
  assert.equal(dueStage(undefined, "2026-11-11", "UTC"), undefined);
});

test("opt-in is required per test and per account, opt-out wins and quiet hours hold messages", () => {
  const now = at("2026-11-11");
  assert.deepEqual(planCheckin({ record: experiment(), settings: settings(), test: on, now }), { stage: "review", channels: ["email", "push"], today: "2026-11-11" });
  assert.deepEqual(planCheckin({ record: experiment(), settings: settings({ pushEnabled: false }), test: on, now })?.channels, ["email"]);
  assert.deepEqual(planCheckin({ record: experiment(), settings: settings(), test: { ...on, email: false }, now })?.channels, ["push"]);
  assert.equal(planCheckin({ record: experiment(), settings: settings({ emailEnabled: false, pushEnabled: false }), test: on, now }), undefined);
  assert.equal(planCheckin({ record: experiment(), settings: settings(), test: { email: false, push: false, optedOut: false }, now }), undefined);
  assert.equal(planCheckin({ record: experiment(), settings: settings(), test: { ...on, optedOut: true }, now }), undefined);
  // 22:00 Paris is inside the default 21:00–09:00 quiet hours; 08:00 too.
  assert.equal(planCheckin({ record: experiment(), settings: settings(), test: on, now: at("2026-11-11", 21) }), undefined);
  assert.equal(planCheckin({ record: experiment(), settings: settings(), test: on, now: at("2026-11-11", 7) }), undefined);
  assert.equal(planCheckin({ record: experiment(), settings: settings({ quietStart: 0, quietEnd: 0 }), test: on, now: at("2026-11-11", 7) })?.stage, "review");
});

test("check-in mentors are the reply author, then the chat host and team, capped at three", () => {
  assert.deepEqual(checkinMentors(experiment(), ["pieter-levels", "blake-anderson", "marc-louvion", "tim-gabe"]), ["marc-louvion", "pieter-levels", "blake-anderson"]);
  assert.deepEqual(checkinMentors({}), ["jesse-venticinque"]);
  assert.deepEqual(checkinMentors({ mentorSlug: "Bad Slug!" }, []), ["jesse-venticinque"]);
});

const mentors = [{ slug: "marc-louvion", name: "Marc Louvion" }, { slug: "pieter-levels", name: "Pieter Levels" }];
const links = checkinLinks({ productId: "prod_1", testId: "test-1", responseToken: "11111111-1111-4111-8111-111111111111", unsubscribeToken: "22222222-2222-4222-8222-222222222222", replyOrigin: experiment().replyOrigin });

test("links open the test, the exact original reply, chat and call, with tokens only in the fragment", () => {
  assert.equal(links.reply, "https://gimmethesauce.com/chat/pieter-levels?chat=chat_abc&reply=3");
  assert.equal(links.test, "https://gimmethesauce.com/workspace?product=prod_1&test=test-1");
  assert.equal(links.chat, links.test + "&discuss=chat");
  assert.equal(links.call, links.test + "&discuss=call");
  assert.equal(new URL(links.respond).search, "");
  assert.match(new URL(links.respond).hash, /^#t=1{8}-/);
  assert.match(new URL(links.unsubscribe).hash, /^#u=2{8}-/);
  assert.equal(checkinLinks({ productId: "p", testId: "t", responseToken: "x", unsubscribeToken: "y" }).reply, undefined);
});

test("email content is labeled as an AI persona, carries unsubscribe controls and leaks no private reply text", () => {
  for (const stage of ["midpoint", "review", "overdue"] as const) {
    const email = composeCheckinEmail({ stage, record: experiment(), productName: "Paywall Pro", mentors, links });
    assert.match(email.subject, /Marc Louvion’s AI mentor$/);
    for (const body of [email.text, email.html]) {
      assert.match(body, /Marc Louvion’s AI mentor/);
      assert.match(body, /AI persona/);
      assert.match(body, /hasn’t seen this test and doesn’t know your results/);
      assert.ok(body.includes("#t=11111111"), "one-tap response link");
      assert.ok(body.includes("#u=22222222"), "unsubscribe link");
      assert.ok(body.replaceAll("&amp;", "&").includes(links.stopTest), "stop this test link");
      assert.ok(body.includes("discuss=call"), "voice-call follow-up");
      assert.ok(body.includes("chat/pieter-levels?chat=chat_abc"), "original reply");
      assert.ok(!body.includes("PRIVATE ORIGINAL REPLY TEXT"), "source reply stays out of email");
      assert.ok(!/\b(worked|succeeded|proved|caused)\b/i.test(body.replace(/not proof that a change caused it/, "")), "never claims the test worked");
    }
    assert.match(email.text, /Also following this test: Pieter Levels’ AI mentor\./);
  }
  const hostile = composeCheckinEmail({ stage: "review", record: experiment({ title: '<script>alert(1)</script>', metric: '"><img src=x onerror=1>' }), productName: "<b>x</b>", mentors, links });
  assert.ok(!hostile.html.includes("<script>") && !hostile.html.includes("<img") && !hostile.html.includes("<b>x"));
});

test("push content stays short, labeled and free of baseline or reply text", () => {
  const push = composeCheckinPush({ stage: "review", record: experiment(), productName: "Paywall Pro", mentors, links, responseToken: "tok" });
  assert.equal(push.title, "Marc Louvion’s AI mentor · review day");
  assert.ok(!JSON.stringify(push).includes("3.2%") && !JSON.stringify(push).includes("PRIVATE"));
  assert.deepEqual(push.actions.map(a => a.action), ["improved", "no_change"]);
  assert.equal(push.url, links.respond);
  assert.equal(personaLabel({ slug: "x", name: "Jason Fried" }), "Jason Fried’s AI mentor");
  assert.equal(personaLabel({ slug: "x", name: "Brian Chesky" }), "Brian Chesky’s AI mentor");
  assert.equal(personaLabel({ slug: "x", name: "Apple App Review" }), "Apple App Review’s AI mentor");
});

test("a sourced principle is included only when it relates to the test, with its limit and source", () => {
  const decisions = [
    { question: "Should I hire an agency?", guidance: "Hire later.", answerBoundary: "Opinion.", sourceUrl: "https://example.com/a", sourceTitle: "Agencies" },
    { question: "Where should the renewal price sit on my paywall?", guidance: "Show the renewal price beside the trial button so paid starts reflect informed choices.", answerBoundary: "One app’s experience, not a benchmark.", sourceUrl: "https://example.com/b", sourceTitle: "Paywall pricing" },
  ];
  const principle = relevantPrinciple(decisions, experiment());
  assert.equal(principle?.sourceUrl, "https://example.com/b");
  assert.equal(relevantPrinciple(decisions, experiment({ title: "Record onboarding videos", detail: "", metric: "" })), undefined);
  const email = composeCheckinEmail({ stage: "review", record: experiment(), productName: "P", mentors, links, principle });
  assert.match(email.text, /From Marc Louvion’s sourced notes: .* Limit: One app’s experience, not a benchmark\. Source: Paywall pricing https:\/\/example\.com\/b/);
});

class MemoryStore implements CheckinStore {
  deliveries = new Map<string, { id: string; status: string; attempts: number; last: number; sentAt?: number; code?: string }>();
  removed: string[] = [];
  clock = Date.parse("2026-11-11T13:00:00Z");
  constructor(public rows: CheckinRow[], public prefs: SettingsRow, public profile: AppProfile, public email: string | null = "founder@example.com", public devices = [{ id: "d1", endpoint: "https://fcm.googleapis.com/fcm/send/abc", p256dh: "x", auth: "y" }]) {}
  async activeCheckins() { return this.rows.filter(r => !r.optedOut); }
  async settings() { return new Map([[this.prefs.userId, this.prefs]]); }
  async products() { return new Map([[this.profile.id, this.profile]]); }
  async verifiedEmail() { return this.email; }
  async pushSubscriptions() { return this.devices; }
  async pushDelivered(id: string, _ok: boolean, gone: boolean) { if (gone) { this.removed.push(id); this.devices = this.devices.filter(d => d.id !== id); } }
  async recentSends(_user: string, channel: string, since: Date) {
    return [...this.deliveries.entries()].filter(([key, d]) => key.endsWith("/" + channel) && d.status === "sent" && (d.sentAt ?? 0) >= since.getTime()).length;
  }
  // Mirrors sauce_claim_checkin_delivery: one row per key, three attempts, 30 minutes apart.
  async claim(key: DeliveryKey) {
    const id = [key.userId, key.productId, key.testId, key.reviewOn, key.stage, key.channel].join("/");
    const row = this.deliveries.get(id) ?? { id, status: "pending", attempts: 0, last: 0 };
    this.deliveries.set(id, row);
    if (!["pending", "failed", "sending"].includes(row.status) || row.attempts >= 3 || (row.last && this.clock - row.last < 30 * 60_000)) return null;
    row.status = "sending"; row.attempts++; row.last = this.clock;
    return id;
  }
  async finish(id: string, outcome: DeliveryOutcome) {
    const row = this.deliveries.get(id)!;
    row.status = outcome.status; row.code = outcome.code;
    if (outcome.status === "sent") row.sentAt = this.clock;
  }
}
const vapid = { publicKey: "", privateKey: "", subject: "mailto:checkins@example.com" };
function setup(record = experiment(), rows?: CheckinRow[]) {
  const store = new MemoryStore(rows ?? [{ userId: "u1", productId: "prod_1", testId: record.id, mentors: ["marc-louvion", "pieter-levels"], email: true, push: true, optedOut: false, responseToken: "11111111-1111-4111-8111-111111111111" }],
    { ...settings(), userId: "u1", unsubscribeToken: "22222222-2222-4222-8222-222222222222" },
    { id: "prod_1", name: "Paywall Pro", description: "", memories: [record] } as unknown as AppProfile);
  const sent: { channel: string; to?: string; key?: string; subject?: string }[] = [];
  const options = (patch: Partial<Parameters<typeof dispatchCheckins>[0]> = {}) => ({
    store, now: new Date(store.clock), email: { apiKey: "test", from: "Sauce <checkins@example.com>" }, vapid,
    mentor: (slug: string) => mentors.find(m => m.slug === slug), decisions: () => [],
    sendEmail: async (message: { to: string; idempotencyKey: string; subject: string }) => { sent.push({ channel: "email", to: message.to, key: message.idempotencyKey, subject: message.subject }); return { ok: true as const }; },
    sendPush: async () => { sent.push({ channel: "push" }); return { ok: true as const }; },
    ...patch,
  });
  return { store, sent, options };
}

test("each stage is delivered once per channel even when the cron runs again", async () => {
  const { store, sent, options } = setup();
  const first = await dispatchCheckins(options());
  assert.deepEqual([first.sent, first.due], [2, 1]);
  assert.equal(sent.filter(s => s.channel === "email").length, 1);
  assert.match(sent[0].subject!, /^Review day:/);
  assert.match(sent[0].key!, /^sauce-checkin-u1\/prod_1\/test-1\/2026-11-11\/review\/email$/);
  store.clock += 3600_000;
  const second = await dispatchCheckins(options({ now: new Date(store.clock) }));
  assert.equal(second.sent, 0);
  assert.equal(second.claimedElsewhere, 2);
  assert.equal(sent.length, 2);
  // Summaries are numeric only, safe for logs.
  assert.ok(Object.values(second).every(v => typeof v === "number"));
});

test("transient failures retry at most three times, 30+ minutes apart; permanent failures stop", async () => {
  const { store, options } = setup();
  let calls = 0;
  const failing = options({ sendEmail: async () => { calls++; return { ok: false as const, retry: true, code: "email_503" }; }, vapid: null });
  for (let run = 0; run < 6; run++) { await dispatchCheckins({ ...failing, now: new Date(store.clock) }); store.clock += 20 * 60_000; }
  assert.equal(calls, 3);
  const row = [...store.deliveries.values()].find(d => d.id.endsWith("/email"))!;
  assert.deepEqual([row.status, row.attempts, row.code], ["failed", 3, "email_503"]);

  const permanent = setup();
  let tries = 0;
  const opts = permanent.options({ sendEmail: async () => { tries++; return { ok: false as const, retry: false, code: "email_422" }; }, vapid: null });
  await dispatchCheckins(opts);
  permanent.store.clock += 3600_000;
  await dispatchCheckins({ ...opts, now: new Date(permanent.store.clock) });
  assert.equal(tries, 1);
});

test("unverified email is skipped, expired devices are removed and the daily cap defers extra tests", async () => {
  const unverified = setup();
  unverified.store.email = null;
  const result = await dispatchCheckins(unverified.options({ vapid: null }));
  assert.equal(result.sent, 0);
  assert.equal([...unverified.store.deliveries.values()][0].code, "email_unverified");

  const gone = setup();
  await dispatchCheckins(gone.options({ email: null, sendPush: async () => ({ ok: false as const, gone: true, retry: false, code: "push_410" }) }));
  assert.deepEqual(gone.store.removed, ["d1"]);

  const records = [1, 2, 3].map(n => experiment({ id: `t${n}` }));
  const many = setup(records[0], records.map(r => ({ userId: "u1", productId: "prod_1", testId: r.id, mentors: ["marc-louvion"], email: true, push: false, optedOut: false, responseToken: "11111111-1111-4111-8111-111111111111" })));
  (many.store.profile as { memories: AppMemory[] }).memories = records;
  const capped = await dispatchCheckins(many.options({ vapid: null }));
  assert.deepEqual([capped.sent, capped.deferred], [2, 1]);
});

test("opted-out tests, unknown mentors and missing records send nothing", async () => {
  const stopped = setup(experiment(), [{ userId: "u1", productId: "prod_1", testId: "test-1", mentors: ["marc-louvion"], email: true, push: true, optedOut: true, responseToken: "t" }]);
  assert.equal((await dispatchCheckins(stopped.options())).sent, 0);
  const removedPersona = setup(experiment(), [{ userId: "u1", productId: "prod_1", testId: "test-1", mentors: ["removed-persona"], email: true, push: true, optedOut: false, responseToken: "t" }]);
  assert.equal((await dispatchCheckins(removedPersona.options())).sent, 0);
  const missing = setup(experiment(), [{ userId: "u1", productId: "prod_1", testId: "deleted", mentors: ["marc-louvion"], email: true, push: true, optedOut: false, responseToken: "t" }]);
  assert.equal((await dispatchCheckins(missing.options())).sent, 0);
});

test("web push payloads decrypt with the subscriber's keys (RFC 8291) and VAPID signs for the push origin", () => {
  const receiver = createECDH("prime256v1"); receiver.generateKeys();
  const authSecret = randomBytes(16);
  const keys = { p256dh: receiver.getPublicKey().toString("base64url"), auth: authSecret.toString("base64url") };
  const message = Buffer.from(JSON.stringify({ title: "Marc Louvion’s AI mentor · review day" }));
  const body = encryptPushPayload(message, keys);
  const salt = body.subarray(0, 16), idlen = body[20], senderPublic = body.subarray(21, 21 + idlen), cipher = body.subarray(21 + idlen);
  assert.equal(body.readUInt32BE(16), 4096);
  const hmac = (k: Buffer, d: Buffer) => createHmac("sha256", k).update(d).digest();
  const ikm = hmac(hmac(authSecret, receiver.computeSecret(senderPublic)), Buffer.concat([Buffer.from("WebPush: info\0"), receiver.getPublicKey(), senderPublic, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const decipher = createDecipheriv("aes-128-gcm", hmac(prk, Buffer.from("Content-Encoding: aes128gcm\0\x01")).subarray(0, 16), hmac(prk, Buffer.from("Content-Encoding: nonce\0\x01")).subarray(0, 12));
  decipher.setAuthTag(cipher.subarray(cipher.length - 16));
  const plain = Buffer.concat([decipher.update(cipher.subarray(0, cipher.length - 16)), decipher.final()]);
  assert.equal(plain[plain.length - 1], 2);
  assert.deepEqual(plain.subarray(0, -1), message);

  const server = createECDH("prime256v1"); server.generateKeys();
  const config = { publicKey: server.getPublicKey().toString("base64url"), privateKey: server.getPrivateKey().toString("base64url"), subject: "mailto:checkins@example.com" };
  const header = vapidAuthorization("https://fcm.googleapis.com/fcm/send/abc", config, Date.parse("2026-11-11T00:00:00Z"));
  const [, jwt, k] = /^vapid t=([^,]+), k=(.+)$/.exec(header)!;
  assert.equal(k, config.publicKey);
  const [h, p, s] = jwt.split(".");
  assert.deepEqual(JSON.parse(Buffer.from(p, "base64url").toString()), { aud: "https://fcm.googleapis.com", exp: Date.parse("2026-11-11T12:00:00Z") / 1000, sub: "mailto:checkins@example.com" });
  const pub = Buffer.from(config.publicKey, "base64url");
  const key = createPublicKey({ key: { kty: "EC", crv: "P-256", x: pub.subarray(1, 33).toString("base64url"), y: pub.subarray(33).toString("base64url") }, format: "jwk" });
  assert.ok(verify("sha256", Buffer.from(`${h}.${p}`), { key, dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url")));
});

test("push only goes to browser vendors' push services, and expired subscriptions are reported", async () => {
  assert.equal(allowedPushEndpoint("https://fcm.googleapis.com/fcm/send/x"), true);
  assert.equal(allowedPushEndpoint("https://web.push.apple.com/abc"), true);
  assert.equal(allowedPushEndpoint("https://updates.push.services.mozilla.com/wpush/v2/x"), true);
  for (const bad of ["http://fcm.googleapis.com/x", "https://evil.example/fcm.googleapis.com", "https://fcm.googleapis.com:8443/x", "https://169.254.169.254/latest", "https://user@fcm.googleapis.com/x"])
    assert.equal(allowedPushEndpoint(bad), false, bad);
  assert.throws(() => cleanPushSubscription({ endpoint: "https://evil.example/x", keys: { p256dh: "a".repeat(87), auth: "b".repeat(22) } }));
  const receiver = createECDH("prime256v1"); receiver.generateKeys();
  const sub = { endpoint: "https://fcm.googleapis.com/fcm/send/x", p256dh: receiver.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") };
  assert.deepEqual(cleanPushSubscription({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }), sub);
  const server = createECDH("prime256v1"); server.generateKeys();
  const config = { publicKey: server.getPublicKey().toString("base64url"), privateKey: server.getPrivateKey().toString("base64url"), subject: "mailto:x@example.com" };
  let seen: Headers | undefined;
  const ok = await sendWebPush(sub, { title: "t" }, config, (async (_url: string, init: RequestInit) => { seen = new Headers(init.headers); return new Response(null, { status: 201 }); }) as typeof fetch);
  assert.deepEqual(ok, { ok: true });
  assert.equal(seen?.get("content-encoding"), "aes128gcm");
  assert.match(seen?.get("authorization") || "", /^vapid t=/);
  const gone = await sendWebPush(sub, { title: "t" }, config, (async () => new Response(null, { status: 410 })) as typeof fetch);
  assert.deepEqual(gone, { ok: false, gone: true, retry: false, code: "push_410" });
});

test("emails use provider idempotency and RFC 8058 one-click unsubscribe headers", async () => {
  let body: Record<string, unknown> = {}, headers = new Headers();
  const fake = (async (_url: string, init: RequestInit) => { headers = new Headers(init.headers); body = JSON.parse(String(init.body)); return new Response("{}", { status: 200 }); }) as typeof fetch;
  const result = await sendCheckinEmail({ to: "a@example.com", subject: "s", text: "t", html: "h", oneClickUnsubscribe: links.oneClickUnsubscribe, idempotencyKey: "sauce-checkin-1" }, { apiKey: "k", from: "Sauce <c@example.com>" }, fake);
  assert.deepEqual(result, { ok: true });
  assert.equal(headers.get("idempotency-key"), "sauce-checkin-1");
  assert.deepEqual(body.headers, { "List-Unsubscribe": `<${links.oneClickUnsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" });
  const limited = await sendCheckinEmail({ to: "a@example.com", subject: "s", text: "t", html: "h", oneClickUnsubscribe: "u", idempotencyKey: "k" }, { apiKey: "k", from: "c@example.com" }, (async () => new Response("{}", { status: 429 })) as typeof fetch);
  assert.deepEqual(limited, { ok: false, retry: true, code: "email_429" });
});

test("a chat opened from a check-in keeps only a validated test link", () => {
  assert.deepEqual(cleanCheckInLink({ productId: "prod_1", testId: "test-1", extra: "x" }), { productId: "prod_1", testId: "test-1" });
  assert.equal(cleanCheckInLink({ productId: "../x", testId: "t" }), undefined);
  assert.equal(cleanCheckInLink(null), undefined);
});

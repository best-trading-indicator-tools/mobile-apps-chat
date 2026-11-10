import { createCipheriv, createECDH, createHmac, createPrivateKey, randomBytes, sign, type ECDH } from "node:crypto";

export type PushSubscriptionKeys = { endpoint: string; p256dh: string; auth: string };
export type VapidConfig = { publicKey: string; privateKey: string; subject: string };

/** Only the browser vendors' push services may receive server requests; anything else would be an open relay. */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^android\.googleapis\.com$/,
  /^updates\.push\.services\.mozilla\.com$/,
  /^web\.push\.apple\.com$/,
  /^[a-z0-9-]+\.push\.apple\.com$/,
  /^[a-z0-9-]+\.notify\.windows\.com$/,
];
export function allowedPushEndpoint(value: unknown): value is string {
  if (typeof value !== "string" || value.length > 1000) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && !url.password && PUSH_HOSTS.some((host) => host.test(url.hostname));
  } catch {
    return false;
  }
}
export function cleanPushSubscription(raw: unknown): PushSubscriptionKeys {
  const value = raw as { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } | null;
  const p256dh = value?.keys?.p256dh, auth = value?.keys?.auth;
  if (!allowedPushEndpoint(value?.endpoint) || typeof p256dh !== "string" || !/^[A-Za-z0-9_-]{80,100}$/.test(p256dh)
    || typeof auth !== "string" || !/^[A-Za-z0-9_-]{16,32}$/.test(auth)
    || Buffer.from(p256dh, "base64url").length !== 65 || Buffer.from(auth, "base64url").length !== 16)
    throw new Error("This browser returned an unsupported notification subscription.");
  return { endpoint: value!.endpoint as string, p256dh, auth };
}

export function vapidConfig(env: Record<string, string | undefined> = process.env): VapidConfig | null {
  const publicKey = env.VAPID_PUBLIC_KEY, privateKey = env.VAPID_PRIVATE_KEY, subject = env.VAPID_SUBJECT;
  if (!publicKey || !privateKey || !subject || !/^(mailto:|https:\/\/)/.test(subject)) return null;
  if (Buffer.from(publicKey, "base64url").length !== 65 || Buffer.from(privateKey, "base64url").length !== 32) return null;
  return { publicKey, privateKey, subject };
}

const hmac = (key: Buffer, data: Buffer) => createHmac("sha256", key).update(data).digest();

/** RFC 8291 (aes128gcm) payload encryption for one subscription. Exposed for tests. */
export function encryptPushPayload(payload: Buffer, keys: { p256dh: string; auth: string }, salt = randomBytes(16), sender?: ECDH) {
  if (!sender) { sender = createECDH("prime256v1"); sender.generateKeys(); }
  const receiverPublic = Buffer.from(keys.p256dh, "base64url"), authSecret = Buffer.from(keys.auth, "base64url");
  const senderPublic = sender.getPublicKey();
  const shared = sender.computeSecret(receiverPublic);
  const prkKey = hmac(authSecret, shared);
  const ikm = hmac(prkKey, Buffer.concat([Buffer.from("WebPush: info\0"), receiverPublic, senderPublic, Buffer.from([1])]));
  const prk = hmac(salt, ikm);
  const cek = hmac(prk, Buffer.concat([Buffer.from("Content-Encoding: aes128gcm\0"), Buffer.from([1])])).subarray(0, 16);
  const nonce = hmac(prk, Buffer.concat([Buffer.from("Content-Encoding: nonce\0"), Buffer.from([1])])).subarray(0, 12);
  const cipher = createCipheriv("aes-128-gcm", cek, nonce);
  // A single record: payload followed by the 0x02 last-record delimiter.
  const body = Buffer.concat([cipher.update(Buffer.concat([payload, Buffer.from([2])])), cipher.final(), cipher.getAuthTag()]);
  const header = Buffer.alloc(21);
  salt.copy(header, 0);
  header.writeUInt32BE(4096, 16);
  header.writeUInt8(senderPublic.length, 20);
  return Buffer.concat([header, senderPublic, body]);
}

/** RFC 8292 VAPID authorization for the push service's origin. */
export function vapidAuthorization(endpoint: string, vapid: VapidConfig, now = Date.now()) {
  const pub = Buffer.from(vapid.publicKey, "base64url");
  const key = createPrivateKey({
    key: { kty: "EC", crv: "P-256", d: vapid.privateKey, x: pub.subarray(1, 33).toString("base64url"), y: pub.subarray(33, 65).toString("base64url") },
    format: "jwk",
  });
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const unsigned = `${part({ typ: "JWT", alg: "ES256" })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: vapid.subject })}`;
  const signature = sign("sha256", Buffer.from(unsigned), { key, dsaEncoding: "ieee-p1363" }).toString("base64url");
  return `vapid t=${unsigned}.${signature}, k=${vapid.publicKey}`;
}

export type PushResult = { ok: true } | { ok: false; gone: boolean; retry: boolean; code: string };
export async function sendWebPush(subscription: PushSubscriptionKeys, payload: object, vapid: VapidConfig, fetcher: typeof fetch = fetch): Promise<PushResult> {
  if (!allowedPushEndpoint(subscription.endpoint)) return { ok: false, gone: true, retry: false, code: "push_endpoint" };
  const body = Buffer.from(JSON.stringify(payload));
  if (body.length > 3000) return { ok: false, gone: false, retry: false, code: "push_too_large" };
  try {
    const response = await fetcher(subscription.endpoint, {
      method: "POST",
      headers: {
        Authorization: vapidAuthorization(subscription.endpoint, vapid),
        "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream",
        TTL: String(20 * 3600),
        Urgency: "normal",
        Topic: "sauce-checkin",
      },
      body: new Uint8Array(encryptPushPayload(body, subscription)),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { ok: true };
    const gone = response.status === 404 || response.status === 410;
    return { ok: false, gone, retry: response.status === 429 || response.status >= 500, code: `push_${response.status}` };
  } catch {
    return { ok: false, gone: false, retry: true, code: "push_network" };
  }
}

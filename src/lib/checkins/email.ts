/** Resend over its REST API: no SDK, one request per message, provider-side idempotency for 24 hours. */
export type EmailConfig = { apiKey: string; from: string; replyTo?: string };
export type EmailResult = { ok: true } | { ok: false; retry: boolean; code: string };

export function emailConfig(env: Record<string, string | undefined> = process.env): EmailConfig | null {
  const apiKey = env.RESEND_API_KEY, from = env.CHECKIN_EMAIL_FROM;
  if (!apiKey || !from || !/<?[^\s@<>]+@[^\s@<>]+>?$/.test(from)) return null;
  return { apiKey, from, ...(env.CHECKIN_EMAIL_REPLY_TO ? { replyTo: env.CHECKIN_EMAIL_REPLY_TO } : {}) };
}

export async function sendCheckinEmail(
  message: { to: string; subject: string; text: string; html: string; oneClickUnsubscribe: string; idempotencyKey: string },
  config: EmailConfig,
  fetcher: typeof fetch = fetch,
): Promise<EmailResult> {
  try {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        // A retried delivery row reuses its ID, so a send that succeeded before a crash is not repeated.
        "Idempotency-Key": message.idempotencyKey,
      },
      body: JSON.stringify({
        from: config.from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: message.html,
        ...(config.replyTo ? { reply_to: config.replyTo } : {}),
        // RFC 8058 one-click unsubscribe for mailbox providers' own unsubscribe button.
        headers: { "List-Unsubscribe": `<${message.oneClickUnsubscribe}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
        tags: [{ name: "category", value: "mentor_checkin" }],
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return { ok: true };
    return { ok: false, retry: response.status === 429 || response.status >= 500, code: `email_${response.status}` };
  } catch {
    return { ok: false, retry: true, code: "email_network" };
  }
}

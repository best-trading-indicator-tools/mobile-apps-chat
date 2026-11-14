import 'server-only';

export type StripeObject = Record<string, unknown> & { id: string };
export type StripeList<T> = { data: T[]; has_more: boolean };
export type StripeRequest = <T>(path: string, fields?: Record<string, string>, idempotencyKey?: string) => Promise<T>;
/** automaticTax: Stripe Tax adds VAT on top of the rate. Turn it on only after Tax is active in the same Stripe account. */
export type BillingConfig = { key: string; account: string; live: boolean; approvalSecret: string; origin: string; portalUrl: string; automaticTax?: boolean };

export function billingConfig(): BillingConfig | null {
  const key = process.env.STRIPE_SPONSOR_SECRET_KEY || '';
  const live = process.env.SPONSOR_BILLING_MODE === 'live';
  const account = process.env.STRIPE_SPONSOR_ACCOUNT_ID || '';
  const approvalSecret = process.env.SPONSOR_APPROVAL_SECRET || '';
  if (!key || !account || !approvalSecret) return null;
  if (!new RegExp(`^(sk|rk)_${live ? 'live' : 'test'}_`).test(key) || !/^acct_[A-Za-z0-9]+$/.test(account) || approvalSecret.length < 32) throw new Error('Sponsor billing configuration is invalid.');
  const origin = process.env.SPONSOR_SITE_ORIGIN || 'https://gimmethesauce.com';
  if (origin !== 'https://gimmethesauce.com' && !/^http:\/\/localhost:\d+$/.test(origin)) throw new Error('Invalid sponsor site origin.');
  if (live && origin !== 'https://gimmethesauce.com') throw new Error('Live billing requires the production domain.');
  const portalUrl = process.env.STRIPE_SPONSOR_PORTAL_URL || '';
  if (!/^https:\/\/billing\.stripe\.com\/p\/login\/[A-Za-z0-9_]+$/.test(portalUrl) || (live && portalUrl.includes('/test_'))) throw new Error('Sponsor billing portal is not configured.');
  const automaticTax = process.env.STRIPE_SPONSOR_AUTOMATIC_TAX === 'on';
  return { key, account, live, approvalSecret, origin, portalUrl, automaticTax };
}

/** Fixed Stripe API version; credentials and upstream error payloads never reach the browser. */
export function stripeRequest(config: BillingConfig, request: typeof fetch = fetch): StripeRequest {
  return async <T>(path: string, fields?: Record<string, string>, idempotencyKey?: string): Promise<T> => {
    if (!/^\/[a-z_]+(?:\/[A-Za-z0-9_]+)*(?:\?.*)?$/.test(path)) throw new Error('Invalid billing request.');
    const response = await request(`https://api.stripe.com/v1${path}`, {
      method: fields ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout(20_000),
      headers: { Authorization: `Bearer ${config.key}`, 'Stripe-Version': '2024-06-20', ...(fields ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}), ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
      ...(fields ? { body: new URLSearchParams(fields) } : {}),
    });
    if (!response.ok) throw new Error('Stripe is temporarily unavailable. Please retry or contact Dave.');
    return await response.json() as T;
  };
}

export async function allStripe<T extends { id: string }>(api: StripeRequest, path: string): Promise<T[]> {
  const result: T[] = [];
  const seen = new Set<string>();
  let cursor = '';
  for (let page = 0; page < 100; page++) {
    const list = await api<StripeList<T>>(`${path}${path.includes('?') ? '&' : '?'}limit=100${cursor ? `&starting_after=${encodeURIComponent(cursor)}` : ''}`);
    if (!Array.isArray(list.data) || typeof list.has_more !== 'boolean') throw new Error('Incomplete billing data.');
    for (const item of list.data) if (!seen.has(item.id)) { seen.add(item.id); result.push(item); }
    if (!list.has_more) return result;
    const next = list.data.at(-1)?.id;
    if (!next || next === cursor) throw new Error('Incomplete billing data.');
    cursor = next;
  }
  throw new Error('Billing history needs reconciliation. Contact Dave for a current quote.');
}

export async function assertBillingReady(api: StripeRequest, config: BillingConfig): Promise<void> {
  const account = await api<{ id: string; charges_enabled: boolean }>('/account');
  if (account.id !== config.account || (config.live && !account.charges_enabled)) throw new Error('Live payments are not available yet.');
}

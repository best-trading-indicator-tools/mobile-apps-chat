# Advertiser reporting

Dashboard: `/advertise/dashboard`. Owner admin: `daveatt.attias@gmail.com` (seeded by the initial migration). Advertisers use Supabase email magic links or the six-digit code in the same email. Sessions use HttpOnly cookies; no tokens are stored in local storage. Email is sent through Resend SMTP from `login@mail.gimmethesauce.com` using a verified sending subdomain. A verified paid sponsorship checkout automatically authorizes its checkout email. Owners can also grant teammates access. Revoking membership immediately removes database access and is preserved across webhook retries and Stripe syncs.

## Operations

1. Sign in to the dashboard as the owner.
2. **Sync from Stripe** imports existing sponsor products and verified paid invoices and backfills access from completed, verified paid sponsorship checkouts. It does not create subscriptions, charge customers or approve copy.
3. Paying advertisers use their checkout email at the public dashboard URL. To add a teammate, explicitly choose the existing company under **Access & settings** and save their email. A new manual account is separate; matching website domains never implies account ownership. Granting access does not send an invitation email.
4. Continue approving creative with `scripts/sponsor-campaign.mts`; Stripe remains the authority for approval and paid entitlement. Sync the dashboard after campaign changes. Campaign cards show their last-sync time, not a live billing-status guarantee.
5. Advertisers can select their account/date range, review performance, export daily CSV data and open the existing Stripe billing portal. Billing refreshes when a report loads. A refresh failure is disclosed and the last successful invoice data is retained.

## Measurement

- Website impressions: at least 50% of the card visible for one continuous second while the document is visible. Listing an eligible ad does not count as an impression. House/example placements are excluded.
- Signed placement IDs deduplicate impressions and clicks independently. Repeat clicks on one placement count once. Counts are not unique visitors. Basic crawler/prefetch filtering applies to redirects; this is not a certified invalid-traffic detection system.
- Website CTR uses website clicks / website impressions. Assistant deliveries are separate and never treated as confirmed views. Signed assistant links expire after 30 days; website links after one day. An expired link returns an explanation instead of redirecting.
- Effective CPC uses allocated spend / (website clicks + assistant clicks), and is not the billing rate. No clicks or impressions means the associated ratio is unavailable, not zero.
- Spend comes from verified live USD Stripe invoice payments for Sauce sponsorship subscriptions. Net charge refunds/disputes are reflected at the next successful sync. Net paid amounts are allocated proportionally across the invoice's subscription service period in UTC. Proration-only or paginated invoice-line cases are not imported automatically and need reconciliation; no estimated invoice is invented. Taxes/discounts included in the net invoice payment are part of this spend measure. No historical impressions are backfilled.
- Advertiser destination URLs retain their supplied tracking parameters exactly. The platform does not collect advertiser website conversions. No chat messages, API keys, raw IP addresses, browsing identifiers or user conversation IDs are stored in the reporting database.
- Public MCP and portable skill tools cannot read private reports or administer accounts. Their capability policy documents the reporting boundary. Reporting outages fail open for sponsor display, so outages can undercount; they must never block mentor answers or redirect users to arbitrary supplied URLs.

## Backend

Apply migrations in `supabase/migrations/` in order. All reporting tables have RLS; authenticated users have read-only access to permitted accounts/campaigns/invoices. Raw events are server-only. A security-definer reporting function validates account access before returning daily aggregates. No anonymous reads or public writes are granted. The application uses its service credential only for trusted tracking writes, administrator mutations and verified Stripe imports.

Server-only Vercel variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, plus the existing sponsor Stripe configuration. Supabase management tokens and Resend SMTP credentials are not runtime application variables and must never be committed. Resend SMTP is configured in Supabase, not the dashboard frontend.

## Authentication email design

`supabase/templates/advertiser-sign-in.html` is the shared source for first-time signup and subsequent magic-link emails. It uses the public PNG logo, a 560px responsive table layout, inline styles, a sign-in button and selectable one-time code. Essential content works without images or the optional mobile stylesheet. Keep `{{ .ConfirmationURL }}` and `{{ .Token }}` intact. The stated 10-minute expiry must agree with Supabase's `mailer_otp_exp` setting.

To check hosted templates, set `SUPABASE_ACCESS_TOKEN` privately and run `node scripts/sync-advertiser-email.mjs --check`. Publish with `--apply`; the script updates only the two templates and subjects, then reads them back to verify. These emails are deployed in Supabase independently of the website. Review a locally rendered copy with a dummy code and URL at desktop/mobile widths before publishing. The template does not change Gmail's sender avatar; that is managed by the mailbox provider separately. Website, MCP and portable-skill reporting permissions are unaffected.

Validation: focused tracking/report math tests, existing sponsor and integration tests, TypeScript, lint, production build, live transactional database authorization tests (rolled back), and browser login/layout checks. Re-run database isolation tests when changing policies or aggregation functions. At high traffic volume, partition/archive raw events and move aggregation to scheduled rollups before allowing unbounded growth.

## Paid checkout access

Apply `202611020001_paid_advertiser_access.sql`. Billing accounts are uniquely keyed by Stripe customer ID, not the unverified website entered at checkout. Existing unambiguous customer bindings are retained; any ambiguous legacy accounts require owner reconciliation. The migration allows separate customers to advertise the same domain without sharing reports.

The live Stripe destination is `/api/sponsorship/webhook`, with server-only `STRIPE_SPONSOR_WEBHOOK_SECRET`. Subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `invoice.paid`, `product.created`, `product.updated`, `customer.subscription.updated` and `customer.subscription.deleted`. Only the same Stripe account and live environment are processed. Raw-body HMAC verification allows a five-minute timestamp tolerance. Payload data provides only object IDs; the server re-fetches current records using the pinned Stripe API version.

Provisioning requires a completed paid subscription checkout in the Sauce program, matching subscription/customer/invoice/payment identities, a positive successful payment, and no full refund or dispute. Free, unpaid, manual out-of-band, unrelated and sandbox payments grant no access. The email comes from the Checkout snapshot; later edits of Stripe Customer.email never silently grant someone access. Supabase still verifies mailbox possession before opening a session. No session is issued by the payment callback, and no buyer email is returned from it.

The success page runs the same fulfillment routine as a fallback if webhook delivery is delayed. One database transaction upserts the customer account and campaign, then inserts membership without overwriting revocations. Retries are safe; a pending placeholder cannot overwrite approved creative. Direct bookings appear immediately as pending using the stable subscription campaign ID. Creative approval updates that same campaign through product events or the next report refresh. Billing refresh imports invoices on the next report load. Failed webhook processing returns HTTP 500 for Stripe retries.

Cancellation does not erase access to historical reports. Live ad eligibility still follows the existing approval/payment/refund checks. Owner revocations use a timestamp rather than deleting the membership; only an explicit owner grant clears it. Recovery/backfill is available through the owner Stripe sync. At large checkout volumes move backfill into a paginated job; do not scan the billing ledger on public login attempts.

Run `tests/advertiser-provisioning.test.ts` for payment and signature boundaries and `tests/advertiser-paid-access.sql` against the migrated database for atomicity, repeat delivery, same-domain isolation, revocation and service-only RPC access. The SQL fixtures are wrapped in a rollback. MCP and portable skill tools retain no access to this private workflow.

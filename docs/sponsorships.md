# Sponsorship billing and placements

`/advertise` is linked from the homepage, footer, sidebar and in-chat house card.
Every “Request a slot” CTA opens a Stripe subscription checkout directly. Stripe
collects the advertiser's email, website and payment details. Billing starts at
purchase; the page and checkout disclose that creative is reviewed afterwards.
After verified payment, the confirmation page offers a prefilled email to
`daveatt.attias@gmail.com` with the subscription reference and requested creative.
Payment alone never publishes unreviewed content. No email is sent automatically.
Legacy private pre-approved checkout links remain supported.

## Pricing and authoritative state

The approved rate is US$399/month plus US$200 for each distinct advertiser whose
first payment succeeded, with no business cap. Renewals, free invoices, unpaid
invoices, manual out-of-band payments and sandbox payments do not raise the live
rate. A distinct advertiser is its website hostname entered at checkout (or approved for a legacy campaign), lowercased without
`www.`; multiple domains for one company must be reconciled by the owner before
approval. Historical paid advertisers still count after cancellation or refund.

Stripe is the durable ledger. The backend paginates paid invoices, reads the
invoice's subscription metadata snapshot and verifies its PaymentIntent succeeded.
Only the `gimmethesauce-v1` program counts. Direct purchases resolve their completed Checkout Session by subscription and use its frozen website field for deduplication, so payment raises the price before creative approval. Invalid website input falls back to the Stripe Customer ID until operator reconciliation. No browser callback, success URL or
visit increments the price. Pricing and ad eligibility read current Stripe state;
the separate advertiser dashboard uses Supabase and a signed Stripe webhook to
grant verified buyers access. Incomplete billing data fails closed.
At more than 10,000 records per list, reconcile/migrate the ledger before scaling.

Checkout recalculates and validates the displayed rate. Public CTAs without a displayed quote use the current server rate, which Stripe shows before payment. A changed rate requires
the advertiser to refresh and confirm. Open checkouts hold their price for 45–60
minutes; concurrent customers can finish previously opened quotes at the same
rate. The public page discloses this. Existing customer subscriptions are never
repriced. Cancelling and rejoining uses the then-current rate.

Private checkout retries reuse an open matching checkout and expire stale quotes
before replacing them. Concurrent private creation shares an idempotency key,
including across time/price boundaries; parameter conflicts fail closed. The
private flow blocks another checkout for an active, incomplete, past-due or unpaid
program subscription. Public retries use a browser request UUID, rate and time
bucket as their Stripe idempotency key; earlier public quotes expire naturally.
Stripe's one-subscription protection is enabled for live checkout and directs
recognized existing subscribers to billing management.

## Server configuration

Set these only on the server, never as NEXT_PUBLIC variables or in Git:

- STRIPE_SPONSOR_SECRET_KEY: restricted live or sandbox API key
- STRIPE_SPONSOR_ACCOUNT_ID: exact matching Stripe account ID
- SPONSOR_BILLING_MODE: live or test
- SPONSOR_APPROVAL_SECRET: random secret of at least 32 characters
- SPONSOR_SITE_ORIGIN: https://gimmethesauce.com (localhost allowed only in test)
- STRIPE_SPONSOR_PORTAL_URL: matching live/test Stripe email-login portal link
- STRIPE_SPONSOR_WEBHOOK_SECRET: signing secret for the advertiser-access event destination
- STRIPE_SPONSOR_AUTOMATIC_TAX: `on` turns on Stripe Tax for new checkouts once VAT is due (see below); unset while under the VAT franchise

Restricted permissions: Accounts, Charges and Refunds, Invoices, Payment Intents,
Subscriptions: read. Checkout Sessions, Customers, Products, Prices: write.
No payout, transfer, refund-write or subscription-write access is needed.
Stripe API version is pinned to 2024-06-20. The backend verifies the account ID and
live charge capability before quoting. Missing configuration keeps enquiries
available but disables checkout. Test campaigns never enter the public rotation.

The portal allows invoice history, billing details/payment methods and cancellation
at the end of the billing period. Plan switching and quantity changes are disabled.

## VAT (Stripe Tax)

The seller is a French micro-entrepreneur under the VAT franchise (art. 293 B du CGI),
confirmed November 14, 2026. No VAT is charged, so `STRIPE_SPONSOR_AUTOMATIC_TAX` stays off.

Every checkout still requires a billing address and offers a VAT ID field: French invoices
must name the buyer and their address, and an EU business buyer's VAT ID is needed for the
DES filing. An existing customer takes the name and address entered at checkout. Every
Stripe invoice needs the French legal mentions in the default footer (Settings → Invoices):
"EI" with the owner's name, SIREN, address, "TVA non applicable, art. 293 B du CGI",
payment terms, late-payment penalties and the 40 € recovery fee.

Once revenue crosses the VAT franchise ceiling, VAT becomes due. Then, in this order, or new
checkouts will fail:

1. In the same Stripe account, open Settings → Tax: set the head office address, the
   default tax behavior (exclusive) and the default product tax code, and add the France
   registration. Replace the art. 293 B footer line with the VAT number.
2. Open one sandbox checkout with the switch on to confirm the restricted key is accepted,
   then set `STRIPE_SPONSOR_AUTOMATIC_TAX=on` in Vercel production and redeploy.

With the switch on, both flows enable `automatic_tax` with a tax-exclusive rate: Stripe adds
VAT on top wherever the account has a registration and applies reverse charge to EU
businesses with a valid VAT ID. The rate ladder, entitlement checks and the advertiser count
ignore tax. The `/advertise` page shows "Plus VAT where applicable" only while the switch is
on. Advertiser reporting spend uses the net invoice payment, so it includes any VAT collected.

Existing subscriptions are not changed; only checkouts opened after the switch carry tax.
Turning the switch off again stops new checkouts from adding tax.

## Approve a campaign (owner only)

Load the appropriate environment securely, then run:

```sh
node --conditions=react-server --import tsx scripts/sponsor-campaign.mts approve /private/path/campaign.json
node --conditions=react-server --import tsx scripts/sponsor-campaign.mts link prod_CAMPAIGN_ID
node --conditions=react-server --import tsx scripts/sponsor-campaign.mts pause prod_CAMPAIGN_ID
```

Campaign JSON: brand, email, headline, description, HTTPS url and optional HTTPS
logo. For a direct paid booking, include `subscription: "sub_..."` from the
payment confirmation or Stripe dashboard. Approval verifies the paid direct
subscription and matching website, binds the creative to its existing customer,
and does not create a second subscription or another payment link. Limits are 70/100/220 characters for brand/headline/description. The command
creates or reuses one Stripe Customer and Product per hostname for private pre-approved bookings; direct paid creative uses a Product tied to the paid subscription and stores approved
creative in Product metadata. Share the private checkout link only with that
advertiser; it is a bearer approval link and expires in seven days. Rotating the
approval secret invalidates all outstanding approval links.

`pause` suppresses the placement but does not cancel or refund billing. Handle
that customer's billing separately in Stripe. No workflow silently refunds money.

## Paid placement eligibility

Ads appear only for approved, active campaigns with an active subscription,
unexpired paid period, a genuinely paid latest invoice and a successful charge
without refunds or disputes. Cancellation scheduled for period-end remains active
through that paid period. Immediate cancellation, non-payment, refund, dispute or
manual campaign pause removes eligibility. Responses may be cached for 30 seconds.
If Stripe is unavailable, paid placements are suppressed.

The completion page verifies payment and eligibility with Stripe. It does not
activate ads itself. Public endpoints return approved creative only, never billing
PII, API keys, customer records or chat content. External advertiser logos load in
the browser with no referrer; normal image requests still disclose the viewer's
IP to that image host. There are no advertiser tracking scripts. Sauce's own cookieless
Vercel Web Analytics counts `Sponsor Shown` and `Sponsor Click` events by brand, plus
`Sponsor Checkout` starts. These are aggregate counts, not per-person tracking.

## Chat placement frequency

`ChatSponsorPlacement` is UI separate from saved messages and AI requests. It
never changes a prompt or sends chat data to an advertiser. Only new completed
rounds observed since the component mounted count. Existing saved history is a
baseline. All replies to one user question must complete; three mentors count
as one round. Errors, stopped replies, empty replies and streaming rounds don't
qualify.

- First invitation after six new completed rounds, counted across chats.
- Later placements require at least ten more rounds and twenty minutes.
- At most two placements in a rolling 24-hour window per browser.
- A particular brand at most once in that window; with only the house campaign,
  this means at most one invitation per 24 hours.
- Dismissible, disappears when the next round begins, and does not force scroll.

The browser-local ledger stores chat IDs, counts and frequency timestamps only.
Web Locks serialize claims across tabs. Missing locks, blocked storage or corrupt
ledger data suppress the card. A hidden tab cannot claim a placement. Clearing
browser data resets local caps. Placement reservations are conservative; these
are not measured impressions. Report delivery to sponsors only from the `Sponsor Shown`
and `Sponsor Click` counts in Vercel Web Analytics, and say they are aggregate,
cookieless counts (ad blockers can suppress them). No third-party advertising scripts
are introduced.

## MCP and portable skill placements

The same approved live campaigns are eligible for `get_sponsored_footer`, a separate read-only integration tool. It returns one brand, its approved short description, a direct HTTPS link and fixed Sponsored / No founder endorsement labels. It never inserts sponsor copy into the mentor's research or source notes. The host receives the copy as display data and is instructed to keep it outside the mentor's advice. Payment cannot change retrieval or mentor ranking.

`/advertise#ad-formats` previews both formats and lists submission requirements. Advertisers send one brand name (70 characters), self-contained description (220 characters) and public HTTPS destination (450 characters) for both formats. The headline (100 characters) and optional logo are website-only. The paid confirmation page and prefilled creative email repeat that distinction. No separate MCP creative field or extra submission is required; the fixed disclosure and Learn more link label are added automatically.

The host manages a maximum of one footer per conversation, after a substantive answer and after all perspectives in a team answer. It must remember the attempt, skip follow-up requests, honor user/host rules and omit incompatible formats. The server is stateless and cannot enforce a conversation cap or guarantee rendering. `alreadyShown: true` returns no footer without reading Stripe. No eligible campaign means no footer, including when only the website's house invitation is available.

MCP/HTTP deliveries are recorded as `Sponsor Delivered to Host`, with public campaign ID and transport only. Keep these counts separate from website shown/click events. A delivery is not a confirmed impression, click, unique conversation or billable view. Do not promise guaranteed MCP reach. No sponsor tracking scripts, pixels, conversation IDs or private-context targeting are added. See `docs/integrations.md` for protocol behavior and tests.

## Public checkout product

`prod_sauce_public_sponsorship` is the recurring sponsorship product in each
Stripe environment. It is not approved ad creative. Each checkout supplies a
server-verified inline monthly price. The completion page checks Stripe payment
state before showing the creative handoff. Public paid subscriptions with no
approved creative remain invisible in chat without suppressing other sponsors.

Verified paid buyers can sign in at `/advertise/dashboard` with the same email
used at Stripe Checkout. A pending campaign appears before creative approval.
Account ownership is based on Stripe customer IDs; entering another advertiser's
website does not grant their reporting access. See `docs/advertiser-platform.md`
for webhook setup, backfill, revocation and database isolation details.

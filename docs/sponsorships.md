# Sponsorship billing and placements

`/advertise` is linked from the homepage, footer, sidebar and in-chat house card.
Enquiries open an email draft to `daveatt.attias@gmail.com`. The owner reviews the
brand, creative and destination before issuing a private seven-day checkout link.
There is no automatic email send or public campaign-approval endpoint.

## Pricing and authoritative state

The approved rate is US$399/month plus US$200 for each distinct advertiser whose
first payment succeeded, with no business cap. Renewals, free invoices, unpaid
invoices, manual out-of-band payments and sandbox payments do not raise the live
rate. A distinct advertiser is its approved website hostname, lowercased without
`www.`; multiple domains for one company must be reconciled by the owner before
approval. Historical paid advertisers still count after cancellation or refund.

Stripe is the durable ledger. The backend paginates paid invoices, reads the
invoice's subscription metadata snapshot and verifies its PaymentIntent succeeded.
Only the `gimmethesauce-v1` program counts. No browser callback, success URL or
visit increments the price. This implementation reads current Stripe state and
does not require a webhook or a separate database. Incomplete data fails closed.
At more than 10,000 records per list, reconcile/migrate the ledger before scaling.

Checkout recalculates and validates the displayed rate. A changed rate requires
the advertiser to refresh and confirm. Open checkouts hold their price for 45–60
minutes; concurrent customers can finish previously opened quotes at the same
rate. The public page discloses this. Existing customer subscriptions are never
repriced. Cancelling and rejoining uses the then-current rate.

Retries reuse an open matching checkout. Old quotes are expired before replacing
them. Concurrent creation uses the same Stripe idempotency key, including across
time/price boundaries; parameter conflicts fail closed. A customer with an active,
incomplete, past-due or unpaid program subscription is sent to billing management.
Stripe's one-subscription protection is enabled as an additional live dashboard safeguard.

## Server configuration

Set these only on the server, never as NEXT_PUBLIC variables or in Git:

- STRIPE_SPONSOR_SECRET_KEY: restricted live or sandbox API key
- STRIPE_SPONSOR_ACCOUNT_ID: exact matching Stripe account ID
- SPONSOR_BILLING_MODE: live or test
- SPONSOR_APPROVAL_SECRET: random secret of at least 32 characters
- SPONSOR_SITE_ORIGIN: https://gimmethesauce.com (localhost allowed only in test)
- STRIPE_SPONSOR_PORTAL_URL: matching live/test Stripe email-login portal link

Restricted permissions: Accounts, Charges and Refunds, Invoices, Payment Intents,
Subscriptions: read. Checkout Sessions, Customers, Products, Prices: write.
No payout, transfer, refund-write or subscription-write access is needed.
Stripe API version is pinned to 2024-06-20. The backend verifies the account ID and
live charge capability before quoting. Missing configuration keeps enquiries
available but disables checkout. Test campaigns never enter the public rotation.

The portal allows invoice history, billing details/payment methods and cancellation
at the end of the billing period. Plan switching and quantity changes are disabled.
Stripe Tax is not configured by this integration; tax treatment must be reviewed
against the business's registrations before issuing a taxable sponsorship offer.

## Approve a campaign (owner only)

Load the appropriate environment securely, then run:

```sh
node --conditions=react-server --import tsx scripts/sponsor-campaign.mts approve /private/path/campaign.json
node --conditions=react-server --import tsx scripts/sponsor-campaign.mts link prod_CAMPAIGN_ID
node --conditions=react-server --import tsx scripts/sponsor-campaign.mts pause prod_CAMPAIGN_ID
```

Campaign JSON: brand, email, headline, description, HTTPS url and optional HTTPS
logo. Limits are 70/100/220 characters for brand/headline/description. The command
creates or reuses one Stripe Customer and Product per hostname and stores approved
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
IP to that image host. There are no advertiser tracking scripts or click analytics.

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
are not measured impressions and must not be reported to sponsors as delivery.
No analytics or third-party advertising scripts are introduced.

# Mentor check-ins for tracked tests

When a user taps **Track this test** under a mentor reply (text chat or voice-call transcript), sets a review date and opts in, the AI mentors of that chat follow up by email and/or web push. Every message names the sender as the persona's **AI mentor**, never the real founder.

## Flow

1. **Opt-in** (`src/components/CheckInOptIn.tsx`, inside `ExperimentEditor` in the Track-this-test dialog and Workspace). The user picks **Email me** (verified Supabase account email only) and/or **Notify this device** (permission prompt on that click). The dialog shows the actual dates: halfway, then the review date. Saving the test calls `POST /api/checkins/tests`, which runs `sauce_set_test_checkin`. Choosing a channel for a test is also the account-level consent for that channel. Signed-out users can still save the test; check-ins need an account because the scheduled sender reads the account-synced product.
2. **Mentors**: the reply's author first, then the chat host and saved team, at most three (`checkinMentors`). A test that didn't come from a mentor reply uses `DEFAULT_REVIEW_MENTOR`, matching Workspace's review action. Slugs are checked against the canonical roster at opt-in and send time, so a removed persona never sends.
3. **Schedule** (`src/lib/checkins/schedule.ts`), in the user's time zone:
   - **midpoint**: halfway between the save date and the review date, only for tests of 4+ days, until the review date;
   - **review**: from the review date for 3 days;
   - **overdue**: once, from 3 to 10 days after the review date.
   Only planned and running experiments with a review date qualify. Completing, stopping or deleting the test, or moving its date, takes effect at the next run, because content is read from the live experiment memory in `sauce_products`. Messages are held during quiet hours (default 21:00–09:00, editable) and capped at two per channel per rolling 24 hours per account.
4. **Sender**: Vercel Cron calls `GET /api/checkins/dispatch` at minute 17 of every hour (`vercel.json`), authenticated with `CRON_SECRET`. For each due stage and channel, `sauce_claim_checkin_delivery` creates a single delivery row (unique on user, product, test, review date, stage and channel) and lets one run claim it. Transient failures retry at most 3 times, at least 30 minutes apart. Permanent failures (unverified email, provider 4xx, no device) are marked `skipped`. Email sends reuse the delivery ID as Resend's `Idempotency-Key`, so a crash after a send cannot cause a duplicate within 24 hours. Push endpoints that return 404 or 410 are deleted.
5. **Message** (`src/lib/checkins/message.ts`), assembled without a model call. It includes the persona label, a stage-specific question, the test title, metric, baseline and review date, and an optional sourced decision principle from `content/research/mentor-quality-baseline.json`. That principle is included only when its terms overlap the test, with its answer boundary and source link. The disclosure says the founder isn't involved and hasn't seen the results, and that a recorded result is the user's report, not proof of cause. The original reply text never goes into the message; it is linked instead. Push stays short: persona label, test title, one question.
6. **Links**: one-tap answer page `/checkin#t=…`, the exact original reply `/chat/{host}?chat=…&reply=…` (`replyOrigin`), the test in Workspace, **Reply in chat** (`/workspace?…&discuss=chat`), **Answer on a voice call** (`…&discuss=call`), stop this test, unsubscribe from all emails, and settings. Tokens travel in the URL fragment, which browsers never send to servers or logs.
7. **Answering**: `/checkin` offers three one-tap answers (*It moved the metric* / *No change* / *Too early to tell*) plus an optional "What did you see?" note. `POST /api/checkins/respond` → `sauce_checkin_respond` writes the user's report onto the experiment memory (completed + `observedOn`, or running with a dated evidence note) and bumps the product version so other devices sync. Push notifications carry the same answers as notification actions (Chrome, Edge, Firefox on Android and desktop), so one tap records the result without opening the browser. Safari shows no action buttons; tapping opens the page.

## Text chat and voice-call parity

`discuss=chat|call` opens a new chat with the selected mentor, the review draft and a `checkIn` link on the conversation. `call=1` opens the voice call straight away with the same draft in the call's message box. `CheckInCard` pins the test (metric, baseline, date, status, **Record result**, **Original reply**, **Open test**) at the top of the chat and in the call transcript. Track this test inside a call transcript offers the same check-in opt-in, with the call's participants as the mentors.

## MCP and portable skill

The workspace MCP connection adds `set_test_checkins` (email only, per test) and `record_test_result` (the user's stated outcome). `get_capabilities.checkIns` records the boundary: push needs a browser the user approved on the website (iPhone and iPad only from the Home Screen), and hosts cannot subscribe devices, read check-in history or send messages. Delegated OAuth tokens cannot turn on push (enforced in SQL) or read the check-in tables.

## Unsubscribe and privacy

- Every email has a footer link to stop this test, a link to turn off all check-in emails, and RFC 8058 `List-Unsubscribe` / `List-Unsubscribe-Post` headers. A one-click `POST /api/checkins/unsubscribe?token=…` disables email for the account; GET requests never change anything, so link scanners can't unsubscribe anyone.
- The response token can only show one test's summary, record that test's result or stop its check-ins. The browser cannot read response tokens (column grant) or the delivery log.
- Logs are numeric only (`sauce_checkins` event: considered, due, sent, failed, skipped, deferred). They contain no addresses, user IDs, test text or tokens.

## Configuration (environment, never committed)

| Variable | Purpose |
| --- | --- |
| `CRON_SECRET` | Vercel Cron bearer secret (16+ chars) |
| `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY` | already used by the workspace |
| `RESEND_API_KEY`, `CHECKIN_EMAIL_FROM` (e.g. `Sauce mentors <checkins@mail.gimmethesauce.com>`), optional `CHECKIN_EMAIL_REPLY_TO` | email |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` (base64url raw P-256 keys), `VAPID_SUBJECT` (`mailto:` or `https:`) | web push |

Without email or VAPID variables, that channel is shown as "not available yet" and skipped. Generate VAPID keys locally:

```bash
node -e "const e=require('crypto').createECDH('prime256v1');e.generateKeys();console.log('VAPID_PUBLIC_KEY='+e.getPublicKey('base64url'));console.log('VAPID_PRIVATE_KEY='+e.getPrivateKey('base64url'))"
```

Apply `supabase/migrations/202611100001_mentor_checkins.sql`. `tests/mentor-checkins.sql` verifies RLS, privileges, claims, retries and result recording; it rolls back and can run against any database with the migrations.

## Costs (checked 10 November 2026; confirm on the providers' pages)

- **Email: Resend.** The free plan covers 3,000 emails a month, capped at 100 a day; Pro is $20/month for 50,000 with no daily cap. A test produces at most three emails (midpoint, review, overdue), so the free tier covers roughly 1,000 tracked tests a month, and 100 sends a day is the first limit to watch. Sending needs a verified sending domain (SPF/DKIM). Chosen because it's a single REST call with idempotency keys and custom headers, and needs no SDK.
- **Web push**: free. Browser vendors' push services don't charge; payloads are encrypted with RFC 8291 in `node:crypto`, with no dependency.
- **Scheduler: Vercel Cron**, hourly. One short function call per hour on the existing project. Vercel Hobby only allows daily cron jobs and rejects deployments with hourly schedules; the project deploys through a Vercel team, which implies Pro. Vercel labels cron jobs as legacy, to migrate to "Schedules"; revisit when that lands.
- **AI**: none. Messages are composed from the saved test and sourced principles, so check-ins add no provider cost.

## Open decisions

- **Email provider and sending domain**: Resend is implemented; switching means replacing `src/lib/checkins/email.ts` only.
- **iPhone/iPad push**: Safari delivers web push only to a site added to the Home Screen as a web app (iOS/iPadOS 16.4+), which needs a web app manifest with `display: standalone`. The site has no manifest yet, so iOS users are told to use email. Adding one changes how the site behaves when installed.
- **AI-written variants**: a DeepSeek-written line in each mentor's voice would add warmth at a small cost per message, but needs the answer review step to keep evidence boundaries. Not implemented.

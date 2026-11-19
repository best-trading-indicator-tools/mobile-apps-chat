---
title: "Your SaaS makes new users confirm their email first. Where do the missing 12% go?"
summary: "Time each confirmation and split the people who never confirm by cause. In a hypothetical week of 400 signups, 352 confirm within seven days; 20 of the other 48 typed an address that bounced. Fix delivery and typos before removing the step."
date: '2026-11-16'
updated: '2026-11-19'
audience: SaaS makers
topic: Signup confirmation
section: activation
guideNote: "Use this when signups outnumber people who reach the product. Measure confirmation by delay and by failure cause, then fix the cause you can see before turning confirmation off."
imageAlt: "A funnel of 400 signups: 300 confirm within an hour, 340 within a day and 352 within a week. Of 48 who never confirm, 20 bounced and 28 have no recorded failure."
imageCaption: "A hypothetical signup week. Bounces show up in your email provider’s logs; the rest need a better confirmation screen and delivery checks."
related: [saas-invitation-delivered-not-joined, api-demo-to-second-real-job]
mentors: [pieter-levels]
cta: Find where your confirmation step loses signups
prompt: "My SaaS asks new users to confirm their email before they can sign in. I’ll add weekly signups, how many confirm within an hour, a day and a week, bounces and complaints from my email provider, and what the waiting screen shows. Help me find the biggest cause of lost signups and decide whether to keep confirmation, add a provider sign-in or change the flow."
---

Before you remove email confirmation, measure who never confirms and why. Some people mistype their address. Some confirmation emails never arrive. Some arrive and get ignored. Each needs a different fix, and only the last one is about the step itself. In the hypothetical week below, 12% of signups never confirm, but almost half of them typed an address that bounced.

## Check that the email can arrive at all

If you use Supabase Auth, hosted projects ask users to confirm their email before their first sign-in by default. [Supabase’s password auth guide](https://supabase.com/docs/guides/auth/passwords) Its built-in mail server is for testing. It sends only to members of the project’s team, at a limit currently set to 2 messages per hour. A launch without a custom SMTP provider can lock out every real signup. [Supabase’s SMTP guide](https://supabase.com/docs/guides/auth/auth-smtp)

With your own provider, Gmail requires every sender to authenticate with SPF or DKIM and keep the spam rate reported in Postmaster Tools below 0.3%. Above 5,000 messages a day to Gmail, you also need SPF, DKIM and DMARC. [Google’s email sender guidelines](https://support.google.com/a/answer/81126?hl=en)

Sign up with a fresh Gmail address and a fresh Outlook address before reading any funnel. Note how long the message takes and which folder it lands in.

## Time the confirmations

Suppose 400 people sign up in one week. Record when each confirmation email is sent and when its link is used.

| Confirmed within | People | Share of signups |
| --- | ---: | ---: |
| 1 hour | 300 | 75% |
| 24 hours | 340 | 85% |
| 7 days | 352 | 88% |
| Never | 48 | 12% |

The 40 people who confirm between one and 24 hours left and came back. A confirmation that arrives after they’ve moved on costs you the first session, even when it eventually works.

## Split the 48 by cause

Your email provider’s logs show 20 of the 48 addresses bounced: typos such as a misspelled domain, or addresses that don’t exist. That is 5% of all signups. The other 28 have no recorded failure. Their messages were accepted, but you can’t tell from the logs whether they reached the inbox, went to spam or were ignored.

- **Bounces (20).** Suggest a correction for common domain typos before submitting. Show the address on the waiting screen with an easy way to change it.
- **No recorded failure (28).** Make the waiting screen say exactly what to do: the address, the sender name to look for, a resend button with a short cooldown, and the spam folder. Check delivery to each major mailbox provider again. Some may have clicked and seen an error because an email scanner used the link first: [count your link errors by type](/blog/magic-link-expired-email-scanners).
- **Late confirmations (40 in the first day).** Keep the link working long enough for someone who returns the next morning, and send them back to the step they started.

## Decide whether to keep the step

In Supabase, turning Confirm Email off lets people sign in without verifying and implicitly marks their email as confirmed in the database. [Supabase’s general auth configuration](https://supabase.com/docs/guides/auth/general-configuration) Keep confirmation if your product sends invitations, receipts or alerts to that address. A provider sign-in such as Google is an additional path. When the provider has already verified the address, it usually needs no confirmation email; test your own configuration to be sure. Before adding one, [compare completion and first use by sign-in method](/blog/saas-sign-in-with-google-signup).

Once people are in, measure the next step too. A confirmed account is not activation. [Count the people who reach a useful result and come back for another](/blog/api-demo-to-second-real-job).

If invitations are part of your signup, [the same delivered-but-not-joined gap applies to teammates](/blog/saas-invitation-delivered-not-joined). Bring your timing table and bounce counts to [Pieter Levels’s AI mentor to decide what to simplify](/chat/pieter-levels). Use counts, not email addresses.

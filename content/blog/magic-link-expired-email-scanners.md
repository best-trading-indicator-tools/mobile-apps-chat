---
title: "Why do your SaaS magic links say “expired” when customers click them right away?"
summary: "An email security scanner may have opened the link first and used it up. Count sign-in errors by type, then add a code or a confirm button. In a hypothetical week, link errors fall from 45 of 300 sign-ins to 12."
date: '2026-11-23'
audience: SaaS makers
topic: Passwordless sign-in
section: activation
guideNote: "Use this when customers report that a fresh magic link or confirmation link has expired. Confirm the cause from your error counts, then change the email so a scanner can’t use up the link."
imageAlt: "Out of 300 magic-link sign-ins, link errors fall from 45 to 12 after adding a confirm button page."
imageCaption: "A hypothetical week before and after the change. Work addresses behind security scanners drove most of the errors."
related: [saas-email-confirmation-drop-off, saas-sign-in-with-google-signup]
mentors: [pieter-levels]
cta: Fix sign-in links that expire on arrival
prompt: "My SaaS signs people in with magic links or confirmation links. I’ll add how many links I send a week, how many sign-ins succeed, the error messages people get, and roughly how many errors come from work addresses. Help me confirm whether a scanner is using up the links and choose between a code and a confirm-button page."
---

Your customer probably didn’t click it first. Some email providers run security checks that open every link in an incoming email, Safe Links in Microsoft Defender for Office 365 being one example. A one-time sign-in link works once, so the scanner uses it and the customer sees an error. Supabase documents exactly this: the link is consumed instantly, which leads to “Token has expired or is invalid”. [Supabase’s email template limitations](https://supabase.com/docs/guides/auth/auth-email-templates)

## Confirm it’s the scanner

Count sign-in attempts and errors by type for a week, without storing addresses. Group the errors by kind of address, work domain or consumer mailbox. A hypothetical week:

| Week | Sign-in links sent | Succeeded | Expired or invalid |
| --- | ---: | ---: | ---: |
| Before the change | 300 | 255 | 45 (15%) |
| After adding a confirm page | 300 | 288 | 12 (4%) |

Before the change, 31 of the 45 errors came from work addresses. The rest were people opening an older email or requesting a second link and clicking the first. That pattern points at a scanner: the people who were failing were the ones whose company filters their mail.

## Make the link survive a scanner

Supabase suggests two fixes:

- **Send a code.** Include a one-time code in the email and let people type it into your sign-in page. A scanner can’t type a code.
- **Link to a page with a button.** The email links to your own page, and the actual sign-in happens only when the person presses a confirm button there. A scanner opens the page but doesn’t press the button.

The button page keeps the one-tap feel; the code works even if the email is opened on another device. Either way, show a clear message when a link has already been used, with a button to send a new one. Don’t just say “expired”.

The same applies to signup confirmation emails. If [people never confirm their address](/blog/saas-email-confirmation-drop-off), check whether some of them confirmed and got an error. A sign-in method with no email link, such as [Sign in with Google](/blog/saas-sign-in-with-google-signup), avoids the problem for the people who choose it.

Bring your weekly sign-in counts and error types to [Pieter Levels’s AI mentor to pick the fix](/chat/pieter-levels). Use counts, not email addresses.

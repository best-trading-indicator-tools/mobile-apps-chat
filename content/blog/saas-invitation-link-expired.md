---
title: "Your teammate opened the SaaS invite the next day and it had expired. Why?"
summary: "Auth invitation links often share the short expiry of sign-in links: one hour by default in Supabase. In a hypothetical batch of 120 invites, 60 of the 102 clicks arrive too late. Keep your own invitation that lasts a week and create the sign-in link when it’s used."
date: '2026-11-26'
audience: SaaS makers
topic: Team invitations
section: activation
guideNote: "Use this when invited teammates report expired links or never join. Check how long your invitation links last, see when people actually click, and separate the invitation from the one-time sign-in link."
imageAlt: "Of 120 invitations, 42 are clicked within an hour, 38 within a day and 22 within a week; with a one-hour expiry, 60 of the 102 clicks fail."
imageCaption: "A hypothetical batch of invitations. People open invites on their own schedule, not within the sign-in link’s hour."
related: [saas-invitation-delivered-not-joined, magic-link-expired-email-scanners]
mentors: [jason-fried]
cta: Fix invitations that expire before teammates open them
prompt: "My SaaS lets a customer invite teammates by email. I’ll add how invitations are sent, how long the link lasts, how many invites go out each week, and when invited people click. Help me check whether expiry is losing teammates and design an invitation that stays valid without weakening sign-in security."
---

Probably because the invitation used a one-time sign-in link, and those are short-lived. In Supabase, the Email OTP expiration setting governs magic links, confirmation links and **invitation links**. It defaults to one hour, and Supabase strongly discourages setting it above one day. A teammate who opens the email the next morning finds a dead link. [Supabase’s passwordless email guide](https://supabase.com/docs/guides/auth/auth-email-passwordless)

## See when people actually click

Sign-in links are clicked right away because the person asked for them. Invitations arrive unexpectedly, from a colleague, and wait in the inbox. Suppose a hypothetical SaaS sends 120 invitations and records when each one is first clicked:

| First click | Invitations |
| --- | ---: |
| Within 1 hour | 42 |
| 1 to 24 hours | 38 |
| 1 to 7 days | 22 |
| Never | 18 |

102 invitations are clicked. With a one-hour expiry, the 60 clicked after the first hour fail: **59% of the people who tried to join**. With a one-day expiry, the 22 later clicks still fail. Most of those people won’t ask for a new invite; they just never join.

If your delivered invitations already outnumber the teammates who join, [follow them from delivery to membership](/blog/saas-invitation-delivered-not-joined) to see where they stop. Expiry is one cause; a scanner that opens the link first is another, and [it produces the same “expired” message](/blog/magic-link-expired-email-scanners).

## Separate the invitation from the sign-in

Don’t make the auth link itself the invitation. Store your own invitation record: workspace, role, invited address and an expiry such as 7 days. Email a link to your own accept page. When the person arrives, show who invited them and to which workspace, and only then start sign-in or sign-up. The one-time link is created at that moment, so its one-hour lifetime doesn’t matter.

This also lets you show a useful page when an invitation really has expired or been revoked: who to ask and a button that requests a new one, instead of a token error.

Bring your invitation flow and click timings to [Jason Fried’s AI mentor to simplify team onboarding](/chat/jason-fried). Use counts, not email addresses.

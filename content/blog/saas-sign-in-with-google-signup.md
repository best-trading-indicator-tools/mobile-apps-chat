---
title: "Should your SaaS add Sign in with Google next to email signup?"
summary: "Measure completion and first use by method, per person. In a hypothetical week of 500 signup starts, adding Google lifts completed signups from 88% to 92%, while first projects rise only from 62.5% to 64% of starts. Check account linking before you launch it."
date: '2026-11-19'
updated: '2026-11-21'
audience: SaaS makers
topic: Signup methods
section: activation
guideNote: "Use this when you consider adding a Google sign-in button. Compare signup completion and first useful result by method, and make sure a person who uses both methods ends up with one account."
imageAlt: "Share of signup starts: completed signups rise from 88.0% with email only to 92.2% with email and Google, while first projects rise from 62.5% to 64.0%."
imageCaption: "A hypothetical comparison. Most of the gain is at signup; what people do after signing in barely changes."
related: [saas-email-confirmation-drop-off, api-demo-to-second-real-job]
mentors: [marc-louvion]
cta: Decide whether a Google button is worth adding
prompt: "My SaaS uses email signup and I’m considering adding Sign in with Google. I’ll add weekly signup starts, completions and first useful results by method, my auth provider and how it links accounts. Help me decide whether to add it, what to measure for two weeks and how to avoid duplicate accounts."
---

Add it if signup is where you lose people, and measure the step after signup too. A Google button removes the confirmation email for people who use it, so more signups complete. It doesn’t make the product easier to use. In the hypothetical week below, almost all of the gain happens at signup, and first projects barely move.

## Know what changes when someone signs in with Google

With email signup, someone types an address and often has to confirm it before their first sign-in. With Google, the address comes from their Google account. If you already lose people between signup and confirmation, [find out where first](/blog/saas-email-confirmation-drop-off): a broken mail setup is cheaper to fix than a new sign-in method.

Plan for the person who uses both. Supabase Auth, for example, automatically links identities with the same email address to one user. It won’t link to an unverified address: when a new identity can be linked, it removes any unconfirmed identities on the existing user. Someone who started an email signup, never confirmed and then used Google with the same address ends up with one account, signed in through Google. [Supabase’s identity linking guide](https://supabase.com/docs/guides/auth/auth-identity-linking)

If your auth provider doesn’t link this way, you can end up with two accounts for one person and two half-empty workspaces.

## Compare a week before and after

Suppose a hypothetical SaaS used email only. In one week, 400 people started signup, 352 confirmed (88%) and 250 created their first project (62.5% of starts).

After adding Google, 500 people start signup in a comparable week:

| Method | Starts | Completed signup | First project |
| --- | ---: | ---: | ---: |
| Google | 260 | 250 | 170 |
| Email | 240 | 211 (87.9%) | 150 |
| **Total** | **500** | **461 (92.2%)** | **320 (64.0%)** |

Completed signups rise from 88% to 92.2% of starts. First projects rise only from 62.5% to 64%. The button helped people get in; it didn’t help them reach a useful result. If that’s where most people stop, [define the useful result and the step that blocks it](/blog/api-demo-to-second-real-job) before you add anything else.

## Count people, not identities

Report one row per person, with the method they used first. A linked Google identity is not a new signup. Teammates who join by invitation need their own check: [make sure the invitation still works when they open it](/blog/saas-invitation-link-expired). Compare weeks with the same traffic sources: a launch or a different audience changes completion more than a button does.

Bring your counts by method and your provider’s linking rules to [Marc Louvion’s AI mentor to decide what to ship](/chat/marc-louvion). Use counts, not email addresses.

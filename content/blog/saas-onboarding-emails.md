---
title: "SaaS Onboarding Emails: Send by Step, Not by Day"
summary: "Send each onboarding email when a signup is stuck on the step it covers, not on a fixed day: in a hypothetical 200-signup week, a four-email schedule sends 800 emails and 390 of them reach someone who already did the step or can’t do it yet."
date: '2026-12-07'
audience: SaaS makers
topic: Onboarding emails
section: activation
guideNote: "Use this before you write or rewrite your onboarding email sequence. List the steps to the first useful result, send each email only to people stuck on its step, and judge the email by the step, not by opens."
imageAlt: "Emails sent to 200 hypothetical signups over four onboarding emails: 800 on a fixed-day schedule, of which 390 are mistimed, against 410 when each email is sent only to people stuck on its step."
imageCaption: "A hypothetical signup week. The fixed schedule sends 390 emails to people who already did the step or can’t do it yet."
related: [saas-email-confirmation-drop-off, saas-invitation-delivered-not-joined]
mentors: [rahul-vohra]
cta: Plan onboarding emails around your real steps
prompt: "My SaaS sends onboarding emails after signup. I’ll add the steps a new account takes to reach its first useful result, how many signups complete each step and when, and the emails I send today with their timing. Help me decide which emails to keep, who should receive each one and how to measure whether they move people to the next step."
---

A SaaS onboarding email should go to the people who are stuck on the step it talks about. A sequence that sends email 2 on day 1 and email 3 on day 3 to everyone treats a signup who finished setup in ten minutes like one who never came back. In the hypothetical week below, a fixed schedule sends 800 emails, and 390 of them ask for a step the reader has already done or can’t do yet.

## List the steps before you write an email

Write down what a new account has to do to get its first useful result, in order. For a hypothetical reporting tool: create a project, share a first report, invite a teammate. Each step is an event your product already records or can record. That first useful result is also what your [activation rate](/glossary/activation-rate) should count, and it is rarely the first click: [the second-real-job example](/blog/api-demo-to-second-real-job) shows how a technical success can come before the first useful outcome.

One email belongs to one step. If you can’t name the event that makes an email unnecessary, the email is a newsletter, not onboarding.

## Count who each email is for

Suppose 200 people sign up in one week, a [cohort](/glossary/cohort) you follow for five days.

- 120 create a project within 24 hours; 140 have one by day 3.
- 70 have shared a report by day 3; 80 by day 5.
- 20 have invited a teammate by day 5.

A fixed schedule sends a welcome on day 0, “create your first project” on day 1, “share your first report” on day 3 and “invite your team” on day 5, each to all 200.

| Email | Fixed schedule | Stuck on this step | Sent by step |
| --- | ---: | --- | ---: |
| Welcome | 200 | Everyone | 200 |
| Create your first project | 200 | 200 − 120 with a project | 80 |
| Share your first report | 200 | 140 with a project − 70 with a report | 70 |
| Invite your team | 200 | 80 with a report − 20 who invited | 60 |
| **Total** | **800** | | **410** |

The fixed schedule sends **390** more emails, and none of them fits its reader:

- **Day 1:** 120 people are asked to create the project they already created.
- **Day 3:** 70 already shared a report, and 60 have no project to report on. That’s 130.
- **Day 5:** 20 already invited someone, and 120 have no report worth inviting a teammate to see. That’s 140.

120 + 130 + 140 = 390, which is 65% of the 600 emails after the welcome. Those readers learn that your emails don’t know what they did.

The 60 people who still have no project on day 3 don’t need the report email. Send them one short, plain question instead: what were they trying to do when they signed up? A reply tells you more than another feature tour.

## Trigger on the event, then stop

Most email tools can start a message from an event your app sends, by API call or [webhook](/glossary/webhook), and cancel it when a second event arrives. For each email set three things:

1. **The entry:** the previous step is done (or the account exists, for the first nudge).
2. **The wait:** long enough for people to do the step on their own. In the example, 60% create a project within a day without any email.
3. **The exit:** the step’s event. Check it again at send time, so someone who finished an hour ago isn’t nudged.

Two cases need their own check. People who never confirmed their address can’t act on any of these emails, so [split the signups who never confirm by cause](/blog/saas-email-confirmation-drop-off) before you count them as stuck. And if the invite email works but teammates don’t join, another nudge to the inviter won’t help: [follow one invitation from the mail server to a membership](/blog/saas-invitation-delivered-not-joined).

## Keep nudges apart from account email

Password resets, email confirmations and receipts are transactional. Tips, nudges and upgrade offers are promotional, even when they feel helpful. Gmail asks every sender to keep the spam rate reported in Postmaster Tools below 0.3%. Anyone who sends more than 5,000 messages a day to Gmail accounts must also support one-click unsubscribe on marketing and subscribed messages, with a visible unsubscribe link in the body. [Google’s email sender guidelines](https://support.google.com/a/answer/81126?hl=en) Its FAQ excludes transactional messages such as password resets from the one-click requirement, and adds that recipients, not Google, decide what a message is. [Google’s sender guidelines FAQ](https://support.google.com/a/answer/14229414?hl=en)

Below 5,000 a day, the practical rule is the same. Put an unsubscribe link on every nudge and let it stop the nudges only. Someone who mutes your tips must still receive their password reset. Sending both streams from one address with one unsubscribe switch forces a choice between annoying people and locking them out.

## Judge the email by the step

Open rates won’t tell you whether a nudge works. Apple’s Mail Privacy Protection downloads remote content in the background whether or not the person reads the message, so an open can be recorded for an email nobody looked at. [Apple’s Mail Privacy Protection notice](https://www.apple.com/legal/privacy/data/en/mail-privacy-protection/)

Measure the step instead. Hold back a random one in five of the people due to receive a nudge and compare how many complete the step within three days. Suppose that over four weeks 280 people qualify for the report email: 224 receive it and 56 don’t. If 63 of the 224 share a report (28%) against 13 of the 56 (23%), the email may be helping, but a five-point gap on 56 people can be chance. Keep the holdout running before you rewrite the email or add a second one.

The same goes for the email sent before a trial ends: judge it by [trial-to-paid conversion](/glossary/trial-to-paid-conversion) against a holdout, not by clicks. If trials start and nobody pays, [check when those trials reach their first billing date](/blog/free-trials-no-paid-subscribers) first.

Bring your steps, the counts for one signup week and your current emails to [Rahul Vohra’s AI mentor to plan the sequence](/chat/rahul-vohra). The course chapter on [getting to the first real result](/course/first-session/first-real-result) covers the product side of the same steps, and founders’ answers on activation are gathered in the [onboarding questions](/questions/topic/onboarding) and [bootstrapping questions](/questions/topic/bootstrapping) hubs.

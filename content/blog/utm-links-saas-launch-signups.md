---
title: "Which post brought your SaaS signups? Tag every launch link before you post"
summary: "Add utm_source, utm_medium and utm_campaign in lowercase to every link you share, and store them with the signup. In a hypothetical launch week, X brings 60 of 140 signups but the newsletter brings 4 of 8 paying customers, and 40 untagged signups can’t be credited to anything."
date: '2026-11-25'
audience: SaaS makers
topic: Campaign links
section: acquisition
guideNote: "Use this before a launch or any week of posting. Write one tagged link per channel, save the source with each account, and compare channels by paying customers, not visits."
imageAlt: "A hypothetical launch week of 140 signups: X 60 signups and 3 paid, newsletter 25 and 4 paid, directory 15 and 0 paid, untagged 40 and 1 paid."
imageCaption: "Signups and payments disagree about the best channel. The untagged bar is the part you can’t learn from."
related: [show-hn-saas-launch, first-paying-customer-from-bing]
mentors: [marc-louvion]
cta: Plan the tagged links for your launch week
prompt: "I’m launching my SaaS this week. I’ll list each place I plan to post or send the link, my landing page URL and how I store signups and payments today. Help me write one tagged link per channel, decide what to save with each account and how to compare the channels after 14 days."
---

Before you post, give each channel its own link with three tags: where it’s posted (`utm_source`), what kind of channel it is (`utm_medium`) and which push it belongs to (`utm_campaign`). Google’s Analytics help says to always use those three, and that values are case sensitive: `utm_source=google` and `utm_source=Google` are counted separately. Use lowercase everywhere. [Google’s guide to campaign URLs](https://support.google.com/analytics/answer/10917952)

## Write the links once, in a table

One row per place the link will appear. For a hypothetical launch called `nov-launch`:

| Where | utm_source | utm_medium | Channel in GA4 |
| --- | --- | --- | --- |
| Your X post | x | social | Organic Social |
| Your newsletter | newsletter | email | Email |
| A directory listing | directory | referral | Referral |

The medium decides the channel GA4 puts the visit in. Its default channel rules count a medium of `social` as Organic Social, `email` as Email and `referral` as Referral; a social source with a medium like `cpc` or `paid` goes to Paid Social instead. [Google’s default channel group](https://support.google.com/analytics/answer/9756891) So the X link is `https://yourapp.com/?utm_source=x&utm_medium=social&utm_campaign=nov-launch`. Keep the table and reuse the same spellings next time, or one launch will be split across `X`, `x` and `twitter`.

Some sites already show up with their own name as the source. If your analytics already shows a site’s visits correctly, a clean link there is fine; [a Show HN, for example, can be followed by its referrer](/blog/show-hn-saas-launch).

## Save the tags with the account

Analytics tells you which link brought a visit. To know which one brought a customer, read the tags on the landing page, keep them until signup and store them on the account. Pass the account ID into your checkout, for example in Stripe’s `metadata`, so each payment can be matched back to the account and its first source. [Stripe metadata](https://docs.stripe.com/metadata)

Store the first source and keep it. A buyer who first came from your X post and came back later by typing your name has two different sources, and both answers are useful. [Here is how the first source and the paying visit can differ](/blog/first-paying-customer-from-bing).

## Compare channels by who pays

A hypothetical launch week, with every signup given 14 days to pay:

| Source | Signups | Paid within 14 days | Paid share |
| --- | ---: | ---: | ---: |
| x / social | 60 | 3 | 5% |
| newsletter / email | 25 | 4 | 16% |
| directory / referral | 15 | 0 | 0% |
| No tags (direct) | 40 | 1 | 2.5% |
| **Total** | **140** | **8** | **5.7%** |

X brought the most signups. The newsletter brought half the paying customers from fewer than a fifth of the signups. And 40 signups, 29% of the week, arrived without tags, from links you didn’t tag or that people copied and shared elsewhere. Those can’t be credited to any channel, so the goal for the next launch is a smaller untagged row.

These counts are small: one more payment from the newsletter would move it from 16% to 20%. Treat the week as a reason to run the next one the same way, not as proof that a channel works.

Bring your list of channels to [Marc Lou’s AI mentor to plan the links for your launch](/chat/marc-louvion).

---
title: "Should your iOS app send provisional notifications instead of asking for permission?"
summary: "Provisional notifications skip the prompt but arrive quietly in Notification Center. Compare reminder opens per new user, not permission rates. In a hypothetical test, the prompt reaches 10.4% of new users in week one and provisional delivery 4.7%."
date: '2026-11-22'
audience: App makers
topic: Notification permission
section: activation
guideNote: "Use this when you’re deciding how to ask for notification permission on iOS. Match the delivery mode to how urgent your notifications are, and compare opens per new user."
imageAlt: "Per 1,000 new users: the explicit prompt gets 520 allows and 104 reminder opens in week one; provisional delivery reaches 940 people quietly and gets 47 opens."
imageCaption: "A hypothetical habit app. Quiet delivery reaches more people and gets fewer of them back."
related: [reminder-permission-denominator, ios-rating-request-after-export]
mentors: [matt-moss]
cta: Choose how your app asks for notifications
prompt: "My iOS app relies on notifications. I’ll describe what they’re for and how urgent they are, when I ask for permission today, my allow rate, and how many people open the app from a notification in their first week. Help me decide between an explicit prompt and provisional notifications, and how to compare them."
---

Use provisional notifications when your notifications are useful but not urgent, such as a digest or a weekly summary. Use an explicit prompt when a timely alert is the reason people use your app, such as a reminder at a set time or a message from a friend. Provisional authorization never shows a prompt, but its notifications can’t play a sound, show a banner or appear on the lock screen.

## What provisional delivery does

With provisional authorization, iOS grants permission without asking. Notifications arrive quietly: no sound, no banner and nothing on the lock screen, only the history in Notification Center. Each notification carries **Keep** and **Turn Off** buttons. If someone taps Keep and chooses Deliver Immediately, notifications keep arriving quietly in Notification Center unless they change their settings. Turn Off denies further notifications after a confirmation. Until people choose, the authorization status stays provisional. [Apple’s guide to asking for notification permission](https://developer.apple.com/documentation/usernotifications/asking-permission-to-use-notifications)

The explicit prompt asks before people have seen anything from you. Apple notes they may not have enough information to decide and may say no. Provisional delivery lets them see notifications first, but quietly.

## Compare opens per new user

Suppose a hypothetical habit app tries each approach on 1,000 new users:

| Approach | Can receive notifications | Opened the app from one in week one | Per new user |
| --- | ---: | ---: | ---: |
| Prompt after the first habit is set | 520 allowed | 104 (20% of 520) | 10.4% |
| Provisional from the start | 940 (60 turned off) | 47 (5% of 940) | 4.7% |

Provisional delivery reaches more people: 940 against 520. Because nothing makes a sound, far fewer of them come back from a notification. For this app, the timely reminder is the product, so the prompt wins. For a weekly summary, the quiet version might be all you need, and it never interrupts anyone.

The permission rate alone would mislead you here: 100% “authorized” sounds better than 52%. [Count what reminders actually bring back](/blog/reminder-permission-denominator), per person who reached the point where you’d ask.

## Ask at the right moment either way

If you use the explicit prompt, ask after people have done something that makes notifications useful, such as setting their first habit. The same timing rule applies to [asking for a rating after a completed task](/blog/ios-rating-request-after-export). If you use provisional delivery, make the first notifications good enough that people tap Keep.

Bring your notification types, allow rate and opens from notifications to [Matt Moss’s AI mentor to choose the approach](/chat/matt-moss). Use counts, not user IDs.

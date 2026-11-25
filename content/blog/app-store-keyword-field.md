---
title: "Which words should go in your App Store keyword field?"
summary: "Only words that aren’t already in your app name, subtitle or category. In a hypothetical habit tracker, 72 of the 92 characters repeat the name, subtitle or category. Rewritten, the same 100 characters hold 12 new search terms instead of 3."
date: '2026-11-27'
audience: App makers
topic: App Store keywords
section: acquisition
guideNote: "Use this before you submit a new version with changed keywords. Remove words Apple already indexes from your name, subtitle and category, fill the 100 characters with specific terms and measure App Store search afterwards."
imageAlt: "A hypothetical keyword field before and after: 7 of 10 terms repeat the app name, subtitle or category and use 72 of 92 characters; the rewrite fits 12 new terms into 100 characters."
imageCaption: "A hypothetical habit tracker. The words already in its name, subtitle and category were taking up most of the field."
related: [app-store-impressions-vs-product-page-views, app-store-custom-product-page-creator-link]
mentors: [adam-lyttle]
cta: Rewrite your App Store keywords
prompt: "My iOS app is on the App Store. I’ll add its name, subtitle, primary category, current keyword field and what people search for when they find apps like mine. Help me remove wasted words, choose specific terms that fit the 100-character limit and plan how to measure App Store search before and after the update."
---

Words people would search for that aren’t already in your app name, subtitle or category. Apple says search results use text relevance from your title, subtitle, keywords and primary category. It asks you not to repeat words from the name, subtitle or category in the keyword field, and to skip plurals of words you already have. Every repeated word takes up characters that could hold a new term. [Apple’s App Store search guide](https://developer.apple.com/app-store/search/)

## Know the rules of the field

- **100 characters, commas, no spaces after them.** Spaces are fine inside a phrase: `Property,House,Real Estate`.
- **Count bytes in other languages.** App Store Connect allows up to 100 bytes, and each keyword must be longer than two characters. An accented letter such as é takes two bytes, so `rappel,séries,méditation,réveil,énergie` is 39 characters but 43 bytes. [App Store Connect’s version information reference](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/)
- **Your app name and company name are already searchable.** Don’t repeat them, and don’t use the names of other apps or companies.
- **Skip filler and generic words** such as “the”, “app” or “game”. Apple lists improper keywords as a common reason for rejection, including trademarked terms, celebrity names and irrelevant words.
- **Promotional text doesn’t affect search ranking.** It can change without a new submission, but keywords are part of the version information you submit.

## Count the characters you’re wasting

Suppose a hypothetical habit tracker is called “Streakly: Habit Tracker”, has the subtitle “Daily routine & goal planner” and the primary category Productivity. Its keyword field:

`habit tracker,habits,daily routine,goals,planner,habit app,productivity,streak,reminder,todo`

| Term | Why it adds nothing | Characters |
| --- | --- | ---: |
| habit tracker | Both words are in the name | 13 |
| habits | Plural of a word in the name | 6 |
| daily routine | Both words are in the subtitle | 13 |
| goals | Plural of a word in the subtitle | 5 |
| planner | In the subtitle | 7 |
| habit app | Name word plus a generic word | 9 |
| productivity | The primary category | 12 |
| **Total, with 7 commas** | | **72** |

72 of the 92 characters repeat what Apple already indexes. Only `streak`, `reminder` and `todo` are new. The rewrite keeps those three and fills the space with terms someone looking for a habit tracker might type:

`streak,reminder,todo,checklist,self care,morning,discipline,motivation,focus,chores,consistency,quit`

That’s exactly 100 characters and 12 new terms instead of 3. Each one should match something the app actually does; a term that brings searchers who don’t want your app wastes their tap and your conversion rate.

## Choose terms you can rank for, then measure

Apple notes the trade-off: popular terms like “jobs” or “social” bring traffic but are hard for a new or small app; less common terms bring less traffic and less competition. Start with specific words where your app is a clear answer. If you’re still choosing the app, [check who already ranks for the main term and what their users complain about](/blog/app-idea-competitors-making-money).

Change keywords with an update and compare App Store search for two or three weeks before and after, with no other big change to the page. Look at impressions and downloads from search, not total downloads: [separate impressions from product page views](/blog/app-store-impressions-vs-product-page-views) so you know whether the new terms brought people to your listing. If a search term needs its own pitch, [a custom product page can be assigned keywords](/blog/app-store-custom-product-page-creator-link) and shown in search instead of your default page.

Bring your app name, subtitle, category and current keyword field to [Adam Lyttle’s AI mentor to find keywords worth ranking for](/chat/adam-lyttle).

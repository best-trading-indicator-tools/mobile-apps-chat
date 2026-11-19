# GimmeTheSauce newsletter

The newsletter runs on MailCheap (Starter plan, 20,000 emails and 10,000 subscribers a month), driven from Claude through the `mailcheap` MCP server. Newsletter slug: `gimmethesauce`. Public archive: https://gimmethesauce.mailcheap.ai/. Sender: David Attias, `hello@gimmethesauce.mailcheap.ai`.

## Hard rule

Sending can't be undone. Never call `send_campaign`, `schedule_campaign`, `send_campaign_to_more`, `resume_campaign` or `turn_on_automation` without David's explicit yes in chat for that exact send: show him the subject, the date and how many contacts it goes to first. Send a test email to him before the first real send of a new format. Never import or add contacts he hasn't approved; people join through the signup form only (confirmed opt-in stays on).

## Format

- **When:** every Tuesday, 15:00 Paris (morning on the US East Coast).
- **What:** "the 3 field notes worth your week". Three field notes released that week, each with its key number, one "test this week" line and a link. Then one AI mentor invitation that fits one of the three (always say it's an AI persona), and a reply ask ("what are you building?").
- **Voice:** David, first person, short sentences, lowercase subject lines. Copy the numbers from the article summaries exactly, keep "hypothetical" where the article says so, and link only released articles (an article dated after the send date 404s).
- **Length:** readable in 2 minutes. No news roundups, no sponsors yet.

## What's set up (19 November 2026)

- Signup form on, open to any site (a listed site blocks direct posts), confirmed opt-in, MailCheap honeypot field `website`.
- `src/components/NewsletterSignup.tsx` posts to the MailCheap endpoint from the end of every field note (with the three latest notes as the preview) and under the /blog intro. It tracks `newsletter_signup` in DataFast with the placement only, never the email.
- Automation "Welcome: new subscribers" (off until David approves): email 1 on joining (three starter notes + reply ask), email 2 three days later (AI mentors invitation).
- Draft campaign "issue-1" for Tuesday 24 November 2026 (magic links, App Store intro offers, Search Console zero clicks).

## Growth plan, in order

1. **Site:** the form on every field note (two a day, already indexed). Later, add it to the homepage and after a mentor chat's first useful reply.
2. **X (@david_attisaas):** a pinned post with the form link, and the newsletter as the end line of the daily Sauce skit and launch posts. Post each Tuesday issue's best number as a thread the same day, linking to its archive page.
3. **Archive:** every sent issue becomes a public page with its own signup form, so issues also bring search traffic.
4. **Lead magnet (next):** a free "founder playbook pack" PDF for subscribers, delivered with a `lead-magnet` automation on a tag.
5. **Swaps:** once past ~500 subscribers, trade recommendations with app/SaaS newsletters of a similar size.

Measure weekly with `get_overview` (subscribers, opens, clicks) and DataFast `newsletter_signup` by placement.

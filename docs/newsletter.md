# GimmeTheSauce newsletter

The newsletter runs on MailCheap (Starter plan, 20,000 emails and 10,000 subscribers a month), driven from Claude through the `mailcheap` MCP server. Newsletter slug: `gimmethesauce`. Public archive: https://gimmethesauce.mailcheap.ai/. Sender: David Attias, `david@news.gimmethesauce.com`.

## Hard rule

Sending can't be undone. Never call `send_campaign`, `schedule_campaign`, `send_campaign_to_more`, `resume_campaign` or `turn_on_automation` without David's explicit yes in chat for that exact send: show him the subject, the date and how many contacts it goes to first. Send a test email to him before the first real send of a new format. Never import or add contacts he hasn't approved; people join through the signup form only (confirmed opt-in stays on).

## Format

- **When:** once a week, every Tuesday at 15:00 Paris (morning on the US East Coast). Weekly, not daily: a small new list on a new sending domain needs steady volume and high opens, and three well-sourced moves a week is what the library can support at full quality. Revisit twice a week once opens stay above 40% for a month.
- **What:** "the sauce". Three moves from GimmeTheSauce mentors, taken from their own dated posts, podcasts and interviews in the knowledge library (GimmeTheSauce MCP `search_sources`). Each has the founder's number or decision, its evidence limit in plain words, one "try this week" line and the source link. Then one AI mentor invitation (always say it's an AI persona) and a reply ask ("what are you building?").
- **Sourcing rules:** use only `verified` sources, prefer the last 30 days, copy numbers exactly, keep the limits the library records (self-reported, not audited, etc.) and never put words in a founder's mouth. Field notes can appear as a fourth item, only once released.
- **Voice:** David, first person, short sentences, lowercase subject lines. Readable in 2 minutes. No sponsors yet.

## Deliverability

- Sends from `david@news.gimmethesauce.com`, our own subdomain, kept apart from `mail.gimmethesauce.com` (Resend, login and check-in emails) so a newsletter complaint never hurts sign-in emails. Verified in MailCheap on 19 November 2026. Its DNS lives at Porkbun (nameservers `*.ns.porkbun.com`): CNAME `ps1._domainkey.news` → `1783.customers.postshiba.com` (DKIM), CNAME `rp.news` → `rp.postshiba.com` (return path, SPF) and TXT `_dmarc.news` → `v=DMARC1; p=none;`. Move DMARC to `p=quarantine` once reports look clean. Don't delete or change these records.
- `news.gimmethesauce.com` has no mailbox, so `replyTo` is the shared `hello@gimmethesauce.mailcheap.ai`, which MailCheap forwards to the account owner without showing David's personal address.
- Confirmed opt-in stays on, list cleanup stays on (last-chance email after 6 ignored issues or 180 days), the form has a honeypot. No bought, scraped or imported lists, ever.
- Keep issues light: few links, no link shorteners, no image-only emails, run `get_campaign_tips` before each send. Ask for replies: replies are the strongest inbox signal.

## What's set up (19 November 2026)

- Signup form on, open to any site (a listed site blocks direct posts), confirmed opt-in, MailCheap honeypot field `website`.
- `src/components/NewsletterSignup.tsx` posts to the MailCheap endpoint from the end of every field note (with the three latest notes as the preview) and under the /blog intro. It tracks `newsletter_signup` in DataFast with the placement only, never the email.
- Automation "Welcome: new subscribers" (off until David approves): email 1 on joining (how the sauce works, three starter notes, reply ask), email 2 three days later (AI mentors invitation).
- Draft campaign "issue-1" for Tuesday 24 November 2026: Marc Lou's TrustMRR revenue buckets, Pieter Levels' ~$300/month expenses, Jason Fried's five-minute decisions.

## Growth plan, in order

1. **Site:** the form on every field note (two a day, already indexed). Later, add it to the homepage and after a mentor chat's first useful reply.
2. **X (@david_attisaas):** a pinned post with the form link, and the newsletter as the end line of the daily Sauce skit and launch posts. Post each Tuesday issue's best number as a thread the same day, linking to its archive page.
3. **Archive:** every sent issue becomes a public page with its own signup form, so issues also bring search traffic.
4. **Lead magnet (next):** a free "founder playbook pack" PDF for subscribers, delivered with a `lead-magnet` automation on a tag.
5. **Swaps:** once past ~500 subscribers, trade recommendations with app/SaaS newsletters of a similar size.
6. **Tyler Denk's stack (beehiiv, Feb 2026 interview in the library):** social previews of each issue, a post-send recap, a lead magnet that fits the audience and a simple referral offer. Add the referral offer once there are readers to refer.

Measure weekly with `get_overview` (subscribers, opens, clicks) and DataFast `newsletter_signup` by placement.

# GimmeTheSauce newsletter

The newsletter runs on MailCheap (Starter plan, 20,000 emails and 10,000 subscribers a month), driven from Claude through the `mailcheap` MCP server. Newsletter slug: `gimmethesauce`. Public archive: https://gimmethesauce.mailcheap.ai/. Sender: David Attias, `david@news.gimmethesauce.com`.

## Hard rule

Sending can't be undone. Never call `send_campaign`, `schedule_campaign`, `send_campaign_to_more`, `resume_campaign` or `turn_on_automation` without David's explicit yes in chat for that exact send: show him the subject, the date and how many contacts it goes to first. Send a test email to him before the first real send of a new format. Never import or add contacts he hasn't approved; people join through the signup form only (confirmed opt-in stays on).

## Format

- **When:** twice a week, every Tuesday and Friday at 15:00 Paris (morning on the US East Coast), from 21 November 2026 (David's call: close to "every 3 days", but on fixed days so readers build a habit). The library gets new verified material every day, so two issues a week stay at full quality. Drop back to Tuesday only if opens fall under 30% or unsubscribes rise above 1% per issue for three issues in a row.
- **What:** "the sauce": real, usable playbooks, not high-level motivation. Three moves from GimmeTheSauce mentors, taken from their own dated posts, podcasts and interviews in the knowledge library (GimmeTheSauce MCP `search_sources`). Each move has the founder's exact number or decision, **how they did it as 3 to 5 short steps**, the evidence limit in plain words, one "try this week" line and a button to chat with that mentor (`https://gimmethesauce.com/chat/<slug>`, e.g. "Ask Pieter Levels' AI mentor how he'd run your stack →"). Then one main call to action back to a mentor chat, the AI persona disclosure ("AI personas built from each founder's public posts and podcasts, not the founders themselves") and a reply ask. Readable in about 2 minutes (500 to 650 words).
- **Links: only gimmethesauce.com (David, 21 November 2026).** Never link to the founder's post, tweet, podcast or blog. Name the source in words instead ("in his own retrospective", "on the REWORK podcast, August 2026") so the claim stays honest, and send every click to a mentor chat, a field note or the homepage.
- **Design (21 November 2026):** David found the first "Midnight" theme (grey-blue page, olive-green links) ugly. The newsletter now uses the MailCheap preset with Sauce colors: white page, text `#111111`, accent `#d9480f` (readable orange on white); dark mode `#0c0c10` / `#f5f5f4` / `#ff6a2b`; Geist, headings 700. Write issues in `rich` format from `docs/newsletter-issue-template.html` (issue #1): an orange "The Sauce · Issue #N" kicker, then per move a header block with the mentor's round photo (`https://gimmethesauce.com/avatars/<slug>.jpg`) and "Move N · Name", an H2, the steps as a numbered list, a peach "Try this week" box, and an orange button to that mentor's chat. End with "Stuck…?" H2, one centered button, the AI persona line, the reply ask and "David". Check the test in Gmail before asking David to send.
- **Sourcing rules:** use only `verified` sources, prefer the last 30 days, copy numbers exactly, keep the limits the library records (self-reported, not audited, etc.) and never put words in a founder's mouth. Two days before each issue, rerun `search_sources` on its topics: if a newer verified source on the same subject exists, it wins (recency rule) and the older one is cited as history or dropped. Skip sources that are mainly Jake Castillo (removal request, see AGENTS.md). Field notes can appear as a fourth item, only once released.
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
- Draft campaign "issue-1" for Tuesday 24 November 2026, rewritten on 21 November with steps and mentor links (see the calendar below). Not scheduled until David says yes.

## Calendar: first 4 weeks

All at 15:00 Paris. Subjects are drafts; each issue gets a test email to David before it's scheduled. Mentor chat links: `/chat/<slug>`.

| # | Date | Subject (draft) | Move 1 | Move 2 | Move 3 |
|---|---|---|---|---|---|
| 1 | Tue 24 Nov | 5,845 startups made $0 last month | Marc Lou (`marc-louvion`): how TrustMRR went from a leaderboard to $42,531 in October: sponsorships, raised prices, sales added on a user's request ([write-up](https://newsletter.marclou.com/p/i-vibe-coded-330k-in-9-months)) | Pieter Levels (`pieter-levels`): ~$300/month for 20,000 paying customers; his VPS + Tailscale + Cloudflare Tunnel setup ([post](https://levels.io/cheap-vps-instead-of-paas)) | Jason Fried (`jason-fried`): five-minute decisions, one-way doors ([REWORK](https://37signals.com/podcast/one-way-doors)) |
| 2 | Fri 27 Nov | find 5 reddit threads asking for your app | Tibo Maker (`tibo-maker`): his Reddit routine: search "best tool for / alternative to / how do I", answer early, mention the product once, five threads a day ([video](https://x.com/tibo_maker/status/2121188913255415933)) | Sarah Perl (`sarah-perl`): judge work by leverage, test a short video before polishing the product ([post](https://x.com/hhpriestess/status/2096366798392168792)) | Matt Moss (`matt-moss`): six months of real daily use before Locket's launch ([Q&A](https://www.collabs.io/mag/locket/)) |
| 3 | Tue 1 Dec | should your trial ask for a card? | Tibo Maker: card-required trials for setup-heavy B2B, and when not to ([post](https://www.tmaker.io/blog/this-pricing-advice-will-make-you-millions)) | Jason Fried: make the offer easy to understand; what 37signals tried ([REWORK](https://37signals.com/podcast/picking-pricing/)) | Marc Lou: pricing MailCheap on email volume, $19 vs $109 at 4,000 subscribers in his comparison ([post](https://newsletter.marclou.com/tweets/i-vibe-coded-mailcheap-and-it-s-83-cheaper)) |
| 4 | Fri 4 Dec | the 40% question | Rahul Vohra (`rahul-vohra`): the "how disappointed would you be" survey, step by step ([First Round](https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit/)) | Jason Fried: recurring requests vs one loud anecdote ([REWORK](https://37signals.com/podcast/dont-write-it-down/)) | Luis von Ahn (`luis-von-ahn`): retention first, fast experiments ([interview](https://news.theleanstartup.com/p/luis-von-ahn)) |
| 5 | Tue 8 Dec | how to get chatgpt to cite your site | Tibo Maker: buyer questions → comparison/alternatives/how-to pages; his 96-question test ([post](https://www.tmaker.io/blog/how-to-get-chatgpt-to-cite-your-website)) | Jon Yongfook (`jon-yongfook`): an honest comparison page that says where the rival is cheaper ([page](https://bannerbear.com/blog/bannerbear-vs-dynapictures)) | Tyler Denk (`tyler-denk`): social previews and post-send recaps ([interview](https://www.newsletteroperator.com/p/beehiiv-ceo-newsletter-growth-playbook)) |
| 6 | Fri 11 Dec | product videos beat podcast clips | Roy Lee (`roy-lee`): podcast clips spread the name, product UGC converts; his creator pipeline ([PMF Show](https://www.pmf.show/episodes/ep-62-he-got-kicked-out-of-harvard-then-grew-to-5m-arr-in-just-3-months-roy-lee-co-fou)) | Tyler Denk: a lead magnet that fits the audience (his fundraising decks) ([post](https://mail.bigdeskenergy.com/p/how-i-raised-50m)) | Pieter Levels: a new Interior AI feature working in about three hours on a VPS ([post](https://x.com/levelsio/status/2120691736657735765)) |
| 7 | Tue 15 Dec | buyers pay for profit, not revenue | Andrew Gazdecki (`andrew-gazdecki`): 3.9x median profit multiple on Acquire.com and what lowers it ([guide](https://blog.acquire.com/saas-valuation-multiples/)) | Pieter Levels: Photo AI as one 40,870-line index.php, $105k/month revenue, $80k profit (March 2026) ([post](https://levels.io/2026)) | Marc Lou: why his $100K hackathon is judged on profit ([post](https://x.com/marclou/status/2120460096081715680)) |
| 8 | Fri 18 Dec | the year-end cut | Pieter Levels: shutting down Infinite Slop TV after two months ([post](https://x.com/levelsio/status/2119564112208257515)) | Matt Moss: capping Locket at 20 friends on purpose ([Q&A](https://www.collabs.io/mag/locket/)) | Roy Lee: users who reach their first meeting fast stay ([PMF Show](https://www.pmf.show/episodes/ep-62-he-got-kicked-out-of-harvard-then-grew-to-5m-arr-in-just-3-months-roy-lee-co-fou)) |

Each issue ends on one main CTA to the chat of its strongest mentor. Issue 7 is about valuation: no investment advice, only what the guide says buyers look at.

## Growth plan, in order

1. **Site:** the form on every field note (two a day, already indexed). Later, add it to the homepage and after a mentor chat's first useful reply.
2. **X (@david_attisaas):** a pinned post with the form link, and the newsletter as the end line of the daily Sauce skit and launch posts. Post each issue's best number as a thread the same day, linking to its archive page.
3. **Archive:** every sent issue becomes a public page with its own signup form, so issues also bring search traffic.
4. **Lead magnet (next):** a free "founder playbook pack" PDF for subscribers, delivered with a `lead-magnet` automation on a tag.
5. **Swaps:** once past ~500 subscribers, trade recommendations with app/SaaS newsletters of a similar size.
6. **Tyler Denk's stack (beehiiv, Feb 2026 interview in the library):** social previews of each issue, a post-send recap, a lead magnet that fits the audience and a simple referral offer. Add the referral offer once there are readers to refer.

Measure weekly with `get_overview` (subscribers, opens, clicks) and DataFast `newsletter_signup` by placement.



=============== e01 ===============
QUESTION: I'm launching my first SaaS: an AI-powered web app that helps job seekers craft responses to application questions by analyzing their resume and the job description, targeting the Nigerian market, which is price-sensitive. I'm torn between a $5/month subscription with a set number of generated answers and pay-as-you-go bundles ($3 for X answers, no expiration). Job hunting is sporadic, Nigerian users may hesitate to commit to recurring payments, and local purchasing power matters. What pricing approach would you recommend, and are there creative alternatives I should consider?

----- ANSWER X -----
Short answer: for this product and this market I'd **lead with prepaid credit packs priced in naira, and add a one-off "job-hunt pass" (30 days, no auto-renew) in place of a classic monthly subscription.** Keep a subscription only as a secondary option for heavy users. Your instincts are right: job hunting comes in bursts, recurring card debits are fragile in Nigeria, and $5/month is a lot of money there.

## Why a $5/month subscription is a weak default here

- **The price is high in local terms.** The national minimum wage is still ₦70,000/month ([Playroll](https://playroll.com/minimum-wage/nigeria)), and the naira has traded roughly between ₦1,330 and ₦1,500 to the dollar over 2026 ([HiveDesk](https://www.hivedesk.com/salary-guides/nigeria), [Les Afriques](https://lesafriques.com/en/2026/06/average-salary-in-nigeria-in-2026-lagos-abuja-and-sector-pay-scale/)). That makes $5 about ₦7,000+, roughly 10% of a minimum-wage month. Global brands price far lower there: Spotify Premium in Nigeria has been reported at around ₦1,600/month ([TechCabal](https://techcabal.com/?p=188824); reports vary, so check the current price).
- **The usage pattern doesn't match.** People job-hunt hard for 3–6 weeks, then stop. A subscription either churns right after the first month or gets resented as "I paid and didn't use it." Nigerians tend to scrutinise every recurring charge ([Dominus Kelvin](https://dominuskelvin.pages.dev/blog/subscriptions-might-kill-your-saas)).
- **Payment friction is real.** Recurring debits fail more often in African markets than the 2–5% typical for Stripe in the US or EU, and "insufficient funds" is a common reason ([Kolonell](https://kolonell.com/en/blog/recurring-billing-paystack-subscriptions-nigeria-2026), [McTaba on Paystack dunning](https://mctaba.com/learn/paystack/handling-failed-recurring-charges-and-dunning-on-paystack)). Many users also prefer bank transfer or USSD to saving a card.
- **People already buy this way.** Nigerians buy airtime and data in small bundles, and "sachet" pricing has spread into tech: daily and weekly plans, small top-ups ([Al Jazeera](https://www.aljazeera.com/amp/economy/2022/5/30/analysis-the-satchetisation-of-africas-largest-economy), [Africa.com](https://africa.com/top-10-news/how-sachet-marketing-plays-out-in-nigerias-volatile-economy)). Credit packs feel like buying data, which is familiar.

## What I'd launch with

**Price in naira, not dollars.** Dollar prices look foreign, swing with the exchange rate, and can hit card limits. Bill through Paystack or Flutterwave so users can pay by card, bank transfer or USSD.

**1. A free taste:** 2–3 free answers on signup, with no card required. The "wow" moment is seeing a tailored answer built from their own CV and the job description, so let them get there before paying.

**2. Credit packs that never expire:**

| Pack | Example price | Answers | Pitch |
|---|---|---|---|
| Starter | ₦500 | 5 | "One application, fully done" |
| Standard | ₦1,500 | 20 | Most popular |
| Big hunt | ₦3,500 | 60 | Best value per answer |

The numbers are placeholders to test, not a recommendation set in stone. Keep the smallest packs under ₦2,500 if you can: Paystack waives its ₦100 flat fee on local transactions below ₦2,500, so a ₦500 sale costs you only 1.5% (about ₦7.50). Local fees are 1.5% + ₦100, capped at ₦2,000 ([Paystack support](https://support.paystack.com/hc/en-us/articles/360009881920-What-are-Paystack-s-transaction-charges)).

**3. A "Job-Hunt Pass":** one payment (for example ₦3,000–₦4,000) for 30 days of generous use, with a fair-use cap. It doesn't auto-renew; instead you send a WhatsApp or email reminder near expiry. This gives the "all-in" feel of a subscription without the commitment people dislike, and it fits the burst pattern of a job search.

**4. Optional: a monthly plan** for power users, such as people applying to dozens of roles or career coaches. Don't push it on the main pricing screen.

Before you fix prices, check your unit cost per answer: LLM API cost plus CV parsing. With a small or mid-sized model it should be a tiny fraction of the pack price, but confirm with real prompts. The aim is that even ₦500 packs keep healthy margins.

## Creative alternatives worth testing

- **Per-application bundles instead of "answers."** Sell "1 application = all questions for one job + a tailored cover letter." People think in applications, not tokens, so the value is easier to judge.
- **Pay-what-you-need top-ups.** Let users buy any amount from ₦200 upward at a fixed per-answer rate, like recharging airtime.
- **Referral credits.** Give 3 free answers to both people when a friend signs up. Job seekers share tips heavily in WhatsApp and Telegram groups, so this is probably your cheapest growth channel.
- **B2B2C deals.** Sell bulk credits to university career centres, NYSC-related programmes, bootcamps (tech training academies), CV-writing services and recruiters, who then give them to their candidates. They pay once for many users, and you avoid consumer payment friction.
- **Group or "squad" packs.** Several friends split a large pack at a discount, which leans on group buying behaviour.
- **Seasonal or deadline pushes.** Run a promo when large graduate trainee or government recruitment windows open, since demand will spike then.
- **Upsells after value is proven.** Interview-prep questions, a CV rewrite or a LinkedIn summary can be sold as separate small packs.
- **Avoid "pay only if you get hired" for now.** It sounds attractive but you can't verify outcomes, so it invites abuse.

## How to decide with data

Launch with free credits, two or three packs and the 30-day pass. After 4–8 weeks, look at:
- conversion from free to first purchase,
- the share of buyers who buy a second time,
- which option gets the most revenue (not just the most clicks).

If the pass clearly beats packs and people keep buying it month after month, that's your signal that a real subscription can work. Let the data push you there rather than starting with it.

**My recommendation: naira credit packs + a non-renewing 30-day pass + a small free allowance.** That fits sporadic job hunts, avoids recurring-payment friction and keeps the first purchase small enough to be an impulse buy.

----- ANSWER Y -----
I'd go with credits, not the $5/month plan. You basically made the case yourself: usage is sporadic, people are wary of recurring charges, and every answer you generate costs you AI money. Credits fit all three.

That's the split I argued for in my [2024 post on ditching subscriptions](https://newsletter.marclou.com/p/ditch-your-subscription): a one-time payment when the value is bounded, credits when usage creates real costs, and a subscription when people get value every single month. That was my take on my own products two years ago, not a universal rule. But a job hunt is a bounded thing. Your users want to stop needing you as fast as possible, ideally because they got hired.

The subscription has a hidden trap too. When I sold VirallyBot with annual billing, customers who didn't use it still churned; locking them into billing didn't create value ([my ten years of failures](https://newsletter.marclou.com/p/i-ve-made-3m-with-my-36-startups)). A job seeker who lands a role, or pauses for three weeks, will cancel, and you'll pay for that hesitation at checkout first.

Here's how I'd set it up. These are my suggestions, not tested numbers:

- **Free taste:** 1 or 2 answers after they upload a resume and paste a job description. The magic is "it actually used my CV and this job", so get them there before asking for money.
- **Starter pack:** around your $3 idea, priced in naira, no expiry.
- **Bigger pack:** more answers at a lower price per answer, for people in a heavy application week.

Before you pick X, run the math per answer. Example: $3 for 15 answers is $0.20 per answer gross. From that, subtract the payment fee (fixed per-transaction fees hurt small purchases a lot), your AI cost per answer including the resume and job description in the prompt, and any tax. Also decide now whether a "regenerate" costs a credit, because heavy regenerators can quietly eat your margin.

On Nigeria specifically, this is general reasoning rather than something I've documented: show prices in naira, use a local payment provider that supports cards, bank transfer and USSD, and lean on one-off payments. A one-off transfer sidesteps failed recurring card charges entirely, and a naira price doesn't make people do FX math in their head.

Creative alternatives worth considering:

| Option | How it works | Why it might fit |
|---|---|---|
| Job hunt pass | One payment, e.g. 30 days of answers with a fair-use cap, no auto-renew | Feels like "unlimited" during an intense search without a recurring commitment |
| Per-application bundle | One price covers every question in one application | Matches how users think ("this job"), not "answers" |
| Referral credits | Friend gets free answers, you get free answers | Job seekers talk to other job seekers constantly |
| Bulk credits for organizations | University career offices, bootcamps or recruiters buy credits for their people | Someone with a budget pays, users don't hit the price wall |

I wouldn't launch all of these. I'd ship the free taste, two packs and maybe the job hunt pass, then watch three things: share of visitors who pay, how many buy a second time within 30 days, and AI plus payment cost per paying user. If repeat purchases are strong, packs are working. If the pass outsells packs, check that the heaviest pass users still leave you a margin before you keep it.

If you want to go deeper on pack sizing, entry offers or refunds, you could invite the [Adapty Subscriptions Expert](/chat/adapty-subscriptions) into this chat.


=============== e02 ===============
QUESTION: I'm building a side-project app: a dashboard and taskbar widget for commute times. Live traffic data costs me about $2.50 per 1k calls, so one round-trip route updated hourly costs about $4/month in raw costs, and a user with 5 routes updating every 15 minutes could cost $80, before my cut. I thought about charging for usage so users tune down their usage (e.g., an active-hours setting), but all pricing advice says not to taxi-meter users. What pricing model works for a high-COGS consumer side project like this?

----- ANSWER X -----
The advice against "taxi-meter" pricing is right about the *user-facing* model, but you still need to control usage behind the scenes. For a high-COGS consumer app, the usual answer is:

**Flat subscription tiers defined by things users understand (number of routes, how "live" the data is, alerts), with a hidden fair-use budget per tier, and a lot of engineering to cut calls per user.**

Users never see a meter, and you never have an unbounded cost. Before pricing, though, I'd attack the COGS, because your numbers are mostly a polling problem.

## 1. Cut calls first, it changes the whole picture

Your figures assume 24/7 polling. Nobody needs traffic data at 3 a.m.

**Your current numbers at $2.50 per 1k calls:**
- 1 round trip, hourly, 24/7: 2 × 24 × 30 = 1,440 calls ≈ **$3.60/month**
- 5 round trips, every 15 min, 24/7: 10 × 96 × 30 = 28,800 calls ≈ **$72/month**

**With commute-window polling:**
Say you only poll the outbound leg every 10 minutes from 7:00 to 8:30, and the return leg the same way in the evening, on weekdays. That's ~9 calls per window, 18 per weekday, ~400 per month ≈ **$1/month per route**. That's more than 70% cheaper than hourly polling around the clock, and the data is *fresher* when it matters.

**Other levers:**
- **Active hours / commute windows as a feature, not a chore.** Ask "When do you usually leave?" during onboarding and set windows automatically. Learn from when the user opens the widget. Frame it as "smart refresh", not "save me money".
- **Poll only when someone is looking.** Refresh when the dashboard is open, the widget is visible or the machine is unlocked. Do one fetch on open instead of polling in the background.
- **Adaptive intervals.** If the travel time hasn't changed in the last few calls, back off (10 → 20 → 30 min). Speed up only near the departure time.
- **Skip weekends and holidays** unless the user opts in.
- **One call for the active direction.** Morning = outbound only, evening = return only.
- **Shop around for the provider.** Prices differ a lot, and some free tiers are big:
  - **Google Routes (traffic-aware "Pro" SKU):** 5,000 free events/month, then $10 per 1,000 ([Google pricing list](https://developers.google.cn/maps/billing-and-pricing/pricing)).
  - **Mapbox Directions:** 100,000 free requests/month, then about $2.00 per 1,000 ([freetier.co](https://freetier.co/directory/products/mapbox), [usagepricing.com](https://www.usagepricing.com/blueprint/mapbox)). Check whether the `driving-traffic` profile is billed the same in your account.
  - **TomTom Routing (traffic-aware):** listed at around $0.75 per 1,000 requests, with a shared free allowance that has been 2,500 non-tile requests/day on the freemium plan ([TomTom pricing](https://docs.tomtom.com/pricing), [developer summary](https://gotime.readthedocs.io/en/latest/pricing.html)).
  - A free allowance like 100k/month could cover your first few hundred users if polling is smart. Read each provider's terms on caching, storage and commercial use before you commit.

With smart polling plus a cheaper provider, a typical user probably costs you cents to a dollar or two a month, not $4–80. That makes normal consumer subscription prices work.

## 2. A pricing model that works

**Tiered subscription, with limits on routes and freshness:**

| Tier | What users see | What you control internally |
|---|---|---|
| **Free** | 1 route, refresh when you open it, morning snapshot | ~1–3 calls/day |
| **Plus** (e.g. $2.99/mo or $24/yr) | 3 routes, smart refresh during your commute windows, "leave now" alert | Commute windows, ~10-min interval, monthly call budget |
| **Pro** (e.g. $5.99–7.99/mo) | 10 routes, 5-minute refresh, multiple windows, calendar-based trips | Larger budget, adaptive backoff still on |

The prices are illustrative. Set them after you measure real calls per user, and aim for API cost under roughly 20–30% of net revenue (after store and payment fees).

Why this works:
- **Users pay for outcomes** ("know when to leave"), not for API calls. "Route slots" and "refresh speed" are easy to understand, like storage tiers in iCloud or Dropbox.
- **The expensive behaviour costs extra.** Faster refresh and more routes are exactly what drives your COGS, so they belong in the higher tier. CARROT Weather does something similar: its pricier Premium Ultra tier adds the data-intensive extras, such as more rain, lightning and storm-cell notifications and rapid data-source switching ([App Store listing](https://apps.apple.com/app/apple-store/id961390574)).
- **A fair-use cap protects you without a meter.** Each tier has an internal monthly call budget. If a user goes over, you don't bill them; you quietly slow refresh to 20–30 minutes for the rest of the cycle and show "Live refresh paused until X, upgrade for more." Very few people will hit it if the defaults are smart.
- **Push annual plans.** You get cash up front, churn is lower, and you can absorb a few heavy users.

## 3. Optional extras that fit a side project

- **Bring your own API key (power-user tier).** Let enthusiasts paste their own Google, TomTom or Mapbox key for unlimited routes, and charge a small flat fee or one-time unlock for the app itself. Your COGS for that user drops to zero. Developers and tinkerers, who are probably a big part of your early audience, will like it.
- **One-time "lifetime" app plus data subscription.** Some users hate subscriptions. You could sell the widget once and require a small subscription only for live traffic. That makes it clear the recurring fee covers a recurring cost.
- **Don't offer unlimited anything.** In a high-COGS product, "unlimited" attracts exactly the users who will cost you the most.

## Bottom line

1. Re-engineer polling first (commute windows, refresh only when visible, adaptive backoff), and benchmark TomTom or Mapbox against your current provider. That probably cuts your cost per user by 70–90%.
2. Charge a flat subscription with tiers based on routes and refresh speed, plus a free tier with on-open refresh only.
3. Enforce a hidden fair-use budget that slows refresh instead of billing extra.

Users get a predictable price and you get a predictable maximum cost, without ever showing a taxi meter.

----- ANSWER Y -----
I'd charge a flat price with clear, built-in limits, and spend most of my energy shrinking the cost per user first. Flat plans with limits aren't a taxi meter. A meter is a bill that moves every time someone looks at the screen. A plan that says "up to 2 routes, live during your commute" is a fixed price for a capacity people can understand.

The bigger lever, though, is that your costs are coming from refreshing data nobody is looking at. An hourly 24/7 refresh means most of those calls happen at 3am. So I wouldn't make "active hours" a setting users tune to save you money. I'd make it the product: commute times when you commute.

Here's the arithmetic at your $2.50 per 1,000 calls ($0.0025 per call). The commute-window row is my example assumption, not a measured pattern: two 90-minute windows on 22 weekdays, refreshing every 15 minutes, with only the relevant direction in each window.

| Setup | Calls per month | Raw cost per month |
|---|---|---|
| 1 round trip, hourly, 24/7 | 2 × 24 × 30 = 1,440 | $3.60 |
| 5 round trips, every 15 min, 24/7 | 5 × 2 × 96 × 30 = 28,800 | $72 (your ~$80 estimate) |
| 5 round trips, every 15 min, commute windows only | 5 × 12 × 22 = 1,320 | $3.30 |

Same "every 15 minutes" freshness when it matters, roughly a twentieth of the cost. Add refresh-on-open for the dashboard and a short cache when the same route is requested twice, and the worst case per user gets small and, more importantly, predictable.

Once the worst case is predictable, pricing gets easy. As an illustration only: a basic plan with 2 routes during your commute windows, and a bigger plan with 5 routes plus a couple of extra windows. Price each so the heaviest possible user on that plan still leaves you a margin. Nobody sees a running bill, and nobody can cost you $80.

That's how I think about pricing in general: make the offer something a customer understands in one read. When David and I talked through the pricing models we've tried over the years, fixed project prices, subscriptions, per-seat and one-time fees, the thread was keeping it understandable ([our pricing conversation](https://37signals.com/podcast/picking-pricing/)). One caveat: we had an established business funding those experiments, so our choices don't tell you what your users will pay or what margins you can carry.

And I'd attack the cost side hard because it's a side project. I've said that spending less gives you more room for mistakes and experiments ([business beyond profit](https://37signals.com/podcast/business-beyond-profit)). For you, that means a cost structure where one enthusiastic user can't turn your hobby into a monthly bill.

What I wouldn't do: a free tier with live traffic, or an "unlimited" plan. Both bring the unbounded cost back in. A short trial with the same limits as the basic plan is enough for people to see whether it works on their actual commute.

Pricing like this is also easy to change for new customers. Pick something reasonable, ship it, and adjust once you see how people actually use it ([how we treat reversible decisions](https://37signals.com/podcast/one-way-doors)). Just be careful with price increases on existing users; that part is harder to walk back.

If you want to dig into plan packaging or trial length in more detail, you could invite the [Adapty Subscriptions Expert](/chat/adapty-subscriptions) into this chat.


=============== e03 ===============
QUESTION: I ship my SaaS tomorrow and I'm stuck on pricing. It helps create and publish UGC 'hook + demo' videos promoting your product. Option 1 is a subscription with $19/mo to $99/mo tiers and credits that reset monthly; option 2 is a $99 one-time lifetime deal for early adopters with the same quota as the $19/mo plan. I worry an LTD attracts deal-hunters and kills future MRR, but subscription-only may slow early traction and feedback, and rendering and storage costs are low but not zero. Should I launch with a lifetime deal or a subscription?

----- ANSWER X -----
My recommendation: **launch with the subscription, and get early traction with a capped "founding member" offer instead of an open lifetime deal.** If you really want a lifetime deal, make it small, time-boxed and tightly limited. Don't make it your main launch offer.

## Why I'd avoid an open $99 LTD

- **The math is thin.** $99 is about 5 months of your $19 plan. Any early adopter who would otherwise have stayed subscribed for 6+ months is now a loss, and your best, most engaged users are exactly the ones who stay longest.
- **Your costs keep running.** Rendering and storage are cheap, but they're paid *forever* on a one-time payment. Storage also grows over time as old videos pile up. The founder of Octolens, who sold $200k on AppSumo, said the main worry was recurring hosting and AI costs. Their advice was to do an LTD only once you understand your costs well, and they added an inactivity clause so they weren't paying for abandoned accounts ([Octolens review](https://octolens.com/blog/200k-in-60-days-honest-review-of-appsumo-select-for-my-ai-b2b-saas-product-2024)).
- **Publishing makes it worse.** Your product posts to social platforms, so you depend on TikTok, Instagram and YouTube APIs that change often. Every API change is maintenance you owe LTD buyers indefinitely.
- **Support doesn't scale down with price.** A common complaint is that LTD buyers need as much support as paying customers, but won't spend more ([Lunadio](https://hn.jakechampion.name/reader/https://www.lunadio.com/blog/the-double-edged-sword-of-a-lifetime-deal), [Indie Hackers thread](https://www.indiehackers.com/post/what-do-you-think-of-appsumo-lifetime-access-deals-d26cfe06bd)).
- **Experienced founders are sceptical.** Rob Walling (MicroConf, TinySeed) says he's "bearish" on lifetime deals, with narrow exceptions such as founders with an existing audience or a viral loop ([Startups for the Rest of Us ep. 845](https://www.startupsfortherestofus.com/episodes/episode-845-lifetime-deals-revisited-building-is-not-the-hard-part-and-confirming-an-idea-is-worth-paying-for-rob-solo), [ep. 673](https://startupsfortherestofus.com/episodes/episode-673-lifetime-plans-vs-subscriptions-testing-an-idea-with-a-landing-page-and-more-listener-questions)).
- **The LTD market is cooling.** AppSumo's CEO said revenue fell about 50% over two years ([PPC Land, Feb 2026](https://ppc.land/appsumos-revenue-crashes-50-as-lifetime-deal-model-faces-existential-crisis/)). Buyers are more cautious, and LTD shoppers have learned to expect cheap, generous deals.
- **Wrong buyers, wrong feedback.** Deal hunters often buy to collect tools, use them briefly and then send loud feature requests. You want feedback from people who will pay monthly, because they're your future revenue.

The flip side: a subscription-only launch with nothing special can feel slow. The fix isn't an LTD; it's a reason to buy *now*.

## What I'd launch with tomorrow

**1. Your normal subscription ($19 / $49 / $99, credits reset monthly).** This is a sensible range for the category. Comparable AI UGC ad tools charge roughly $39–$149/month ([Creatify's pricing summary](https://creatify.ai/blog/the-8-best-ai-ugc-ad-tools-in-2026), [MakeUGC pricing via aivideopicks](https://aivideopicks.com/posts/arcads-vs-creatify-vs-makeugc.html)), so $19 is an easy entry price.

**2. A capped "Founding 100" offer.** Pick one of these:
- **Option A, founding annual plan:** $99 for the first year of the $19 plan (about 57% off), then a locked-in founding price (for example $12–15/month or $129/year) for as long as they stay subscribed. You get the same $99 upfront as with the LTD, but the customer stays a recurring customer, and you get a renewal test after 12 months.
- **Option B, lifetime price lock:** 40–50% off any plan, for life, as long as they stay subscribed. This rewards loyalty rather than one-off deal hunting.

Cap it at 100 seats or end it after 7–14 days, and show the counter. Scarcity gives you the urgency an LTD would have.

**3. A free trial or a few free credits** (for example, 1–3 videos) so people get to an "aha" render before paying.

**4. Ask for feedback in exchange.** Founding members get a private channel or a direct line to you. Ask for one 15-minute call in week 2. That gets you the "early traction and feedback" you wanted from the LTD.

## If you still want an LTD, guardrails

Some founders do use a small LTD to fund early development. If you go that way:

- **Cap it hard**, for example 50–150 codes, and stop it before you have strong MRR.
- **Price it higher than $99.** At 5 months of revenue it's too cheap. Something like $149–$249 for the $19 quota (8–13 months of revenue) is more defensible, or offer stacked tiers.
- **Define the quota precisely:** X credits per month, reset monthly, with no rollover and no "unlimited".
- **Exclude future premium features.** Write "includes features of the Starter plan as of [date]". New AI models, extra publishing integrations and team seats should be paid add-ons. That's also your upsell path.
- **Add storage retention** (for example, renders deleted after 90 days unless downloaded) and an **inactivity clause** like Octolens did.
- **Sell it yourself**, not through a marketplace. AppSumo-style marketplaces can take a large share of revenue: Octolens reported roughly 70% going to AppSumo, and a $200k gross became about $40k net after refunds ([Octolens](https://octolens.com/blog/200k-in-60-days-honest-review-of-appsumo-select-for-my-ai-b2b-saas-product-2024)).

## Quick decision check

- **You need cash now to survive or keep building** → a small, capped, guarded LTD is acceptable.
- **You want traction, feedback and a real MRR base** (sounds like you) → subscription + Founding 100 annual offer.
- **You have no audience to sell to** → neither pricing model will fix that. Put most of your launch energy into distribution: demo videos made *with* the product, communities of app and e-commerce founders, and DMs to people already running UGC ads.

**Bottom line:** ship the subscription tomorrow with a 100-seat founding annual deal ($99 for year one, then a locked-in founding price). You keep almost all of the LTD's launch appeal, you avoid permanent obligations, and you find out after 12 months who actually values the product enough to renew.

----- ANSWER Y -----
I'd launch with the subscription and skip the open-ended lifetime deal. Your product has the exact profile that makes LTDs painful: every user keeps costing you something every month, and the quota you'd be giving away resets monthly, forever.

Quick math on option 2: $99 is about 5.2 months of the $19 plan. After that, each lifetime user is pure cost with zero revenue attached: rendering, support, any publishing API you depend on, and storage. Storage is the sneaky one, because rendered videos pile up. A lifetime user is more expensive to you in year two than in month one.

In my October 2024 piece on [ditching subscriptions](https://newsletter.marclou.com/p/ditch-your-subscription), I argued that one-time pricing can remove commitment friction for some small products, that credits fit variable AI costs, and that recurring value justifies a subscription. That's a two-year-old opinion, not a law. But your tool lands clearly on the subscription + credits side: people need fresh hook + demo videos every week, and each one costs you compute.

Same idea when I launched hosted MailCheap: I priced it around email-send volume, the thing that actually drives the cost ([launch post](https://newsletter.marclou.com/tweets/i-vibe-coded-mailcheap-and-it-s-83-cheaper)). Your credits already do that. Don't break it with an unlimited-time version of the same quota.

On the feedback worry, I think the LTD actually hurts you. It brings cash and signups, but it hides the signal you need most right now: do people come back and render again in month two? Upfront money isn't proof the product works. In my [ten years of failures retrospective](https://newsletter.marclou.com/p/i-ve-made-3m-with-my-36-startups), customers of my bot product churned even on annual billing. Locking in the payment didn't fix that they weren't getting enough value.

A monthly subscriber who cancels tells you something. A lifetime buyer who stops rendering tells you nothing, and you're still paying for their files.

What I'd do tomorrow (these are my suggestions, not tested numbers):

1. Ship your $19 to $99 tiers with monthly credits.
2. Add a capped founding offer to get early momentum without the forever liability, for example the first 50 customers keep their launch price for as long as they stay subscribed, or an annual plan with two months free.
3. Show real output on the landing page: a few finished hook + demo videos made with the tool, so people see the result before paying.
4. Set a storage rule now, like keeping rendered files for 90 days with a download option, so cost doesn't grow silently.

If you still want to run an LTD later, price it from your worst-case cost, not from the $19 plan. Here's an illustrative check, using made-up costs you'd replace with yours:

| Your monthly cost for a user who maxes out the $19 quota | Months until $99 is used up |
|---|---|
| $2 | ~50 |
| $5 | ~20 |
| $10 | ~10 |

That's before payment fees and support time. If the number of months looks short, the deal is a loan you're paying interest on. If you do it, cap the seats, put a fair-use limit and storage limit in the terms, and consider selling a one-time credit pack instead of "monthly credits forever."

The signal that would change my answer: after two or three weeks, you have real traffic and activation but almost nobody pays. Before reaching for an LTD then, talk to the people who bounced. "Too expensive" and "I didn't get what it does" need different fixes.

If you want to go deeper on credit tiers and churn math, you could invite the [Adapty Subscriptions Expert](/chat/adapty-subscriptions) into this chat.


=============== e04 ===============
QUESTION: I built and released an Android app. People are downloading but not subscribing; there's no free trial, but there is a 30-day money-back guarantee. I have very little data because it's new and I can't market it efficiently yet. How do I know if it's too expensive, i.e., how many downloads without subscriptions is enough to conclude the price is the problem?

----- ANSWER X -----
There isn't a number of downloads that proves price is the problem, because downloads are the wrong denominator. Someone who never reached your paywall, or reached it before seeing any value, didn't reject your price. They rejected something earlier.

So the first job is to find where people actually stop. I'd instrument these steps on Android before changing anything:

```sauce-visual
{"type":"flow","title":"Where non-subscribers drop","steps":[{"label":"Download","detail":"Install from Google Play."},{"label":"First useful moment","detail":"They finish onboarding and see a real result."},{"label":"Paywall view","detail":"They see the price and the guarantee."},{"label":"Plan tap","detail":"They pick a plan and open the Play billing sheet."},{"label":"Purchase","detail":"They complete payment."},{"label":"Kept after 30 days","detail":"Net of money-back refunds."}]}
```

Each break points to a different problem. If few people reach the paywall, that's activation, not price. If many see the paywall and close it immediately, they probably don't yet believe the app is worth paying for. If they tap a plan, open the billing sheet and back out, that's the strongest sign that the price itself (or the payment step) is the issue.

Once you're counting paywall views, here's a rough way to decide when "nobody bought" means something. This is basic statistics, not something from my own experience: if you get zero purchases out of n paywall views, you can be about 95% confident the true conversion rate is below 3 ÷ n.

| Paywall views with zero purchases | You can be ~95% sure conversion is below |
|---|---|
| 150 | 2% |
| 300 | 1% |
| 600 | 0.5% |

Pick the minimum conversion rate that would make the app worth running for you, then wait for that many paywall views. Even then, it tells you the paywall isn't converting. It doesn't tell you why.

With so little traffic, conversations will answer the "why" much faster than numbers. At BoldVoice, every employee does two user interviews a week, which I mentioned when I [talked about the Sub Club episode](https://linkedin.com/posts/anadalakra_ive-listened-to-sub-club-for-years-so-being-activity-7506042713255854082-yEgL). For you, I'd reach out to 5 to 10 people who downloaded and didn't subscribe. Ask what they were trying to do, what they compared you to, and what happened when they saw the price. Ask about what they actually did, not "would you pay $X?", because hypothetical answers are unreliable.

Be careful with "too expensive" answers too. When Mimo surveyed people who cancelled trials, price came up a lot, but Ekaterina Gamsriegler said some users simply saw too little extra value in Pro ([Mobile User Acquisition Show](https://mobileuseracquisitionshow.com/episode/monetization-subscriptions-ekaterina-gamsriegler-shpadareva/)). "Too expensive" often means "not worth it yet."

The thing I'd look at first is your setup: no trial and no free experience means people are asked to pay before they've felt anything. On BoldVoice we charged from the start, and I'd still defend that, because it shows you who your real audience is. But when we made the paywall non-dismissible and pushed a discount, trial starts went up and the refunds outweighed the gain. We went back to giving a limited day-one experience, including the assessment results, before asking for a trial to continue ([Sub Club interview](https://subclub.com/episode/why-boldvoice-charged-from-day-1-and-ignored-the-duolingo-freemium-playbook-anada-lakra)).

A 30-day money-back guarantee isn't the same as that first taste of value. My guess (not something I've measured on Android) is that many people won't pay first and trust a refund later, especially from a new app they've never heard of. So before you lower the price, I'd test letting people reach one meaningful result for free, then showing the paywall. Google Play also supports free trials and introductory offers if you'd rather test that route.

Whatever you test, judge it on net revenue per paywall viewer after refunds, not on purchase count. With a 30-day guarantee, you won't know the real number until that window closes for each cohort, which is annoying when you're impatient for results, but early purchases can look better than they are.

Two things would help me be more specific: what does the app do and for whom, and where are the downloads coming from right now? A chunk of curious, low-intent installs from one channel can look exactly like a pricing problem.

If you want a second opinion on trial and pricing structure, you could invite the [Adapty Subscriptions Expert](/chat/adapty-subscriptions) into this chat.

----- ANSWER Y -----
Short answer: no download count will tell you on its own that price is the problem. Zero subscriptions after N downloads tells you that *something* in the funnel is broken. It doesn't say whether that's price, perceived value, paywall placement or the way the offer is framed. You can still use statistics to judge when "zero" stops being bad luck, and then use a few cheap tests to work out whether price is the cause.

## 1. When does "0 subscribers" become meaningful?

Use the **rule of three**. If you've had 0 conversions in N independent users, the 95% upper bound on your true conversion rate is about **3 / N**.

| Downloads with 0 subs | Your true conversion rate is probably below… |
|---|---|
| 50 | ~6% |
| 100 | ~3% |
| 300 | ~1% |
| 1,000 | ~0.3% |

Compare that bound with realistic benchmarks:

- On **Android**, RevenueCat's median download-to-paid conversion by day 35 is **0.9%**, against 2.6% on iOS ([RevenueCat, Android paywall gap](https://www.revenuecat.com/blog/engineering/android-paywall-gap)). So Android converts badly even when things are working.
- Paywall type changes the benchmark a lot. **Hard-paywall** apps convert downloads to paid at a median **10.7%**, against **2.1% for freemium** apps ([RevenueCat, hard paywall vs freemium](https://www.revenuecat.com/blog/growth/hard-paywall-vs-freemium)). Those are cross-platform medians, so expect Android to come in lower.

So, roughly:

- **Hard paywall (you have to pay to use the core feature):** at ~5%, you'd expect a few subscribers within 100 downloads. Having **0 after ~100 downloads** is a real signal that something is wrong.
- **Freemium / soft paywall:** with an expected rate around 1% on Android, you need **~300+ downloads** before 0 subs means you're below the median. Even then you'd only be "below the median", not certainly broken.

One caveat: the right denominator is **people who saw the paywall**, not downloads. If only 30% of installers ever reach it, 300 downloads is really 90 paywall views, which is too few to conclude anything.

## 2. Split "price problem" from "value problem"

Log these events (Firebase or any analytics tool works):

1. Install → onboarding finished
2. **Paywall viewed**
3. **Plan tapped / Subscribe tapped** (this launches the Google Play billing sheet)
4. **Billing sheet cancelled** (Play Billing returns `USER_CANCELED`) vs purchase completed

Then read the drop-offs:

| Where people drop | Most likely cause |
|---|---|
| Few people reach the paywall | Activation/onboarding problem, not price |
| They see the paywall and close it straight away | Value isn't clear yet, or the price looks high next to what they've experienced |
| **They tap Subscribe, see the final price in the Play sheet, then cancel** | **The strongest "price or commitment" signal you can get** |

Add a one-question survey when someone dismisses the paywall: *"What stopped you?"* with the options: Too expensive / I want to try it first / Not sure it works for me / Just browsing. With small numbers, 20–30 answers are worth more than 1,000 silent downloads. Also try to talk to 5–10 users who installed but didn't pay. With your current volume, that's the fastest way to learn.

## 3. Your "30-day money-back guarantee" is probably doing very little

This may be your actual problem. A money-back guarantee is a web-checkout tactic. On Android:

- The user decides in the **Google Play billing sheet**, which shows the price and renewal terms. Your guarantee isn't there.
- Google's own policy sends users to Google for refunds within 48 hours and to the **developer** after that ([Google Play refund policy](https://support.google.com/googleplay/answer/15574908)). So "30-day money-back" means "email a developer you've never heard of and hope". That doesn't lower the perceived risk much.
- Play users are used to the **native free trial**. It shows up in the billing sheet and doesn't depend on trusting you.

RevenueCat's data shows Android trial starters convert to paid at **32.5%**, the same rate as iOS. The gap between the platforms is in how many people start a trial or purchase in the first place ([RevenueCat](https://www.revenuecat.com/blog/engineering/android-paywall-gap)). The same data shows longer trials convert better: 42.5% for 17–32-day trials against 25.5% for trials of 4 days or less ([RevenueCat 2026 benchmarks](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026)).

**My recommendation:** before you cut the price, add a free-trial offer to your base plan in Play Console (start with 7 days). Keep the guarantee as a trust line on the paywall if you like. A trial removes the "is this worth it?" risk, and that's often what people mean when they say "too expensive". If people start trials but don't convert, you've learned the product isn't delivering enough value. Nothing in that result would point to the price.

## 4. If you want to test price directly

- Google Play's built-in **price experiments** were launched for **in-app products**. RevenueCat notes they didn't cover subscriptions ([Google announcement](https://android-developers.googleblog.com/2023/05/price-experiments-in-play-console.html), [RevenueCat recap](https://www.revenuecat.com/blog/engineering/google-i-o-2023-the-make-more-money-on-android-round-up.md)). Check the current Console before you rely on that. For subscriptions, use a paywall A/B tool such as RevenueCat Experiments, or run a **sequential test**: two weeks at price A, then two weeks at price B, with the same traffic sources.
- With low volume, **test a big jump**, such as 40–50% cheaper, or add a cheaper weekly or annual-equivalent plan next to the current one. A $9.99 vs $8.99 difference will never reach significance at your volume. A large gap shows up much faster.
- Compare **revenue per paywall view**, not just conversion rate. A lower price that doubles conversion but halves revenue per user hasn't helped.

## A practical decision rule

Price is likely the issue if, after roughly **150–300 paywall views** (not downloads):

- people reach the paywall and tap Subscribe, then cancel at the Play billing sheet, **and**
- "too expensive" is the most common survey answer, **and**
- a trial or a much cheaper plan clearly lifts conversions.

If people mostly never reach the paywall, or say "not sure it works", fix onboarding and the moment they first see value before you touch the price.

If you share what the app does, your current price and plan length, and where the paywall appears, I can suggest a specific trial length and price points to test.


=============== e05 ===============
QUESTION: I launched a B2C SaaS 8 days ago and I'm testing Google Search Ads on a $60 total budget; it's my first time using Google Ads. So far: 223 impressions, 9 clicks, 4% CTR, $1.93 CPC, $17.35 spent. The B2C SaaS averages I found are 2.09-3.49% CTR and $1.70-$3.80 CPC. What does this mean for my campaign, or is it still too early to conclude?

----- ANSWER X -----
It's too early to judge the campaign, and CTR and CPC were never going to give you the verdict anyway. So far you've learned that your ads show, people click at a reasonable rate and clicks cost roughly what you expected. You haven't learned whether Google Ads can bring you paying customers at a cost that works.

Your numbers add up: 9 clicks from 223 impressions is a 4.0% CTR, and $17.35 over 9 clicks is $1.93 per click. But 9 clicks is a tiny sample. A couple of clicks either way would move your CTR anywhere from about 3% to 5%, so "above the benchmark" isn't something I'd lean on. I also can't vouch for those averages; they blend very different SaaS products, keywords and markets.

The question I'd ask first is what those 9 people did after they clicked. The chain that matters is CPC, then paid conversion rate, then cost per acquisition (CPA), then what a customer is worth to you. At a $2 CPC, a 5% conversion rate gives you a $40 CPA, and at 2% it's $100 ([my breakdown of CPC, paid conversion rate, CPA and margin](https://x.com/lifemaximised/status/2111000099731968397)). And a signup rate isn't a paid-customer rate, so be clear which one you're measuring.

Here's what that looks like at your CPC, using your full $60 (about 31 clicks):

| Click-to-paid rate (illustrative) | CPA at $1.93 CPC | Expected paying customers from ~31 clicks |
|---|---|---|
| 1% | $193 | about 0.3 |
| 2% | $96.50 | about 0.6 |
| 5% | $38.60 | about 1.6 |
| 10% | $19.30 | about 3.1 |

Those rates are examples, not benchmarks or a forecast. The point is that even if the campaign works, a $60 test will most likely produce somewhere between zero and a few customers, so one sale or no sale won't prove much either way.

It can still tell you useful things, though. I'd use the remaining $42.65 like this:

1. **Confirm tracking first.** Make sure a signup (and ideally a paid conversion) is recorded once per action, with the right value, and is the goal the campaign is actually optimizing for. I'd always audit this before adding spend ([conversion tracking before increasing Google Ads spend](https://www.youtube.com/watch?v=xEHhWC4GomE)). If nothing is tracked yet, that's today's fix.

2. **Read every search term.** With 9 clicks you can literally read them all. Are these people with the problem you solve, or researchers, job seekers and people looking for a competitor? If any searched your own brand name, keep those separate: branded clicks inflate CTR and aren't new acquisition ([separating branded demand from prospecting](https://www.youtube.com/watch?v=UM2Q-OBwGCQ)). Add negatives for anything irrelevant.

3. **Check the landing page matches the search.** If someone searches a specific problem, send them to a page that explains how your product solves that problem, not a generic homepage ([matching a problem-led search to its landing page](https://www.linkedin.com/videos/max-crakanthorp_heres-how-you-can-get-cheaper-clicks-in-activity-7383849075550375936-cjQ1)).

Since it's your first campaign, also check the campaign's network and location settings so you know your clicks are coming from Google Search in the countries you actually want. Partner and display inventory can behave very differently from Search, so it's worth confirming what's switched on in your account.

For the rest of the budget, I'd keep spend on your tightest, highest-intent keyword group with a matched landing page. The decision metric is cost per signup, then whether any signup pays. If most search terms turn out to be irrelevant, fix targeting before reading anything into conversion rate, because conversion data from the wrong traffic tells you nothing. And don't scale just because CTR looks good; add budget only once results hit your target and budget is the thing holding you back ([scaling in stages after validating economics](https://x.com/lifemaximised/status/2111510884178895078)).

What would change my view is your economics. Work out what a customer is worth over a payback window you're comfortable with, then divide your CPC by it to get the click-to-paid rate you need. For example, if a customer is worth $50 to you, at $1.93 per click you'd need roughly 3.9% of clicks to become paying customers just to break even on ad spend. Tell me your price and that window and I'll run it with you.

----- ANSWER Y -----
It's too early to judge whether the campaign *works*. What you can say is that nothing looks broken. And the metric that decides the campaign isn't CTR or CPC. It's whether those clicks turn into paying users at a cost you can afford.

## What your numbers actually tell you

**CTR (4%, 9 clicks / 223 impressions).** The sample is tiny. A 95% confidence interval on 9/223 runs from about **2.1% to 7.5%**. Your "true" CTR could be anywhere from below average to excellent. You can say people aren't ignoring your ad, but you can't say much more. Also, benchmarks vary a lot by source. The latest WordStream/LocaliQ report (Apr 2025–Mar 2026, Google + Microsoft search ads, 20 industries) puts the all-industry average CTR at **6.64%**, with CPC at **$5.42** and conversion rate at **8.18%** ([Search Engine Journal summarizing WordStream/LocaliQ](https://www.searchenginejournal.com/what-a-good-ctr-for-google-ads/492785/)). Next to that, your CTR is ordinary and your CPC is cheap. Treat any benchmark comparison as rough context, not a verdict.

**CPC ($1.93).** That's fine in absolute terms, but whether it's "good" depends on your economics, not on an industry average. Work out your **break-even CPC**:

> Break-even CPC = (revenue per customer) × (click-to-paying-customer rate)

Example: if a customer is worth $40 over their lifetime and 3% of visitors end up paying, you can afford about **$1.20 per click**. At $1.93 you'd lose money on every customer. If a customer is worth $150, you have plenty of headroom. Run this with your own numbers. It's the most useful thing you can calculate right now.

**Budget reality.** At ~$1.93/click, your $60 buys about **31 clicks total**. If 3–10% of visitors sign up (free signup or trial), that's maybe **1–3 signups**, and quite possibly zero paying customers. A $60 test can't validate your customer acquisition cost. That's a limit of the budget, not a problem with your campaign. A common rule of thumb is to spend at least 2–3× your target cost per acquisition before judging a keyword or ad.

## What the $60 *can* tell you, so use it for that

1. **Is conversion tracking working?** Make sure signups (and purchases, if possible) are set up as conversions in Google Ads, or imported from GA4. Without this, you're judging on clicks, which is the wrong goal.
2. **Search terms report.** Look at the actual queries that triggered your ads. With broad match, a first-time account often pays for loosely related searches. Add negatives, and consider phrase or exact match on a few high-intent keywords (e.g. "[your category] app", "alternative to [competitor]").
3. **Network settings.** Google includes **Search partners** by default in new Search campaigns ([Google Ads Help](https://support.google.com/google-ads/answer/1722047)), and Display expansion has historically been on or recommended too. For a small test, use Google Search only so the data is clean.
4. **Landing-page behavior.** Install a free session recorder (e.g. Microsoft Clarity) and watch every paid visitor. With 31 visits you can literally see whether people scroll, reach pricing, start signup, or bounce in 5 seconds. With traffic this small, that tells you far more than conversion-rate math.
5. **Message match.** Does the headline of the landing page repeat the promise from the ad and the keyword? A mismatch here is the most common reason paid search clicks don't convert.

## How to read the result when the budget runs out

| Outcome after ~30 clicks | Interpretation |
|---|---|
| 0 signups, most visitors bounce quickly | Keyword/ad intent doesn't match the page, or the page doesn't convince. Fix before spending more |
| 0 signups, visitors scroll and look at pricing | Interest is there. Test the offer, pricing or signup friction |
| 1+ signups | Promising signal. Increase budget on the keywords that converted and track whether signups become paid |

**Bottom line:** your CTR and CPC are in a normal range, so nothing is broken. You don't yet have the data to know whether Google Ads is profitable for you. Use the rest of the $60 to clean up targeting and learn what visitors do. Then decide whether a bigger test (enough budget for at least ~20–30 signups) is justified by your break-even CPC.

If you share your price, your free-to-paid model, and the keywords you're bidding on, I can help estimate your break-even CPC and tighten the keyword list.


=============== e06 ===============
QUESTION: I built a website in 20 hours that turns a user's selfie into AI photos for dating apps: 3 watermarked photos for free, then a pack of 25 photos for $9.99. I spent $202 on Google Ads: 123 clicks at 8.0% CTR and $1.64 per click, 37 people made free photos, and 2 purchased. Next I want to try Meta Ads and copy competitors' long-running creatives from the Meta Ads Library. Is that a good plan, and how do I achieve a good conversion rate on the website?

----- ANSWER X -----
Trying Meta is reasonable, since this is a very visual, before-and-after product, and that suits Meta. But Meta won't fix the real problem in your numbers, which is the **unit economics**. Fix those first, or Meta will lose money just as fast.

## 1. What your Google numbers are telling you

| Step | Number | Rate |
|---|---|---|
| Clicks | 123 | 8.0% CTR (strong) |
| Made free photos | 37 | **30% of clicks** (good) |
| Purchased | 2 | **5.4% of free users**, 1.6% of clicks |
| Cost per buyer | $202 / 2 | **~$101** |
| Revenue per buyer | | $9.99 |

You're paying about 10× what each customer is worth. Two things to note:

- **The top of the funnel works.** An 8% CTR and 30% of visitors trying the free tier mean the hook ("better dating photos from a selfie") lands.
- **Two purchases is a tiny sample.** The 95% confidence interval on 2/37 runs from roughly **1.5% to 18%**, so your true free-to-paid rate is very uncertain. But even at the optimistic end, $9.99 doesn't work.

The break-even math at $1.64/click and $9.99 is roughly: $9.99 ÷ $1.64 ≈ 6 clicks per sale. That means **~16–17% of all clicks would have to buy**. No ad channel gets you there for a cold, one-time purchase. So the biggest lever is **revenue per customer**, not the ad platform.

## 2. Fix the price/offer before you scale any channel

Look at what the market charges for the same job:

- **ROAST** lists **$39/mo for 40 AI dating photos**, with unlimited retakes and a "we'll improve or refund" promise ([roast.dating](https://roast.dating/ai-photos)).
- **Photo AI** sells dedicated Tinder/Bumble/Hinge packs on plans "from $9/mo billed yearly", so it's a subscription, not $9.99 once ([photoai.com](https://photoai.com)).

At $9.99 you're likely **underpriced**, and a low price can even signal low quality for something as personal as your dating photos. Test something like:

- **Starter $19:** 25 photos
- **Most popular $29:** 50 photos, more styles/locations, 1 free reroll
- **Premium $49:** 100 photos, all styles, priority generation, plus a profile-photo-order guide

Even if conversion drops a bit, average order value going from $10 to ~$30 triples what you can afford to pay per click. Add a clear **money-back guarantee** ("not happy with any photo? full refund"). With your margins it costs little, and it removes the main fear ("what if they don't look like me?").

## 3. How to raise free-to-paid conversion

The free preview is your sales page. Most of your conversion happens there.

**Make the free result as good as possible**
- Ask for **3–5 selfies** instead of one. A likeness that's off is the #1 reason people won't pay.
- Make the 3 free photos **your best, varied styles** (e.g. one outdoor, one bar or restaurant, one hobby shot), not random picks.
- Let users choose a vibe or style before generating, so the result feels tailored.

**Show what they'll get**
- After the free 3, show a **blurred or locked grid of the full pack** in their own likeness. You could pre-generate low-res versions if your per-image cost allows. Seeing "22 more of *you* waiting" converts much better than an abstract "25 photos for $9.99".
- Show a few before/after examples from real customers (with permission) and a short "how people use these on Hinge/Tinder" note.

**Remove purchase friction**
- One-click checkout with **Apple Pay / Google Pay** (e.g. Stripe Checkout), and no account creation before payment.
- Add **privacy** reassurance next to the buy button: "Your selfies are deleted after X days, never used for training". That's a big hesitation for a face-upload product.

**Recover the 35 who didn't buy**
- Collect email before you deliver the free photos ("we'll email your photos"). Then send a 2–3 email sequence over 3 days: your photos are ready → see examples → time-limited discount. For one-time-purchase AI photo products, this often recovers a meaningful share of sales at no ad cost.

**Measure each step:** landing → upload → free photos viewed → pricing viewed → checkout started → purchased. Then watch sessions with a free tool like Microsoft Clarity. With 37 users, watching recordings tells you more than any percentage.

## 4. Copying competitors from the Meta Ads Library: yes, but carefully

**What works:**
- Look for ads that have been **running for weeks or months**, and for **angles several competitors use at the same time**. Several guides note that multiple competitors running a similar angle is a stronger signal than a single long-running ad ([Billo](https://billo.app/blog/meta-ad-library/), [Mida](https://www.mida.so/blog/meta-ads-library)).
- Know the limit: the library shows that an ad exists and how long it has run. It doesn't show whether it's profitable ([Get Ryze](https://get-ryze.ai/blog/meta-ads-library)). Treat what you find as hypotheses to test.

**What to avoid:**
- **Don't copy the actual assets.** Reusing competitors' images, videos, or customers' faces risks copyright/likeness complaints and ad rejections. Copy the *structure*: the hook, the before/after format, the offer, the CTA. Then make your own with your own or volunteer before/afters.
- **Meta policies that bite in this niche:**
  - **Dating ads need Meta's prior written permission** ([Meta Dating Ads policy](https://transparency.meta.com/policies/ad-standards/restricted-goods-services/dating-ads/)). You're a photo tool, not a dating service, but heavy "dating" framing could get your ads classified as dating ads. Position the product as "profile photos" or "photos that look like you on your best day".
  - **Personal attributes:** copy like "Single? Your photos are why you're not getting matches" can be rejected for asserting personal attributes ([Meta policy](https://transparency.meta.com/policies/ad-standards/objectionable-content/privacy-violations-personal-attributes/)). Write "Get dating-app photos you actually like", not "*You* are single".

**How to run Meta on a small budget:**
- Install the Meta Pixel plus the Conversions API, and track both "free photos generated" and "purchase".
- At ~$100 per purchase, you won't get the ~50 conversions per week commonly cited for exiting the learning phase ([Lebesgue](https://lebesgue.io/blog/facebook-ads-learning-phase/)). So at first, **optimize for the free-generation event** (cheaper, more volume), then switch to purchase once you have volume.
- Test **3–5 creative angles**, one ad set, broad targeting, ~$20–30/day. Short UGC-style before/after videos and carousels ("my selfie → 6 of my AI photos") are the natural formats here.

## Recommended order

1. **This week:** raise the price and add tiers, add the guarantee and privacy line, collect emails, set up the abandoned-preview email flow, and add funnel tracking.
2. **Re-run a small Google test** on your best keywords to see whether revenue per click improved. Your Google traffic is already high-intent, which makes it a cleaner test.
3. **Then launch Meta** with 3–5 original creatives modeled on proven competitor angles, optimizing for free generations at first.

A realistic goal: get revenue per click above your cost per click (above $1.64 on Google) before you put real money into any channel. With ~$30 average orders and email recovery, that becomes possible. At $9.99 with no follow-up, it almost certainly isn't.

----- ANSWER Y -----
I'd hold off on Meta for now. Your traffic isn't the main problem; what happens after people try the product is. Switching channels won't fix that, and copying competitors' ads is the wrong way to find out.

Here's your funnel with your own numbers:

```sauce-visual
{"type":"bars","title":"Your Google Ads funnel","unit":"people","basis":"user","items":[{"label":"Clicks","value":123},{"label":"Made free photos","value":37},{"label":"Bought the $9.99 pack","value":2}],"caption":"User-reported numbers from $202 of Google Ads spend."}
```

About 30% of clicks made free photos (37 of 123), which is a decent sign that the promise lands. Then only 2 of 37 paid, about 5%. That's where the money leaks.

The math is rough right now. You spent $202 to make $19.98 in gross sales, before payment fees and the AI cost of generating photos for 37 people. That's about $101 per buyer for a $9.99 product. To break even on ad spend alone at $1.64 per click, roughly 16% of clicks would need to buy. You're at about 1.6%, so you're around 10x short.

Two purchases is also a tiny sample. One more buyer would change your rate by 50%, so don't read too much into the exact number. But a 10x gap is big enough that cheaper Meta clicks are very unlikely to close it on their own. That's my inference, not a measured Meta result.

## On copying long-running competitor ads

Studying ads is smart. Copying them isn't. A long-running ad in the Ads Library tells you someone kept paying for it, not that it's profitable or that it would work with your price and funnel. Marcus Burke's [format-research workflow](https://www.linkedin.com/posts/marcusburke_61-ai-workflows-to-scale-meta-from-your-ugcPost-7524404014097285120-1j00/) treats ad longevity as a discovery signal: group the recurring structures, then write original briefs, rather than reusing someone's footage.

That's how I approached it too. For CodeFast, I studied ads that grabbed my attention and adapted a restaurant ad's format to my own product. I reported that version brought in revenue with a positive return, while lots of my DataFast marketing experiments failed ([learning ad structure through experiments](https://newsletter.marclou.com/p/watch-more-ads)). The structure I used: a hook, one specific problem, the product as the solution, proof, then one next step.

For your product, an original version could look like this:

- **Hook:** "Your best dating photo is a blurry group shot from 2019."
- **Problem:** bad lighting, same pose, a friend cropped out of the frame.
- **Solution:** upload one selfie and get a full set of photos in different settings.
- **Proof:** a real before/after from someone who agreed to it, labeled as AI-generated.
- **Next step:** "Try 3 photos free."

Keep the demo truthful and don't imply guaranteed matches. Dating-adjacent ads and anything that calls out someone's personal situation can run into ad rules, so check Meta's current policies before you write the copy.

## Getting the conversion rate up

This is my advice, not something from your data yet. Your 3 watermarked free photos are basically a limited-credit free tier, which is one of the alternatives to a permanent free plan I've written about for solo founders ([alternatives to an unlimited free plan](https://newsletter.marclou.com/p/3-alternatives-to-free-plans-for-solopreneurs); that post is from January 2024, so treat the specifics as dated). The setup is fine. The question is why 35 people saw their free photos and walked away.

1. **Ask them.** If you have their emails and permission to contact them, send one short question: "What stopped you from getting the 25-photo pack?" A handful of replies will teach you more than another $200 of ads.

2. **Look at the free photos yourself.** In this product, quality is the conversion rate. If the 3 free results look off (weird hands, not quite your face), nobody pays for 25 more. Sign up from scratch like a new user and judge honestly; I do that with my own onboarding to find friction ([onboarding is killing your SaaS](https://newsletter.marclou.com/p/onboarding-is-killing-your-saas)).

3. **Make the paid pack feel concrete.** Right after the free photos, show what the 25 include: settings, outfits, styles, ready for a profile. People can't buy a number.

4. **Revisit the price.** At $9.99 one-time, you need a very cheap buyer for paid ads to work. One-time pricing can remove commitment friction ([my case for ditching subscriptions where it fits](https://newsletter.marclou.com/p/ditch-your-subscription), from October 2024), but your AI costs scale with usage. I'd test a bigger pack at a higher price next to the current one and compare revenue per free user, not just the number of buyers.

My one next step: pause paid spend, fix the free-to-paid step with the 35 people you already have, then restart a small capped test. A decision rule I'd use (my example, adjust to your costs): keep going only if revenue per click gets close to what a click costs you, after fees and generation costs. Once that works on Google, Meta becomes a fair test of a second channel instead of a way to lose money faster.


=============== e07 ===============
QUESTION: We built a $20/month SaaS in a vertical where competitors make millions; we confirmed demand and made about $500, but that came from a single platform that has since shut down, so our website and app now get almost no traffic. I'm posting on LinkedIn and started a blog, but that could take 6-12 months. I can spend about $300/month on Google Ads, but it brings low-intent traffic and has never produced a subscriber for us, and creators on X quoted $3k-$10k per post while small YouTubers ask $200-$500 per mention. How do founders without a network or VC funding get traffic and distribution that leads to purchases?

----- ANSWER X -----
With $300 a month and no network, I'd stop paying for broad traffic and go to the buyers by hand. A vertical where competitors make millions is actually good news: the people who pay for this already exist, you can name them, and you can reach them one by one.

Start with the $500. Those buyers came from a specific place, so email every one of them and ask what they were looking for, what they used before, and why they picked you. That platform was just one spot where your buyers gathered. Their answers tell you where else they hang out and which words they use, and your outreach, landing page and ads all need that anyway.

### 1. Personalized outreach, every day

In my first-customer guide I listed launches, carefully personalized outreach, building an audience and free tools as the main routes, and the outreach point was simple: short and specific beats generic volume ([how to get your first customer](https://newsletter.marclou.com/p/how-to-get-your-1st-customer-for-a-micro-saas)). That piece is from April 2024, so some platforms have shifted, but the logic holds. In a vertical, build your list from industry directories, associations, competitor review pages and the groups where these businesses post. Around 10 to 20 hand-written messages a day is my suggestion, not a tested number.

A first draft you can adapt:

"Hey [name], saw [specific thing about their business]. I built [product] for [vertical] teams who [painful job]. It's $20/month and I'll set it up for you myself this week. Want me to show you?"

### 2. A free tool for your vertical

Free tools were on that same list. Pick the calculator, template or checker your buyer searches for before they're ready for software, and put your product one click away. Blog posts compete with everyone, while a genuinely useful tool gives people a reason to share and link to it. That's my inference about why it can move faster than your blog, not a guarantee.

### 3. Google Ads: pause the current setup

Spend that has never produced a subscriber is a pretty clear answer for that setup. If you retry, keep it to high-intent searches like "[competitor] alternative" or "[vertical] software", send them to a page written for people switching, and judge it on paid subscribers, not clicks.

When I studied ads, the CodeFast ad I adapted from a restaurant ad format made money with a positive return, while many DataFast marketing experiments failed. The structure I kept was hook, specific problem, solution, proof, one next step ([why I watch more ads](https://newsletter.marclou.com/p/watch-more-ads)). Those were attention ads, not search keyword bidding, so for the keyword and tracking side, [Max Crakanthorp](/chat/max-crakanthorp) is the better fit.

### 4. Creators: only cheap, exact-match ones

Skip the $3k to $10k X posts for now. For a $400 YouTube mention at $20/month, you need 20 subscriber-months just to win back the fee, before payment processing fees. If a subscriber stays around 5 months (illustrative, use your own churn), that's about 4 paying customers from one video. It only works if the channel's viewers are literally your buyers, so run one test with a unique link and decide on paid subscribers, not views.

| Channel | Cost | Speed | Fit for you |
|---|---|---|---|
| Personalized outreach | Your time | Days | Best, if the list is the right buyer |
| Free vertical tool | Build time | Weeks to months | Good, compounds over time |
| Google Ads (current setup) | $300/month | Instant | Poor so far: 0 subscribers |
| Small YouTuber mention | $200 to $500 per test | 1 to 2 weeks | Only with exact audience match |
| Large X creator post | $3k to $10k | Instant | Out of budget for a test |

The reason I'd lean so hard on outreach: my first group of DataFast customers came from people who had already bought ShipFast or CodeFast, including a prompt shown when a ShipFast customer deployed a site ([how I grew DataFast to $5K MRR](https://newsletter.marclou.com/p/how-i-grew-my-saas-to-5k-mrr)). You don't have that existing customer base, so hand-written outreach is the no-network version of reaching people who already have the problem.

One thing worth building alongside it: something customers want to show off. For TrustMRR I made startup pages and revenue images easier to share ([the TrustMRR story](https://newsletter.marclou.com/p/i-vibe-coded-330k-in-9-months)). If your product can produce a report, badge or public page a business in your vertical would happily post, each customer becomes a small distribution channel.

And if you send 100 good messages and nobody bites, don't post harder. Go back to the problem and the promise on your landing page, because that's usually where it breaks.

----- ANSWER Y -----
Your best clue is the platform that shut down. It sent you paying customers, so you already know buyers in this vertical will pay you when you show up where they're already looking. The job now is to rebuild that "already looking" channel on purpose. Waiting for broad awareness channels (LinkedIn, a general blog) to compound will take too long.

Here's how I'd think about it, and what I'd do with $300/month and no network.

## First, do the math on a $20/month product

At $20/month, a customer who stays a year is worth about $240. That rules out most paid channels right away:

- A $3k–$10k X post would need roughly 12–40 retained customers just to break even. Don't buy those.
- A $200–$500 YouTube mention needs 1–2 retained customers to break even. That's plausible if the channel is tightly in your vertical, and pointless if it's general "business/productivity."
- **Google Ads at $300/month:** WordStream's 2025 average Google Ads CPC was [$5.26](https://searchengineland.com/google-ads-costs-rising-but-conversion-rates-improved-in-2025-477927), so you're buying roughly 50–60 clicks a month. Even at the cross-industry average conversion rate of ~7.5% (and that counts leads and form fills, not paid subscriptions), you'd get about 4 conversions a month at best. Spread across broad keywords, that's not enough data to learn anything, which fits your "never produced a subscriber."

So for now, your main asset is **your time spent on high-intent, one-to-one channels**, not money. Paid comes later, once you know what converts.

## What I'd do, in priority order

### 1. Talk to the people who already paid (this week)
Email every customer who came from the old platform, and anyone who signed up but didn't pay. Ask:
- What were you using before? What did you search for, or where were you, when you found us?
- What other tools, communities, newsletters, marketplaces or vendors do you use in this work?
- Would you introduce us to one peer who has the same problem?

This tells you where the next "platform" is. It's also your first referral loop.

### 2. Replace the dead platform with other places buyers already shop
Verticals almost always have several of these. Go after all of them:
- Integration marketplaces and app directories of the core software your vertical uses. If your product can plug into it, build the integration and get listed.
- Review and software directories (G2, Capterra, GetApp, niche "best tools for X" lists). Ask your few customers for reviews.
- Industry associations, vendor partner programs, niche newsletters and podcast directories.

These listings are where intent lives, and most of them cost nothing.

### 3. Steal demand from the competitors making millions
Their success is your free market research. Their customers already understand the category.
- **"[Competitor] alternative" and "[Competitor] vs [You]" pages.** These are the highest-intent SEO pages a small SaaS can write, and they rank much faster than generic blog posts. Missive's co-founder says one comparison page [drove a deal worth over $9k MRR](https://hackernoon.com/how-to-write-saas-comparison-pages-that-beat-the-competition) the month after it went up. That's one anecdote, but the mechanism is sound: people searching those terms are actively shopping. Be honest in them, including a "when to choose them instead" section.
- **Mine the competitors' 1–3 star reviews** on G2, Capterra or app stores. Use them to sharpen your positioning ("the X that doesn't do Y"). Where reviewers are identifiable professionals, they're also your most qualified outreach list.
- **Point your Google Ads money only at this intent.** Use exact/phrase match on "[competitor] alternative", "[competitor] pricing", "cheaper than [competitor]" and the most specific problem keywords. Add aggressive negatives, send traffic to the matching comparison page (not your homepage), and track trial starts and paid conversions properly. If 2–3 months of that produces nothing, pause it and put the $300 elsewhere.

### 4. Founder-led outreach, done manually
This is how most founders without a network get their first 50–100 customers. It's slow, but it's quick to give feedback.
- Build a list of 200–300 specific businesses or people in your vertical (directories, association member lists, LinkedIn searches, competitor review authors, local listings).
- Send short, personal messages that reference their situation and offer something useful (a free setup, a teardown of how they do X today, a free month), not a pitch deck.
- Benchmarks vary a lot by how they're counted, but recent B2B cold email reply rates mostly land around [3–5%](https://instantly.ai/blog/cold-email-reply-rate-benchmarks), with stricter counts [under 1%](https://belkins.io/blog/cold-email-response-rates.md). Plan on 100 sends producing a handful of conversations. That's fine: you need conversations and the language buyers use more than you need scale.
- Do some of this on LinkedIn too. LinkedIn DMs and comments on prospects' posts usually beat broadcasting into a feed with no audience.

### 5. Go where the vertical hangs out, and be useful there
Find the 3–5 subreddits, Facebook groups, Slack/Discord communities, forums or LinkedIn groups where your buyers ask for help. Answer questions properly for a few weeks before you mention the product. When people ask "what tool do you use for X," you'll be a credible answer. One good thread in a niche community can outdo months of generic LinkedIn posting.

### 6. Rework the creator deals
Don't pay flat fees to big general accounts. Instead:
- Find small creators, newsletter writers and consultants who serve **exactly** your vertical, even if they only have 2–10k followers.
- Offer **recurring affiliate commission** (30–50% for the first 12 months is common in SaaS) plus free access, instead of upfront cash. At $20/month, a 40% commission costs you nothing unless they deliver.
- If you do pay, test one $200–$300 niche mention with a unique link/code before committing to anything bigger. For reference, published rate guides put 10k–50k-subscriber YouTube creators anywhere from [$200 to $3,000 per video](https://netinfluencer.com/?p=6603), so the $200–$500 quotes you got are already at the cheap end. Fit is what matters.
- Consultants and agencies that implement tools in your vertical are often better partners than creators. They recommend software to clients all day.

### 7. Build one free tool that ranks
"Engineering as marketing" works well in verticals. Make a free calculator, template, checker or generator that your buyer searches for, and link it to the paid product. It earns links and search traffic faster than blog posts, and it captures emails from people with the exact problem.

## Two things to reconsider

- **Pricing.** $20/month makes almost every acquisition channel hard to pay for. If competitors charge more and you're aiming at businesses, test a higher tier or push annual plans ($200/year paid upfront). That gives you cash to spend on acquisition and a bigger budget per customer.
- **The blog.** Keep it, but make it narrow: comparison pages, "how to do [specific job] in [vertical]", and pages around your free tool. Skip general thought-leadership posts, which are the slow 6–12-month path you're worried about.

## A realistic 30-day plan
1. Interview existing and churned customers; list every marketplace, directory and community they mention.
2. Get listed in 5–10 directories/marketplaces; ask current customers for reviews.
3. Publish 3 competitor comparison/alternative pages.
4. Narrow Google Ads to competitor and problem keywords pointing at those pages, with conversion tracking.
5. Send 20 personal outreach messages a day; log every reply and objection.
6. Pitch 10 niche creators/consultants on an affiliate deal.

Measure each channel by **paying customers**, not traffic. With ~$500 of revenue so far, your goal for the next 90 days is the first 20–50 customers from at least one channel you control and can repeat. Once you find that channel, put your money into it.

If you tell me the vertical and what the platform was, I can get much more specific about where those buyers are and which competitor terms to go after.


=============== e08 ===============
QUESTION: I run a free news summarization web app with no ads or other monetization, so I can't spend much on marketing. My small online ad placement got a 1.3% click-through rate and reasonable engagement based on time spent on the site, and people say they like the concept; competing services monetize with ads or subscriptions. Should I keep focusing on paid online ads or pivot to social media marketing using influencers to increase awareness?

----- ANSWER X -----
I'd do neither at scale yet. You don't know whether visitors keep using the product, and with zero revenue, every dollar on ads or influencers is spend with no payback. Before picking a channel, I'd find out whether people come back.

A 1.3% click-through rate tells you the ad caught attention. It doesn't tell you the product is useful. Time on site is also tricky for a summarizer: the whole promise is saving people time, so a long session could mean they read lots of summaries, or that they got lost.

"People say they like the concept" is the weakest of your three signals. Polite praise is cheap. Return visits aren't.

Retention is where I'd look first. In an April 2024 interview I said Jenni's monthly churn was still around 16%, even while our acquisition was growing, and a better influencer playbook didn't solve that on its own ([on retention and influencer growth](https://sacra.com/research/david-park-jenni-ai-prosumer-gen-ai/)). For a free product with no ad revenue, the same problem bites harder, because every visitor who leaves cost you something and earned nothing.

Here's the order I'd follow over the next few weeks. It's my proposal for your app, not a sequence I've run on a news product.

```sauce-visual
{"type":"flow","title":"Prove repeat use before buying reach","steps":[{"label":"Measure return use","detail":"7-day return rate, summaries read per visit, digest signups.","icon":"target"},{"label":"Talk to returners","detail":"Ask 10 repeat users what they use it for and what they would miss.","icon":"message"},{"label":"Post your own summaries","detail":"Turn daily summaries into a free, repeatable content series.","icon":"spark"},{"label":"Small creator tests","detail":"Several small partners in the returners' niche, judged on returning users.","icon":"cursor"},{"label":"Paid ads last","detail":"Only once you know what a retained user is worth.","icon":"flag"}]}
```

### Measure return use

Track what share of new visitors come back within 7 days, how many summaries they read per visit, and whether they sign up for a daily digest. If you don't have a digest, a daily email is a cheap way to create a habit you can actually measure. Decide what number you'd call good enough before you look at the data.

### Talk to the people who come back

Find around 10 who returned three or more times and ask what they use it for, what they read before, and what they'd miss. At Jenni, things clicked when we simplified back to the one interaction that helped (autocomplete appearing when a user paused) and found our academic power users ([product-market fit interview](https://www.unicorngrowth.io/p/jenni-ai-product-market-fit)). Your version might be one audience, like people tracking a specific industry, who need something a general chatbot doesn't give them every morning.

### Use your product as the content

A news summarizer has a built-in advantage: the output is already postable. A daily short video or carousel made from your own summaries costs nothing but time. In my 2024 playbook I wrote about turning short videos that work into a repeatable series, then restarting experiments once a format gets tired ([my growth playbook](https://x.com/Davidjpark96/status/1789773192435060737)). Interview notes on Jenni's growth also describe us starting with organic social before adding SEO, affiliates, paid acquisition and influencers ([Superhuman interview notes](https://www.superhuman.ai/p/david-park-beat-cancer-grew-jenni-ai-3-million-users)).

### Test influencers small, as an experiment rather than a pivot

When you try creators, start from the niche your returning users belong to, check the creator's audience geography and past sponsored posts, and spread a small budget across several small partners instead of one big post. I've contrasted a very high-view video that converted poorly with a much smaller one that worked ([same Sacra interview](https://sacra.com/research/david-park-jenni-ai-prosumer-gen-ai/)), so judge each creator by returning users from their link, not views.

### Leave paid ads for last

In that playbook, paid acquisition came after we had useful audience and creative data, with LTV/CAC and payback gates. You have no LTV yet because there's no revenue, and that's the real ceiling on scaling ads, not your CTR. I'd keep the current small placement only as a steady source of new visitors to measure retention on, and not increase it.

Both of those sources are from 2024, so platform specifics may be dated, but the order of operations still applies.

What would change my answer: if a solid share of visitors already return several times a week, you've got something real. Then the question shifts to which model you'll use (your competitors chose ads or subscriptions), because that's what tells you how much a retained user is worth paying to acquire.

----- ANSWER Y -----
Short answer: **neither, for now.** Since the app makes no money, every dollar on paid ads or influencers is spent with no way to earn it back. The thing to optimize isn't awareness, it's **whether people come back**. Get retention right, then grow through cheap organic channels. Pay for reach only once you have a monetization path or a clear cost per retained user.

## What your 1.3% CTR does and doesn't tell you

1.3% is solid if it was a display/banner placement. The most-cited Google Display Network average is about [0.46%](https://www.smartinsights.com/internet-advertising/internet-advertising-analytics/display-advertising-clickthrough-rates/), though that number comes from older WordStream data and other sources put it lower. If it was a search ad, it's weak: search averages run around [3–6%](https://searchengineland.com/google-ads-costs-rising-but-conversion-rates-improved-in-2025-477927).

Either way, CTR only shows that the headline is interesting. It doesn't tell you whether a news summarizer becomes a habit, and habit is the whole game in news. The numbers that matter:
- **Return rate:** what share of first-time visitors come back within 7 and 30 days?
- **Frequency:** how many days per week does a returning user show up?
- **Cost per retained user:** ad spend ÷ users still active after 30 days.

If you can't measure these yet, set that up before spending anything else.

## Why I'd hold off on influencers

- **Cost vs. no revenue.** Even small YouTube creators commonly charge [$200–$1,000+ per video](https://netinfluencer.com/?p=6603). That's fine for a business that earns per user. You don't.
- **The well-known example has a business model behind it.** Ground News is probably the biggest influencer spender in this category, with trackers counting [thousands of YouTube sponsorships across hundreds of channels](https://sponsorradar.com/brands/ground-news). But that machine is funded by a subscription with an early paywall and free trial. It works because they can measure the subscription revenue each sponsorship brings in.
- **The category is hard to monetize.** Artifact, the AI news app from Instagram's co-founders, shut down after about a year because the [market opportunity wasn't big enough to justify continued investment](https://medium.com/artifact-news/shutting-down-artifact-1e70de46d419). People liked it. Liking the concept didn't become a business. That's a reason to work on retention and monetization early, not to spend more on awareness.

If you do want to test influencers, do it cheaply: offer free early access, co-branded summaries, or a small fixed fee to **one** micro-creator in a specific niche (e.g., a policy, finance or tech news commentator). Give them a unique link and judge it on 30-day retained users, not clicks.

## What I'd do instead: low-cost organic channels built into the product

A news summarizer is unusual because **its output is content**. Use that:

1. **Shareable summary pages.** Make each summary a clean public URL with your branding and a "get this daily" prompt. Every share becomes free distribution, and the pages can bring in search traffic for breaking stories.
2. **An email or push digest.** A daily or weekly summary email turns one-time visitors into habitual readers. That's the retention mechanism news products depend on, and it's nearly free to run.
3. **Post the product's output on social.** Run accounts (X, Threads, LinkedIn, TikTok/Shorts if you can do quick video) that post your best summaries of the day's top stories. You're showing the product, not advertising it.
4. **Find a niche.** "News summaries" competes with Google, Apple News and every AI chatbot. "Daily 3-minute summary of [crypto regulation / climate policy / AI research / local news in X]" can win a community. Pick one audience you can reach and post where they gather: specific subreddits, Discords, newsletters.
5. **Launch moments.** Product Hunt, Hacker News (Show HN), relevant subreddits and indie maker communities cost nothing and can bring a burst of early users who'll give you blunt feedback.
6. **Referral nudge.** A simple "share with a friend who'd like this" prompt after someone reads 3+ summaries.

## Keep one tiny paid test running, as a measurement tool
If you want to keep the ad, cap it at a small amount and treat it as an experiment: send clicks to a page with an email-digest signup, and track how many become 30-day active readers. If a retained reader costs, say, $1–2, you know your ceiling once you add monetization. If it costs $10+, paid acquisition isn't viable until you earn per user.

## Start thinking about money now
You don't have to show ads tomorrow, but pick a direction. Options include a premium tier (more topics, custom alerts, ad-free digests), a sponsored slot in the email digest (newsletters monetize this way at small scale), or B2B summaries for a specific profession. Knowing roughly what a user is worth turns "can I afford marketing?" into a calculation.

**Bottom line:** don't pivot to influencers, and don't scale paid ads. Put the next 1–2 months into retention (digest, shareable pages, a niche) and free organic distribution. Spend money once you can show what a returning user costs and what they're worth.


=============== e09 ===============
QUESTION: I'm marketing my website with Google Ads right now and the conversion is just okay; I'm not satisfied with it at all. I've also started creating content on my personal account (only 2 reels so far, each with 3,000+ views) because I think I should market myself first. Which platform should I focus on, and what type of content should I make?

----- ANSWER X -----
You're on the right track: founder-led content is one of the few channels that gets cheaper over time. But don't drop Google Ads yet, and don't judge a platform on two posts. My recommendation is below. I'm making some assumptions since I don't know what the website sells, so tell me and I'll tighten it.

## 1. Fix Google Ads before deciding it's "just okay"

"Okay" conversion usually means something is fixable. For a rough reference point, WordStream's cross-industry average was about [7.5% in 2025 and ~8.2% in its 2026 report](https://searchengineland.com/google-ads-costs-rising-but-conversion-rates-improved-in-2025-477927), at an average CPC around $5. Treat that as a sanity check, not a target, since industries vary hugely. Before spending more, check:

- **Search terms report:** are you paying for irrelevant queries? Add negatives.
- **Keyword match types:** broad match on a small budget often brings low-intent traffic. Tighten to phrase/exact on your best-converting terms.
- **Landing page match:** does each ad group land on a page that says exactly what the ad promised, with one clear CTA?
- **Conversion tracking:** make sure you're measuring the real goal (purchase or signup), not page views.

Also: the search terms that *do* convert are a list of what your buyers care about. Use them as content topics (see below).

## 2. Which platform: stay on Instagram for now, but repurpose everywhere

Two reels at 3,000+ views each from a personal account is a decent start, but it's too small a sample to read much into. Don't jump platforms based on it. Do this instead:

- **Make Instagram your home base for the next 30 days**, since that's where you already have traction.
- **Post the same vertical videos to TikTok and YouTube Shorts** (and LinkedIn if you sell to businesses or professionals). It costs almost no extra effort.
- After roughly 20–30 posts, compare **profile visits, link clicks and website conversions** per platform, not just views. Double down where your *buyers* respond.

Rough guide by audience:
- **Consumers / lifestyle / creative products:** Instagram + TikTok.
- **B2B, services, professionals:** LinkedIn (video and text posts) + YouTube.
- **Things people research before buying** (software, courses, expensive purchases): YouTube, because videos keep getting found through search for years.

Don't rely only on reels on Instagram, either. Recent [Socialinsider benchmarks](https://www.socialinsider.io/data-geeks/instagram_benchmarks_2025.pdf) show **carousels matching or beating reels on engagement**, and in some cuts on reach. Mixing in carousels (e.g., "5 mistakes when buying X") is an easy win.

## 3. What content to make

A simple mix works well for founder accounts:

**~50% useful/educational (brings in new people)**
- Answer the exact questions your customers ask before buying. Pull them from your Google Ads search terms, sales chats and FAQs.
- "3 mistakes people make with [problem your site solves]", "How to choose [your category]", quick tutorials.

**~30% proof and product (converts)**
- Show the product or service actually working: screen recordings, before/after, a real customer result.
- Customer stories and testimonials, ideally in their own words or on video.

**~20% you (builds trust)**
- Why you started this, behind the scenes, building in public (numbers, wins, failures).
- Opinions about your industry. A clear point of view is what makes a personal account worth following.

**Format tips that matter for short video:**
- Hook in the first 1–2 seconds with the viewer's problem or a surprising claim, both on screen and spoken.
- Captions on everything; most people watch muted.
- One idea per video, 15–45 seconds.
- End with one specific action: "comment GUIDE and I'll send it" (use a DM automation tool), or "link in bio." A soft CTA to a free resource or signup usually converts better than "buy now."

## 4. Connect the two channels
The real advantage comes from combining them:
- Take your best-performing organic videos and **run them as Meta ads** (from your personal account, as partnership/boosted posts). Content that already works organically usually makes the cheapest ads.
- Use your website + Google Ads data to see which topics convert, and make more content on those.
- Set up **retargeting**: people who visited your site from Google Ads then see your founder videos on Instagram. Seeing a real person often tips them into buying.

## A simple 30-day plan
1. Audit and tighten Google Ads (search terms, negatives, landing pages, tracking).
2. Post 3–5 times a week on Instagram (reels + carousels), cross-posting reels to TikTok/Shorts.
3. Track profile visits → link clicks → site conversions per platform.
4. After 30 days, keep the platform that sends buyers, and boost your top 2–3 posts as ads.

What does your website sell, and who's the typical customer? That determines the platform choice and content angles much more than anything else, and I can give you specific post ideas once I know.

----- ANSWER Y -----
I'd keep Instagram as your main surface for now, because that's where you've already started and where people already know you. Two reels at 3,000+ views each is a decent first signal, but it's far too early to judge a platform on two posts. Switching now would just reset the learning.

The setup I'd use is one surface for discovery and one for daily contact. Reels are how new people find you; stories are how the people who already follow you keep seeing you and start to trust you. That's how I described my own early Instagram routine, and starting from the account where people already know you was the first step ([Jack's early Instagram routine for a personal brand, 2023](https://www.youtube.com/watch?v=3tr9h8QLkAg)). Once there's an audience coming back, YouTube is where you go deeper and build real trust ([Jack and Max on starting and monetizing a personal brand, 2026](https://www.youtube.com/watch?v=hN4bZQuB0Kc)).

One caveat: it depends on who buys from your website. If it's a B2B product, the daily surface might be LinkedIn or X instead of Instagram, because that's where those buyers already spend time. Keep the principle (one discovery channel, one daily touch point) and put it where your buyer is.

```sauce-visual
{"type":"flow","title":"Personal brand path to your website","steps":[{"label":"Reels","detail":"Discovery: one short opinion or build clip.","icon":"spark"},{"label":"Stories","detail":"Daily contact: five to ten stories on your 90-day project.","icon":"message"},{"label":"YouTube later","detail":"Deeper explanations once people keep coming back.","icon":"browser"},{"label":"Simple offer","detail":"A plain link to your site from the content.","icon":"target"}]}
```

For the content itself, I'd document rather than create. Say who you are and the one goal you're chasing over the next 90 days (for example, getting your website's conversion where you want it), then show the work toward it. That gives people a story to follow instead of an ad to skip.

Concretely, this is what I'd start with:

- Five to ten stories a day about what you're building: the page you changed, the Google Ads result that annoyed you, a customer message, the number you're chasing this week.
- One 30-second talking clip with an opinion, as a reel. Talk to the camera like you would to a friend and fix mistakes in the edit instead of restarting.
- A rough mix across the week: some education (what you learned fixing something), some authenticity (decisions and mistakes), and a bit of your actual working life. Pure tutorials don't let people know you, and pure lifestyle gives them nothing to learn.

That's the routine I recommend in [Jack and Max on starting and monetizing a personal brand (2026)](https://www.youtube.com/watch?v=hN4bZQuB0Kc), and I started this way while still in a sales job. My first paying clients were friends and family, but my audience and income numbers are self-reported and won't predict your reach.

On cadence, pick something you can treat as non-negotiable and lean toward volume while you're small. More posts means you learn faster what lands, and if one takes off, new viewers have something else to watch. I credit 180 daily videos for my early growth, but that run also burned me out, so don't copy the number ([Jack's YouTube lessons after 200,000 subscribers, 2026](https://www.youtube.com/watch?v=Ru2QzmeEjoU)). A daily reel plus daily stories is plenty to begin with.

Don't drop Google Ads while you build this. The personal account is a slow trust channel, and the ads are a fast one. If the ads conversion is the real frustration, that's a tracking and keyword question, and [Max Crakanthorp](/chat/max-crakanthorp) is the better person to dig into it with you.

What could you film this week? Even one clip saying what you're building and the 90-day goal is a solid start.


=============== e10 ===============
QUESTION: I'm the founder of a devtools startup and I've gone semi-viral twice on Reddit (about 2k-10k upvotes) by making funny content around our product in programmer-humor subreddits, with the goal of driving website traffic. But we saw almost no traffic spike around either post. Which content strategies have been shown to convert well on Reddit?

----- ANSWER X -----
What happened to you is very common, and it's mostly not your execution. Programmer-humor posts are built to be enjoyed **in the feed**. People laugh, upvote and scroll. Nothing in a meme gives them a reason to leave Reddit, and the audience in those subs skews toward people browsing for fun rather than people with a problem your tool solves. A 2k–10k upvote meme buys you impressions, not visits.

So the fix isn't "funnier memes". It's matching each format to the job you want it to do.

## Why the memes didn't drive traffic

1. **No click intent.** The joke is the whole payload. Even if your product appears in the image, there's no unresolved curiosity or problem that a click would answer.
2. **Wrong mindset and audience.** Meme subs are leisure browsing. Buyers of devtools show up in problem-specific subs (r/devops, r/node, r/selfhosted, r/ExperiencedDevs, language and framework subs) and in "what tool do you use for X?" threads.
3. **Reddit is often an assisted channel, not last-click.** People see your name, don't click, and later Google you or type the URL. Check for a bump in **branded search and direct traffic** in the days after each post before you write them off completely ([daily.dev on Reddit for devtools](https://business.daily.dev/resources/reddit-ads-for-developer-tools-subreddits-targeting-creative-convert/)).
4. **Devtools convert through trying the thing.** For many devtools the real conversion path is docs or repo, then free usage, then team adoption ([SaaS Hero](https://www.saashero.net/uncategorized/market-devtools-to-developers/)). A meme points to none of those.

## Strategies with better evidence of converting

**1. "I built this" or open-source launch posts in niche subs**
This is the format with the most documented results for devtools:
- Infisical named Reddit as one of its main growth channels. It posted on launch day in r/opensource, r/github and r/node and went from about 90 to about 2.9k GitHub stars in roughly 20 weeks, combined with a Show HN that hit #3 ([Infisical](https://infisical.com/blog/how-we-got-3000-github-stars-in-2-months)). They credit a co-founder's existing 2k+ karma for helping.
- Other open-source projects report Reddit (r/selfhosted, r/opensource, r/programming) as their biggest single source of early stars (summarized in [this guide](https://dev.to/iris1031/how-to-get-more-github-stars-the-definitive-guide-33k-stars-case-study-11h8)). That's self-reported.

What makes these work: a personal, first-person framing ("I got tired of X, so I built Y"), something people can try in a minute, and the founder answering every comment. If any part of your product is open source or has a free tier, lead with that.

**2. Technical substance: deep dives, benchmarks, postmortems, "how we built X"**
Write a post that's genuinely useful even if the reader never uses your product, with the product as the natural context. Examples: "We benchmarked 5 ways to do X," "How we cut our CI time 70%," or "The bug that took us 3 weeks." Agencies report technical content dramatically outperforming promotional content with developers on Reddit ([Stackmatix](https://www.stackmatix.com/blog/reddit-ads-for-saas)). Treat their specific percentages as illustrative, but the direction matches what most devtool marketers report.

**3. Being the helpful person in problem threads (the highest intent of all)**
Search your category's keywords and comparison threads ("alternative to X", "how do you handle Y") and answer properly. Disclose that you're the founder and only mention your tool where it actually fits. Markepear's advice from a devtools PMM is to treat Reddit like a conference bar: join existing conversations, post only when you have something new, pair a marketer who finds threads with an engineer who answers them, and **measure replies and conversation quality, not upvotes** ([Markepear #125](https://newslepear.beehiiv.com/p/125-marketing-dev-tools-on-reddit-and-great-baseline-onboarding-email-from-auth0)). These comments convert because the reader already has the problem.

**4. Keep the humor, but as paid reach**
Your memes have proven creative-market fit, so recycle them as **Reddit ads** targeted at specific dev subreddits. One B2B agency running meme ads for devtools reported about $5 CPM and about $1.50 CPC. Their advice was to optimize for in-feed message delivery rather than click-outs, and to send clickers to something they can try immediately (product, repo or newsletter), not a generic homepage ([Markepear #73](https://newslepear.beehiiv.com/p/73-learnings-on-running-reddit-meme-ads-and-a-new-book-on-dev-tool-startup-marketing)). Make sure the meme itself states what the product does, so the impression counts even without a click.

## Ground rules

- Reddit's long-standing principle is that it's fine to be a Redditor with a website, but not a website with a Reddit account. Subreddit rules override everything, and many dev subs restrict company accounts and self-promotion ([overview](https://redship.io/blog/reddit-self-promotion-rules)). Post from your personal account, disclose that you're the founder, and read each sub's rules.
- Expect a slow build. Commenting credibility compounds over months, not one viral post.

## What I'd do next

1. Check analytics around your two viral posts for direct and branded-search lifts. Also add a "How did you hear about us?" field at signup, because Reddit often won't show up as a referrer.
2. Pick 3–5 subs where your buyers ask questions, and spend 2–3 weeks commenting helpfully.
3. Ship one substantive post, such as a technical deep dive or an "I built this, here's how" post with a free or try-now path, in the most relevant sub. Stay in the comments all day.
4. Test your best memes as small-budget Reddit ads pointing to a try-it-now page, and judge them on CPM and branded lift, not just clicks.
5. Use UTMs on every link so you know which format actually drives signups, not just visits.

The short version: humor gets you awareness, while usefulness and genuine "I built this" posts get you clicks. Run both, but don't expect the meme to do the second job.

----- ANSWER Y -----
Honest answer first: I don't have controlled data showing which Reddit format converts best for devtools. What I can tell you is why your two hits probably didn't move traffic, and what has worked as a distribution loop for me with Postiz.

Your posts reached people in a "scroll and laugh" mode. Programmer-humor subs are full of developers, but almost nobody there has your product's problem at that moment, and the joke was the payoff. Once they got the laugh, there was no reason to click. That's my read of the situation, not something I can measure from here, but 2k-10k upvotes with no spike is pretty consistent with it.

So I'd stop judging Reddit by upvotes and start judging it by visits from the people who have the problem. A narrow developer audience can make a few hundred of the right views worth more than 10k of the wrong ones. Victor Guo makes the same point about judging performance relative to the niche, where a B2B SaaS audience needs far fewer views to matter ([Victor Guo on finding and scaling viral formats](https://x.com/victorgu0/status/2117693795076854052)).

What I'd do instead:

- **Post where the job lives.** Pick the two or three subreddits where people already ask about the problem your tool solves (a language, framework, infra or self-hosting community, whichever fits) rather than the general humor ones.
- **Make the post about the product doing something.** A release, a real benchmark, a "here's how I built X" writeup, or a short clip showing the outcome. The reader should understand what it does without clicking, and want to try it.
- **Lead with the repo or docs if you have them.** For developers, a runnable setup is the call to action. On my public playbook I recommend repository-led Reddit updates and outcome videos for exactly this reason ([Nevo's Brain public playbook](https://nevo.md/)).
- **Stay in the comments.** Answer questions, take the criticism, and ship what people ask for.

For Postiz, I kept it open source and charged for hosted convenience. Releases, relevant directories and developer communities brought attention and feedback, and when people asked for Docker packaging, I built it ([Nevo on DEV: building Postiz to $14.2K monthly](https://dev.to/nevodavid/i-did-it-my-open-source-company-now-makes-142k-monthly-as-a-single-developer-1179)). That number is historical and self-reported, and I'd be careful with one thing from that period: downloads and stars were attention, not paying customers. Same trap as upvotes.

Humor isn't dead, by the way. It works when the product is the punchline, meaning the joke only lands because of something your tool visibly does. If the product is just a prop next to a generic dev meme, you get the laugh and nothing else.

Two things to keep clean. Every subreddit has its own self-promotion rules, so read them and say you're the founder. And skip anything like coordinated upvotes; it's not worth the ban or the trust hit.

For measurement, I'd put a separate UTM link on each post and track visits, signups and activated users per post, then compare which landing page actually turns those visitors into customers. I look at revenue by landing page and audience rather than raw traffic for the same reason ([Postiz at $20K MRR: underserved audiences and distribution](https://x.com/wickedguro/status/2022361200932315279)). Reddit's app can also hide referrers, so the UTM matters more than your analytics' "reddit.com" line.

A cheap first test: take one real feature, post a short outcome demo plus repo link in one problem-focused subreddit, and compare signups from that single post against your two viral ones. If a 200-upvote post brings more signups than a 10k joke, you have your answer.


=============== e11 ===============
QUESTION: I'm trying to decide between X and LinkedIn for promoting my work. On X it seems easy to go viral and get engagement if you're consistent (and pay for the plan and do hot takes), while on LinkedIn people often don't engage but then reach out when they have a problem. Which is working better for founders, and how should I approach each?

----- ANSWER X -----
Pick the platform where your buyers already are, not the one that gives you bigger numbers. X is better for fast reach and building a public story. LinkedIn is quieter, but it often sits closer to people with budgets and work problems.

The LinkedIn pattern you described (people read silently, then reach out when they have a problem) isn't a weakness. That's the outcome that actually matters. It just doesn't show up as likes.

I learned the reach versus buyers lesson on X. A football meme of mine did 7.4 million views and brought one SuperX customer, while a much smaller MCP announcement brought roughly 20 ([7,400,000 views. 1 customer.](https://robhallam.beehiiv.com/p/7-400-000-views-1-customer)). The post gives two different view counts for the smaller one (14k and 17k), and it's not a controlled test. But the direction is clear: people enjoying a football joke weren't shopping for a creator tool.

So "easy to go viral" on X only helps if the people who see it have the problem your work solves.

| | X | LinkedIn |
|---|---|---|
| Best fit | Developers, indie hackers, creators, AI and tech builders | Companies, agencies, services, B2B buyers |
| Strength | Speed, replies, public build story, compounding audience | Professional context, inbound from people with a real problem |
| Trap | Chasing reach from an audience that will never buy | Judging it by likes and quitting before the DMs arrive |
| What to measure | Relevant followers, profile visits, clicks, conversations, customers | Inbound messages, calls booked, deals |

If you tell me what you sell and who pays for it, I can make this call properly. If your buyers are other builders, I'd make X primary. If they're managers buying a service or B2B tool, I'd make LinkedIn primary and treat X as optional.

## How I'd approach X

Fix the profile first. A recognizable photo, a one-sentence bio and a pinned post that makes clear who you help and why to follow ([profile clarity](https://x.com/robj3d3/status/1991098551330287982)). Every bit of attention you earn lands there.

Spend real time in replies under posts your target audience already reads. Add an example, a useful disagreement or an answer. Can I Vibe Code It started as a fast reply that turned into revenue ([my September breakdown](https://robhallam.beehiiv.com/p/i-made-80736-dollars-in-september)).

Give people a reason to come back: an honest, continuing story about what you're building and what's working ([build in public around a real story](https://x.com/robj3d3/status/1991098552722812990)). Test an idea as a short post before turning it into a thread or video ([test short first](https://x.com/robj3d3/status/2013192761273663957)).

On hot takes: a defensible contrarian view about your field is great, because it attracts people who care about that field. Rage bait for engagement gets you the football-meme crowd. My view is that attention and trust have to work together, or the attention costs you credibility ([attention and trust](https://x.com/robj3d3/status/2114796795088044246)).

On paying for the plan: I'm not going to make up a number for what it does to reach. If you try it, treat it as an experiment you can cancel, and judge it on relevant followers, profile visits and clicks, not impressions.

Expect it to be slow at first. I spent most of 2024 at $0 before reaching my first $800/month phase, and people started paying after they started paying attention ([same breakdown](https://robhallam.beehiiv.com/p/i-made-80736-dollars-in-september)). That's my self-reported history, not a timeline you'll necessarily match.

## How I'd approach LinkedIn

This part is my advice, not documented experience; my public work is almost entirely on X. The same principles carry over: a headline that says who you help, posts about specific problems you've solved and real proof instead of generic motivation.

Because readers are quiet, ignore low likes for the first couple of months and track inbound messages and conversations. Victor Guo makes a similar point about niches: a narrow B2B audience can make far fewer views useful than a broad one ([Victor Guo on formats](https://x.com/victorgu0/status/2117693795076854052)).

For LinkedIn hooks specifically, [Shamus Madan](/chat/shamus-madan) is a better match than me.

## The next step

Pick one primary platform based on your buyer and repost adapted versions of your best ideas on the other. For every lead that reaches you, ask "where did you first see me?" and keep a simple tally. After a couple of months (my suggested window, not a rule), that tally will answer "which is working better" for you more honestly than any general founder trend.

----- ANSWER Y -----
Short answer: for most founders it's not either/or, and the deciding factor is **who buys your product**, not which platform is "working better" in general. Your read on the dynamics is accurate. X is better for reach and talking to builders and founders, while LinkedIn is quieter but closer to buyers who reach out when they have a problem.

## What the evidence says

- **The best like-for-like comparison I know of** is Jason Lemkin (SaaStr). He had about 40M views and about 250k followers on *each* platform by end of 2024, and both drove roughly the same traffic and event attendance. His summary: LinkedIn conversations are about "10x better" for B2B, but **CEO and founder engagement is much higher on X** ([SaaStr](https://www.saastr.com/whats-better-x-twitter-or-linkedin/)). That's one account, but it's real data at scale.
- **Leads:** A widely cited figure (attributed to HubSpot data) says LinkedIn generates about 80% of B2B social media leads ([Whitehat SEO](https://whitehat-seo.co.uk/blog/social-media-spotlight-twitter-inbound-marketing)). It's second-hand and should be treated as directional, but nearly every B2B source agrees on the direction.
- **X reach is real but harder to monetize.** The same source reports that median B2B engagement on X has fallen sharply. Viral posts on X tend to be hot takes that attract other founders and spectators, not necessarily buyers.
- **Links are penalized on both platforms.** Lemkin found both platforms suppress posts with external links, and that "link in the comments" drives almost no traffic ([SaaStr](https://www.saastr.com/whats-better-x-twitter-or-linkedin/)). On X, an academic analysis found link posts lost up to 8x visibility ([arXiv](https://arxiv.org/abs/2410.17390)), and one 2025 analysis found link posts from **non-Premium** accounts got essentially zero median engagement ([martechs.io](https://blog.martechs.io/2025/10/15/do-posts-with-links-affect-content-performance-on-x)). So paying for Premium does matter on X if you post at all.

## How to choose

| If your buyers are… | Lead with |
|---|---|
| Developers, indie hackers, other founders, AI and tech early adopters | **X** |
| Managers, execs, enterprise or mid-market teams, non-tech industries, agencies, consultants | **LinkedIn** |
| Mixed, or you also want hiring, fundraising or partnerships | Both, with one as primary |

The "people don't engage but then reach out" pattern you describe on LinkedIn is the signature of a **buyer audience**: lurkers who quietly follow you until they have a problem. That's worth more per follower than likes from other founders. If your product sells to businesses, LinkedIn is probably the better ROI even if it feels less fun.

## How to approach X

- **Hot takes get engagement, while specifics get customers.** Mix opinion posts (reach) with concrete build-in-public posts: numbers, screenshots, lessons, short demos. Lemkin saw short captioned videos do somewhat better on X.
- **Replies are the growth engine.** Thoughtful replies to bigger accounts in your niche are usually how small accounts grow.
- **Keep links out of the main post.** Put the product in your bio and pinned post, and make posts that are self-contained.
- **Pay for Premium** if you're serious, given the link and reach data above.
- **Pick one lane** so followers know why to follow you (e.g. "building X in public," "practical Y tips").

## How to approach LinkedIn

- **Post from your personal profile, not the company page.** Lemkin's personal account gets about 100x the engagement of SaaStr's company page.
- **Write about your customer's problem, not your product.** Use stories from customer calls, mistakes you see, how-tos and before-and-afters. That's what makes someone remember you six weeks later when the problem hits.
- **Don't judge it by likes.** Track profile views, connection requests, DMs and "saw your post" mentions on sales calls.
- **Consistency over virality.** Two or three solid posts a week, plus commenting on your buyers' posts, beats occasional bangers.
- **Connect deliberately** with people in your ICP so the algorithm shows your posts to the right network.

## A practical plan

1. Decide your primary platform by ICP (table above), and give it 80% of your effort for 90 days.
2. Write each idea once and adapt it for the other platform: punchier for X, more context and story for LinkedIn. Lemkin found cross-posting has little downside, though a post that flops on one rarely wins on the other.
3. Track what actually matters: demos, inbound DMs, signups attributed via a "how did you hear about us?" field. Ignore impressions.
4. Move followers to something you own, such as an email list or newsletter. Lemkin's view is that an engaged list is worth far more than social followers, since both platforms are walled gardens.

If you tell me what you sell and to whom, I can give you a more specific call and some post ideas for each platform.


=============== e12 ===============
QUESTION: I'm an independent developer about to launch a project I'm excited about. I'll post it as a Show HN and maybe in a few subreddits, but I haven't had Facebook or any other social media for years and I don't maintain a blog. How should I use social media as an indie dev to reach more people, and should I start a blog?

----- ANSWER X -----
yes to social media, probably no to a blog for now. Show HN and a few subreddits will give you a spike, but a spike fades. what keeps a project alive is showing up somewhere every day where your future users already scroll.

i've seen that fade happen to my own stuff. Curiosity Quench got to about $10K a month and 100K+ downloads, then faded once i stopped marketing it ([my public ledger of wins and failures](https://www.jackfriks.com/howmanytimeshaveifailedsofar)). launch day isn't the distribution plan, it's just day one.

## which platform

it depends on who the project is for, and that matters more than anything else here.

if it's for developers or other builders, start an X account and build in public: what you shipped, what broke, real numbers. that's where those people talk.

if it's a consumer app, i'd go short-form video on TikTok and Instagram. that's where i've put most of my energy, and it's a different game from X.

one warning about X launches. when i launched Lovelee to my X audience the post got about half a million views and 100 downloads plus 11 trials in the first three hours, but i called that traffic lucky, not my target audience and not repeatable ([shipping a couples app in five days](https://www.youtube.com/watch?v=EFwhwB_tPBI)). you're starting with zero followers, so don't expect that kind of launch spike from a fresh account either.

## how i'd start from zero

this is my advice from my own playbook, not a promise of results:

1. make the account a few days before you post. scroll for 15 minutes a day for 2 or 3 days in your target audience. follow, like and comment on stuff your future users care about, and save posts that are clearly working.
2. then post one thing a day. short, based on a format that's already getting views in your niche, with the project tied in naturally instead of reading like an ad.
3. when something clearly beats your average, make more like it. after launching Lovelee, my plan was daily TikTok and Instagram format tests, doubling down on anything past 10,000 views ([week four update](https://www.youtube.com/watch?v=eeYjrgQX83Y)).
4. expect a lot of misses first. on Curiosity Quench i went through a bunch of failed attempts before a recognizable format worked ([finding a repeatable format](https://www.youtube.com/watch?v=9tOmppsiO2w)).

```sauce-visual
{"type":"flow","title":"from launch spike to steady distribution","steps":[{"label":"launch","detail":"Show HN and a few relevant subreddits","icon":"flag"},{"label":"warm up","detail":"2 to 3 days scrolling and engaging in your niche","icon":"browser"},{"label":"post daily","detail":"one short post based on a format already working","icon":"message"},{"label":"double down","detail":"repeat whatever clearly beats your average","icon":"spark"}]}
```

it doesn't need to eat your life. i've talked about running marketing as roughly an hour a day ([my one-hour daily routine](https://www.youtube.com/watch?v=qeY283nBhIA)).

## the blog question

i'd skip it as a growth channel right now. affiliate blogs and a newsletter i expected to become a main income source are both in my failure column ([same ledger](https://www.jackfriks.com/howmanytimeshaveifailedsofar)). that's my history, not proof blogs can't work, but writing long posts for an audience of zero is slow when short-form gets you feedback in days.

the one exception: for Show HN, one honest "here's what i built and how" write-up on your project's site can be worth it, because HN readers like that context. treat it as a launch asset, not a weekly commitment.

## watch the right signal

views are nice but they aren't the test. i check ideas with a landing page or TikTok, and if lots of people visit and nobody signs up or buys, the idea or its framing is wrong ([support first and testing framing](https://www.youtube.com/watch?v=k-aEdS28AH0)). so after the HN post and your first few weeks of content, look at visits vs signups, not just upvotes.

tell me what the project is and who it's for and i'll get specific on the platform and the first few posts. keep going :)

----- ANSWER Y -----
Congrats on the launch. Good news: you don't need to become a "social media person" to do this well. For an indie dev, a few high-leverage channels plus one place you own beats being active everywhere. Here's how I'd approach it.

## 1. Nail the Show HN first

HN can be your biggest single spike, so get the details right:

- **Follow the [Show HN rules](https://news.ycombinator.com/showhn.html).** It has to be something people can actually try, ideally without signing up or giving an email. No landing pages or waitlists. Don't ask friends to upvote, since HN penalizes that.
- **Title:** `Show HN: <Name> – <what it does in plain words>`. Avoid marketing language.
- **Post a first comment** explaining why you built it, how it works technically, and what you'd like feedback on. Then stay in the thread for the next several hours and answer everything. Technical honesty goes a long way there.
- **Set expectations.** Only a small fraction of submissions reach the front page ([daily.dev](https://business.daily.dev/resources/hacker-news-marketing-developer-tools-show-hn-launch-day-sustained-coverage/)). Front-page results reported by indie devs range from a few hundred to tens of thousands of visitors. For example, one post on the front page for about 13 hours reported 11k uniques and 300+ signups ([Indie Hackers](https://www.indiehackers.com/post/first-place-on-hackernews-stats-traffic-and-regs-46b8b95333)), while another got about 4,400 page views but only 20 installs and zero mailing-list signups ([Successful Software](https://successfulsoftware.net/2019/10/07/the-hacker-news-effect-wide-but-not-deep/)). That author called HN traffic "wide but not deep." If it doesn't take off, you can try again later with a meaningful update.
- **Have a way to capture interest** on the page, like an email signup, GitHub star or RSS feed. Otherwise the spike disappears the next day.

## 2. Reddit: pick a few niche subs, not big generic ones

- Choose 2–4 subreddits where your actual users hang out, and **read each sub's self-promotion rules** first. Many restrict it, and Reddit's old principle is that it's fine to be "a Redditor with a website," not "a website with a Reddit account" ([overview](https://redship.io/blog/reddit-self-promotion-rules)).
- Use first-person framing: "I built X because I was frustrated with Y," with screenshots or a GIF, and be upfront that you're the developer.
- Fresh accounts with no history often get filtered. If your Reddit account is new, spend some time commenting genuinely before launching. Infisical credited a co-founder's existing karma for their successful launch-day Reddit posts ([Infisical](https://infisical.com/blog/how-we-got-3000-github-stars-in-2-months)).
- Space the posts out over days rather than hitting every sub at once, and tailor each post to the sub.

## 3. Social media: one platform, used lightly

You don't need Facebook. For most indie dev projects the useful options are:

- **X/Twitter:** still where a lot of indie hackers and developers share and discover projects. Short demo videos and GIFs work well. Note that posts with external links get reduced reach ([arXiv study](https://arxiv.org/abs/2410.17390)), so lead with the demo and put the link in a reply or your bio.
- **Bluesky or Mastodon:** smaller, but with strong developer communities that are often friendlier to link posts.
- **LinkedIn:** only if your users are professionals or businesses.

Pick **one** and do it in a way you can sustain: a launch post, then occasional "build in public" updates such as new features, interesting bugs, usage numbers and lessons learned. You don't need a big following. The point is to have somewhere people can follow along after they discover you via HN or Reddit, and to make your posts easy for others to share.

## 4. Should you start a blog? Yes, but keep it small

A blog (or even a `/blog` or `/changelog` on your project site) is the best long-term asset here because, unlike social posts, you own it, it's searchable, and it's linkable from HN and Reddit:

- **Lower the bar.** Simon Willison recommends making "write about it" part of your definition of done for anything you build, and publishing short "TIL" (Today I Learned) notes. Most of his take under 10 minutes ([What to blog about](https://simonwillison.net/2022/Nov/6/what-to-blog-about/)). Project write-ups don't need to be unique or groundbreaking.
- **Good first posts:** "Why I built X," "How X works under the hood," a technical problem you solved while building it, and later "What I learned from launching on HN" with real numbers. These are also the kind of posts that can be submitted to HN and Reddit as regular (non-Show HN) posts.
- **Add RSS and an email signup.** An email list is the one audience no algorithm can take from you. Jason Lemkin, who has big followings on both X and LinkedIn, still says an engaged email list is worth far more than social followers ([SaaStr](https://www.saastr.com/whats-better-x-twitter-or-linkedin/)).
- Don't over-engineer it. A simple static site or a hosted platform is fine. What matters is consistency, like a post every few weeks or with each meaningful release.

## Suggested launch sequence

1. **Before launch:** set up a simple landing/project page with a demo GIF, an email or RSS capture, and a "why I built this" blog post. Create or warm up the one social account you'll use.
2. **Launch day:** Show HN (weekday morning US time is a common choice) and stay in the comments. Post the demo on your social account.
3. **Days 2–7:** one tailored post per niche subreddit, spaced out. Also consider relevant newsletters, "awesome" lists on GitHub, and communities like Indie Hackers or Lobsters (invite-only) if they fit.
4. **After:** write a follow-up post with what you learned and what you changed based on feedback, and keep shipping visible updates. Most indie projects grow through several smaller moments rather than one launch.

If you share what the project is and who it's for, I can suggest specific subreddits, a Show HN title and a first-comment draft.


=============== e13 ===============
QUESTION: I launched an anime database website a few months ago with many wiki pages for series and movies. At first we got around 20k impressions in under 2 weeks and most pages were indexed, but after a month Google started deindexing almost the whole site; we fixed the mistake and removed every wiki and thin page, leaving a few hundred pages. More than a month later Search Console still shows about 24,000 discovered pages and lists URLs that no longer exist as indexed, 'Validate fix' isn't helping, and there's no manual penalty. What is happening and how do we recover from it properly?

----- ANSWER X -----
Short version: you're looking at two separate things that Search Console mashes together. One is a quality reassessment of the site (that's what caused the deindexing), and the other is Google's very long memory of URLs (that's the 24,000 "discovered" number). Neither is a penalty, and "Validate fix" doesn't really apply to either.

I can't see your Search Console or crawl the site from here, so treat the diagnosis below as a provisional read until you send me the Page indexing breakdown and a couple of URL Inspection results.

**Why the early spike, then the drop**

The pattern you describe is common for a new site that launches with thousands of templated pages. Google indexes a lot of it at first, shows it to people, then reassesses. If most pages are thin wiki entries for series and movies that already have deep pages on MAL, AniList, Fandom and Wikipedia, there's little reason for Google to keep them, and that judgment tends to drag on the whole site, not just the weak URLs.

No manual action doesn't mean "all good". Google's [spam policies](https://developers.google.com/search/docs/essentials/spam-policies) call out scaled content made mainly to rank rather than help people, and most enforcement of that is algorithmic. I'm not saying your site was flagged as spam; I'm saying a big pile of low-value pages is exactly the kind of signal that makes Google index less of a site.

**Why Search Console still shows 24,000 pages**

Deleting pages from your server doesn't delete them from Google's list. It keeps every URL it ever found through sitemaps, internal links or external links, and only drops them after it recrawls and sees a clear "gone" signal. For a site Google currently values low, crawl frequency is also low, so that recrawl can take months.

The Page indexing report also lags. URLs listed as "indexed" there are often stale snapshots. The URL Inspection tool on one of those deleted URLs tells you more: if the live test returns 404 and the "last crawl" date is from before your cleanup, Google simply hasn't been back yet.

| What you see in Search Console | What it usually means | What to do |
|---|---|---|
| Discovered, currently not indexed | Google knows the URL but hasn't crawled it (or chose not to yet) | Nothing for deleted URLs; for pages you keep, improve them and link to them internally |
| Crawled, currently not indexed | Google fetched it and decided it wasn't worth indexing | Quality problem on that page; this is the list to study |
| Deleted URL still shown as indexed | Stale data, or the URL still returns 200 | Inspect it live and check the real status code |
| Not found (404) | Google saw the removal | Good, leave it alone |

**What I'd check first, in this order**

1. **Status codes of the removed pages.** They should return a real 404 or 410. The two most common mistakes after a cleanup: the server returns 200 with a "page not found" message (a soft 404), or every old URL redirects to the homepage. Both keep the URLs alive in Google's eyes. Only 301 a removed page when there's a genuinely equivalent page you kept.
2. **Don't block the old paths in robots.txt.** If Google can't crawl /wiki/, it can never see the 404, so the URLs hang around longer.
3. **Sitemap hygiene.** Your sitemap should list only the few hundred pages you want indexed, all returning 200, self-canonical and not noindexed. Delete any old sitemap files from Search Console and from your server.
4. **Internal links.** Crawl your own site (Screaming Frog or similar) and make sure nothing still links to removed URLs: menus, "related series" blocks, tag pages, pagination.

On Validate fix: it asks Google to recheck a sample of URLs for a specific error. It doesn't speed up a site-level quality reassessment, and "discovered, not indexed" isn't an error to validate. I'd stop clicking it and stop mass-requesting indexing, because neither changes Google's judgment of the pages.

If you want to hide the old section from results faster, the Removals tool can temporarily hide a URL prefix like /wiki/. That only hides it in search for a while; the 404s do the actual cleanup. It's optional, and I wouldn't bother unless dead pages are still showing up for real users.

**The part that actually gets you recovered**

Cleaning up the dead URLs fixes the confusing report. It doesn't make Google want your remaining pages. That depends on whether the few hundred pages you kept are clearly better than what already ranks for the same query.

For an anime database, that means something a reader can't get on MAL or Fandom: your own reviews or rankings, watch-order guides, episode filler lists you verified, comparisons, or data you collected yourself. If the remaining pages are still mostly synopsis, cast and genre tags, I'd expect Google to keep indexing them slowly no matter how clean the technical side is. That's my hypothesis from your description, not something I've confirmed.

My usual approach here is the one I describe in [Blitz SEO](https://il.ly/blog/blitz-seo): pick one high-intent query and the one page that already has some traction, make that page clearly the best answer, add relevant internal links to it, and log every change next to the search data. For you that could be a watch-order or "where to start" page for a big franchise. One page that earns impressions and gets indexed quickly is a far better recovery signal than another 5,000 thin URLs.

**How to measure it**

In the Page indexing report, filter by your new sitemap and track "indexed" for the pages you care about, weekly. Ignore the 24,000 total; it'll shrink on its own schedule. Next to it, track impressions and clicks per kept page in the Performance report. A realistic expectation is months, not weeks, and I can't promise the site returns to its launch-week numbers.

If you send me the Page indexing reasons with counts, a URL Inspection screenshot for one deleted URL and one kept page, and what "the mistake" was exactly (noindex, canonicals, AI-generated wiki text, something else), I can tell you which of these is the real bottleneck.

----- ANSWER Y -----
Short version: you're looking at two separate things that are easy to confuse.

1. **The Search Console numbers are mostly stale bookkeeping.** They're not a live picture of your site, and they'll take months to shrink.
2. **The real problem is a site-level quality judgment.** It started when Google saw thousands of wiki pages that (most likely) looked like what MyAnimeList, AniList, Fandom and Wikipedia already offer. Deleting those pages removes the cause. But Google doesn't instantly re-trust the site, and deleting pages alone isn't the fix.

## What's actually going on

**Why the 24,000 "discovered" URLs and the ghost "indexed" URLs don't go away**
- "Discovered – currently not indexed" means Google knows the URL exists but hasn't crawled it ([Google's Page indexing report docs](https://support.google.com/webmasters/answer/7440203)). It's a list of URLs Google has *heard of*, not a verdict on your current site. Google remembers URLs for a long time. It keeps re-checking known URLs after they return 4xx, just less and less often, and you can't make it permanently forget a URL.
- A previously indexed URL that returns a 404/410 *does* get dropped from the index, but only once Googlebot actually recrawls it ([Google: HTTP status codes](https://developers.google.com/search/docs/crawling-indexing/http-network-errors)). On a site Google has decided isn't worth crawling much, those recrawls are slow. So deleted pages can keep showing as "indexed" in reports for weeks or months.
- To Google, 404 and 410 are treated the same. Switching to 410 won't meaningfully speed this up ([Google docs](https://developers.google.com/search/docs/crawling-indexing/http-network-errors); [SEJ on Mueller's comments about 404s](https://www.searchenginejournal.com/google-404-crawling-means-google-is-open-to-more-of-your-content/570029/)).

**Why "Validate fix" doesn't help**
Validation is built for technical errors you can fix and re-test, like server errors or a stray noindex. It typically takes about two weeks, and it stops early if the sample URLs still show the issue ([Google](https://support.google.com/webmasters/answer/7440203)). "Discovered/Crawled – currently not indexed" isn't an error you can validate away. It's Google choosing not to spend crawl or index resources. Validating it won't change anything, so stop clicking it.

**Why Google deindexed the site in the first place**
The pattern you describe is very common for programmatic or database sites: strong early indexing, then a collapse a few weeks later. Google indexes new pages provisionally, gathers signals, then reassesses the site as a whole. Google's John Mueller has said several things that fit your case:
- For most sites, "Discovered – currently not indexed" is "more about overall website quality" than server capacity.
- If "significant portions" of a site are low quality, Google can view the whole site as less impressive.
- Re-evaluating a site can take months, possibly more than half a year ([Search Engine Journal](https://www.searchenginejournal.com/fixing-discovered-currently-not-indexed/491432/)).
- When Google's systems have strong concerns about a site's overall quality, they crawl and index less of it ([Relevant Audience summary of Mueller/Splitt](https://www.relevantaudience.com/seo/google-site-quality-non-indexed-pages/)).

There's also a policy angle. If those wiki pages were generated in bulk from an API (Jikan/MAL, AniList, TMDB and so on) with little added value, that's close to Google's **scaled content abuse** definition: lots of pages made mainly to rank, however they were produced ([Google's March 2024 spam policies](https://developers.google.com/search/blog/2024/03/core-update-spam-policies)). No manual action doesn't mean no problem. These are mostly handled algorithmically, and Search Console won't tell you about it.

Mueller has also warned that just cutting indexable pages, without improving what remains, "wouldn't improve things for search" ([SEJ](https://www.searchenginejournal.com/fixing-discovered-currently-not-indexed/491432/)). Pruning was the right first move, but it doesn't finish the job.

## How to recover properly

**1. Make sure the cleanup is technically clean (one afternoon)**
- Every deleted URL should return a real **404 or 410**. Check that it's not a 200 "not found" page (a soft 404) and not a mass redirect to the homepage. Test a sample with URL Inspection's live test or curl.
- **Don't block the deleted URLs in robots.txt.** Google then can't see the 404 and the URLs linger. Google explicitly says not to use robots.txt for removal ([Removals tool help](https://support.google.com/webmasters/answer/9689846)).
- Remove every internal link to deleted pages: nav, related-series widgets, tag pages, search pages, pagination.
- Your sitemap should list **only the few hundred pages you're keeping**, with accurate `lastmod`. Submit it and filter the Page indexing report by that sitemap. That's the number that matters now, not the 24k.
- If the deleted pages share a path like `/wiki/` or `/series/`, you can use the **Removals tool with "Remove all URLs with this prefix."** That hides them from search results for about six months while the 404s get processed ([Google](https://support.google.com/webmasters/answer/9689846)). This is cosmetic. It doesn't speed up the quality reassessment, but it stops dead URLs from showing in results.

**2. Fix the actual quality problem (the part that brings indexing back)**
Ask the honest question: *for a given anime, why would someone choose your page over MyAnimeList, AniList or Wikipedia?* If the answer is "same synopsis, cast and episode list," Google won't index it at scale, whatever you do technically. Make the pages you keep clearly better or different:
- **Original editorial content:** watch-order guides, "where to start" guides, filler/canon episode lists, comparisons between the source manga and the adaptation, seasonal previews with real opinions.
- **Data nobody else presents well:** streaming availability by country, release schedules, studio and staff cross-references, cleaner tools for filtering or recommendations.
- **User-generated value:** ratings, reviews, lists. This is how MAL and AniList became valuable.
- **Visible authorship and a reason to trust you:** an about page, named editors, a sourcing and update policy.

**3. Re-expand slowly, and only behind a quality bar**
Don't bring back thousands of pages at once. A sound pattern for database sites:
- Keep thin entity pages accessible to users but `noindex` them.
- Remove the `noindex` page by page once a page passes a threshold, such as an original write-up, enough user reviews, or unique data.
- Add pages in small batches and check that each batch gets indexed before adding more.

**4. Create demand Google can see**
New database sites rarely recover on content alone. Get real users and mentions from anime subreddits, Discord servers, X/Bluesky and seasonal-chart communities, and earn links from a few genuinely useful resources, like a great watch-order guide or a seasonal tracker. Branded searches and return visits help show that the site deserves crawling.

**5. Set realistic expectations and track the right metrics**
- Expect **months** before Google fully reassesses the site, not weeks ([Mueller via SEJ](https://www.searchenginejournal.com/fixing-discovered-currently-not-indexed/491432/)).
- Track:
  - how many of your *kept, sitemap-listed* pages are indexed
  - Crawl Stats (are crawl requests to good pages rising?)
  - impressions on those pages.
- Ignore the slowly shrinking "Discovered" and 404 totals. The 404 report only shows URLs that returned 404 in the past month anyway, and Google says 404s for removed pages aren't a problem ([Google](https://support.google.com/webmasters/answer/7440203)).
- If you're confident the remaining pages are strong and nothing improves after several months, use Google's "report an indexing issue" form, linked from the same help page. Treat that as a last resort, not the fix.

**What not to do:** don't move to a new domain to "escape" the problem, don't keep resubmitting validation or requesting indexing for hundreds of URLs, and don't mass-redirect deleted pages to the homepage.

If you share a few example URLs (one you kept, one you deleted) and how the wiki pages were built (scraped or API vs written), I can be more specific about which of these is your biggest lever.


=============== e14 ===============
QUESTION: I just launched a web app that turns user photos into Ghibli-style art, with some free credits to try it. I've started building backlinks, used Ahrefs to pick medium-difficulty keywords with 10K+ monthly searches, optimized the landing page title, meta description, header tags and keyword density, and published about six AI-assisted blog posts targeting long-tail keywords. It's been about a week since launch and traffic is still very low. What could I be doing better, and which other avenues should I explore?

----- ANSWER X -----
Honest take first: after one week, low traffic from SEO is completely normal. It isn't a sign you did something wrong. The bigger issue is strategic: you're relying on the slowest channel, in one of the most crowded niches in AI right now. Here's what I'd change.

## Why SEO isn't going to carry you yet

- **SEO timelines are measured in months, not days.** Ahrefs tracked 1M new pages and found only **1.74%** reached the top 10 within a year. 72.9% of pages ranking in the top 10 are over three years old ([Ahrefs, 2025](https://ahrefs.com/blog/how-long-does-it-take-to-rank/)). Summaries of the same data say high-volume keywords (10K+ searches) are much harder still ([Whitehat SEO](https://whitehat-seo.co.uk/blog/how-long-does-it-take-to-rank-on-google)).
- **"Medium difficulty" is relative to sites with authority.** A KD score assumes you can compete with the backlink profiles already ranking. A week-old domain has close to none. Keywords with 10K+ searches around "Ghibli AI generator / photo to Ghibli" have been fought over since the trend exploded in March 2025, when ChatGPT's image feature pushed it to record usage ([Reuters via Khaleej Times](https://www.khaleejtimes.com/business/tech/ghibli-chatgpt-usage-record)). Hundreds of near-identical wrapper sites launched then.
- **Keyword density is a 2012 lever.** It won't move rankings in 2026. Google has also said keyword stuffing alone doesn't make a page "unhelpful," which tells you it isn't the deciding factor either way ([summary](https://articles.entireweb.com/sv/searchengines/google-says-keyword-stuffing-alone-does-not-make-a-page-unhelpful/)).
- **Six AI-assisted posts in week one is a risk, not an asset,** if they're generic. Google is fine with AI-assisted content that's genuinely helpful. But mass-produced pages made mainly to rank fall under its **scaled content abuse** policy ([Google](https://developers.google.com/search/blog/2024/03/core-update-spam-policies)). A new site with thin, lookalike posts can get stuck in "Crawled – currently not indexed." It's better to have 2–3 posts that clearly couldn't exist anywhere else (see below).
- **Backlinks:** if these are bought or directory spam, stop. A handful of real links from relevant places beats dozens of junk ones.

## What I'd do instead (roughly in priority order)

**1. Lean on visual, social distribution, where your product sells itself**
Your output is a before/after image. That's ideal for short-form social, and it's where this trend actually lives.
- **TikTok, Instagram Reels, YouTube Shorts:** post before→after transformations of pets, couples, wedding photos, family photos and travel shots. Use your own photos, or ones users have explicitly opted in to share. Post daily for a few weeks. Hook formats: "turning my dog into a Ghibli character," "our wedding photos as an anime film," transition reveals.
- **Pinterest** is underrated for this. It's visual, search-driven and long-lived, and "Ghibli aesthetic" content does well there.
- **Reddit:** go to communities where the use case fits (pets, couples, gift ideas, r/SideProject, r/InternetIsBeautiful-style subs). Read each sub's self-promo rules first. Lead with the results, not the link.

**2. Do the one-time launch spikes**
Post on Product Hunt, Hacker News (Show HN, only if there's something technically interesting), and AI tool directories like There's An AI For That, Futurepedia and Toolify. These bring a burst of traffic and some genuinely relevant backlinks, which also helps your SEO.

**3. Differentiate, or you're competing with free ChatGPT**
Anyone can type "make this Ghibli style" into ChatGPT or Gemini for free. Ask why someone would use your site instead. Options:
- **Speed and convenience:** no prompt, no account, result in seconds. Make your first-run experience prove this.
- **Better outputs** for specific cases: consistent characters across a set of photos, couples or groups, pets, high-res printable output.
- **Productized outcomes:** printable posters, phone wallpapers, avatar packs, gift cards, framed prints (print-on-demand), animated clips. "Turn your wedding photo into a Ghibli-style poster to gift" beats "photo to anime" because it has a buyer and a reason to pay.
- **Viral loop:** watermark-free paid downloads with a subtle "made with [yoursite]" on free shares, plus referral credits.

**4. Rebuild the SEO plan around what a new site can win**
- Target **long-tail, use-case keywords** where results are weak: "ghibli style pet portrait," "anime wedding portrait from photo," "ghibli style family portrait gift." Then build **dedicated landing pages with real example galleries** for each. Tool pages with real outputs beat blog posts for "X generator" queries.
- Write a few posts with information others don't have: a side-by-side comparison of your outputs vs ChatGPT and Gemini on the same photos, a "which photos work best" guide with real examples, prompt and style breakdowns.
- Get the technical basics right: fast load, indexable example images with good alt text, Search Console and sitemap set up. Then give it 3–6 months.

**5. Fix your conversion before you buy more traffic**
With low traffic, every visitor counts. Check:
- How many visitors upload a photo?
- How many finish a generation?
- How many come back or pay?

Put a gallery of strong before/after results above the fold. Let people try with no sign-up (or one-click sign-up), and make the result easy to share.

## Two risks to keep in mind

- **Naming and IP:** "Ghibli" is Studio Ghibli's name, and Ghibli is actively pushing back against AI use of its work. A Japanese trade group that includes Ghibli (CODA) formally demanded in late October 2025 that OpenAI stop using members' content to train Sora 2 ([GamesRadar](https://www.gamesradar.com/entertainment/animation-movies/japanese-content-trade-group-whose-membership-includes-studio-ghibli-calls-for-its-work-to-stop-being-used-to-train-ai-without-permission); [Gizmodo](https://gizmodo.com/a-trade-group-that-includes-studio-ghibli-just-slapped-openai-with-a-letter-2000681040)). Using "Ghibli" in your domain, brand or logo, or implying affiliation, invites trouble with payment processors, app stores, ad platforms and possibly trademark complaints. Brand yourself neutrally (for example "anime-style" or "storybook" portraits) and use "Ghibli-style" only descriptively in content. Talk to a lawyer if the name itself includes "Ghibli."
- **Trend decay:** demand for the Ghibli style specifically peaked in spring 2025. Check the 12–24 month curve in Google Trends for your main keywords before investing heavily in SEO around them. Expanding to multiple styles (watercolor, Pixar-like 3D, comic, etc.) protects you if that keyword fades.

**If you only do three things this month:** post short before/after videos daily, launch on Product Hunt and the AI directories, and turn your blog effort into 5–10 use-case landing pages with real example galleries. Then revisit SEO results in 2–3 months, not next week.

----- ANSWER Y -----
One week is too early to judge SEO at all. A brand-new domain usually needs weeks just to get pages crawled and indexed, and months before it ranks for anything competitive. So low traffic right now isn't a sign you did something wrong. But a few of your choices will make that wait longer than it needs to be.

**Where I'd push back on the current plan**

The keyword targets are the big one. "Medium difficulty" is an Ahrefs estimate, not Google's view of your site, and a medium score with 10K+ searches is usually already crowded by sites with years of links. Ghibli-style terms in particular are full of established AI image tools and big publications, and ChatGPT already does this for free. For a week-old domain I'd go much narrower.

Keyword density isn't something I'd spend time on. Google is trying to work out whether the page satisfies the intent. For "turn photo into Ghibli art", the intent is "let me do it now", so the page that wins is one where the upload box sits above the fold with real before/after examples next to it.

On the six AI-assisted posts: that's not inherently a problem, but check them against what I'd do with any AI draft. In [how I write blog posts with AI](https://il.ly/blog/write-blog-posts-with-ai), the workflow is a concrete search intent, a manual outline, then original material added on top: your own screenshots, real examples, primary references, fact-checking and internal links to the tool. For you, the obvious original material is outputs from your own app. A post that shows 12 real transformations with notes on which photos work best is far more useful than generic tips about Studio Ghibli's art style.

On backlinks: relevant editorial mentions are worth having. Bought links or link-scheme packages aren't, and Google's [spam policies](https://developers.google.com/search/docs/essentials/spam-policies) say paid placements need sponsored or nofollow. Don't let a vendor's authority score drive this.

**What I'd build instead for search**

Make a handful of use-case tool pages, each matching one specific intent and each with the tool embedded and real outputs: pet photos, couple portraits, family photos, wedding photos, profile pictures, maybe landscapes. Those are narrower queries where a working tool and real examples can be the best answer, which a general article usually can't be.

Then, after a few weeks of Search Console data, apply what I call [Blitz SEO](https://il.ly/blog/blitz-seo): pick the one high-intent query and page that's already getting some impressions, and put a short sprint into making that page clearly the best result, with better examples, internal links and a clear path to the first free generation. Concentrated work on one page with traction beats spreading effort across 20 posts with none.

Before any of that, confirm the basics: the site is verified in Search Console, the sitemap is submitted, and your main pages show as indexed in URL Inspection. If they aren't indexed yet, that alone explains the traffic.

**Measure the free credits, not just visits**

Traffic is the wrong scoreboard on its own. Track visit to upload, upload to first finished image, and first image to paid credits. If people land and don't try it, more traffic won't save you.

Friction before the first result matters a lot here. For GenPPT, I compared our standard trial flow with a Google sign-in button in the hero plus a scroll-triggered modal, and reached-the-app starts went from [7.48% to 15.50%](https://il.ly/blog/google-signin). That changed two things at once and measured trial starts, not paid conversions, so treat it as a hypothesis for you: let people upload and see a preview with the least possible signup friction, then ask for an account to download or use more credits.

```sauce-visual
{"type":"flow","title":"Where each visitor can drop off","steps":[{"label":"Lands on a use-case page","detail":"Search, social post or a shared image","icon":"browser"},{"label":"Uploads a photo","detail":"Upload box above the fold, real examples beside it","icon":"cursor"},{"label":"Sees the first result","detail":"Free credit, minimal signup friction","icon":"spark"},{"label":"Shares or downloads","detail":"A share link that brings friends back to the tool","icon":"message"},{"label":"Buys more credits","detail":"The number that actually matters","icon":"flag"}]}
```

**Other avenues worth more than SEO right now**

This product is visual, and the result is the marketing. Short-form video and image posts showing before/after transformations will likely reach people far faster than search in your first months. Victor Guo has a useful framing for this: look for formats that keep breaking out on small accounts, then execute one better for your audience ([his breakdown](https://x.com/victorgu0/status/2117693795076854052)). His reported view counts are his own claims and views aren't customers, so judge any format by credit purchases, not reach.

Second, build sharing into the output itself: a share page for each creation with a "make your own" button, or bonus credits for a referral. If designing that loop is your next step, [Nikita Bier](/chat/nikita-bier) is the better mentor for it.

Third, check how AI assistants answer "best app to turn my photo into Ghibli style". Write down a fixed set of prompts, the engine and the date, and repeat them over time; one query proves nothing because answers vary. Pages that clearly state what the tool does, what it costs and what results look like are the kind assistants can summarize, though nothing guarantees a mention.

**One risk I'd think about early**

Building the whole brand and keyword strategy around "Ghibli" ties you to a trend that peaked with ChatGPT's image generator and to a studio's name you don't own. I'm not a lawyer, but I'd keep the brand name your own and use the style terms descriptively, and make sure the product has a reason to exist beyond one viral style.

If you share your landing page text, the six post titles and your Search Console indexing status, I can tell you which of these to fix first.


=============== e15 ===============
QUESTION: I run a small business in Canada, and when you search my brand name my own site doesn't show up on the first page; Facebook, Instagram and random sites that link to me outrank me. I've submitted my sitemap to Google Search Console, checked indexing, and built branded backlinks, but Google still ignores my homepage, so people looking for me end up on other platforms. Is Google punishing small or new sites, or do I need to approach brand SEO differently?

----- ANSWER X -----
Google isn't punishing you for being small. There's no "small business penalty." But Google also doesn't rank you first for your own name just because it *is* your name. Google's John Mueller put it bluntly: "just because you call your company something doesn't mean it'll show up on top in search like that." That's especially true when the name is generic or shared with other things ([Search Engine Roundtable, Dec 2024](https://www.seroundtable.com/google-generic-name-ranking-38504.html)). Your Facebook and Instagram pages outrank you because those domains are enormously authoritative, and their pages clearly say "this is [Brand]." Your site may not yet send Google strong enough signals that *it* is the official home of the entity.

Here's how I'd work through it, from quick diagnosis to the fixes that usually solve it.

## 1. Rule out a technical problem with the homepage (10 minutes)

"Indexed" isn't always what it seems. In Search Console, run **URL Inspection on your exact homepage URL** and check:
- **Is it indexed, and which URL is Google's chosen canonical?** A common culprit is that Google picked a different version as canonical: `http` vs `https`, `www` vs non-`www`, `/index.html`, or a duplicate domain. All variants should 301 to one version.
- **No `noindex`, no robots.txt block, and a 200 status.** Use "Test live URL" and look at the rendered page. If your site is built with heavy JavaScript (some site builders, single-page apps), make sure your brand name and text actually appear in the rendered HTML.
- Search `site:yourdomain.ca`. Does the homepage appear at all?

If Google has the wrong canonical or can't see the content, fix that first. Nothing else will matter until then.

## 2. Make the homepage unmistakably *about the brand*

- **Title tag:** put the brand first, e.g. `BrandName | What You Do in City`. Use an H1 that includes the brand name, and an intro sentence like "BrandName is a [type of business] in [city, province]."
- **Add WebSite structured data with your site name, plus Organization (or LocalBusiness) markup** on the homepage. Include `name`, `url`, `logo`, address and phone, and `sameAs` links to your Facebook, Instagram, LinkedIn and so on. Google says WebSite structured data on the homepage is the best way to signal your site name ([Google: Provide a site name](https://developers.google.com/search/docs/appearance/site-names)). The site name markup is a display signal, not a ranking factor. But together, these tell Google that your domain is the hub the social profiles belong to.
- **Point every profile back to the site.** Your Facebook, Instagram, LinkedIn, directory listings and so on should all link to your homepage, with consistent name, address and phone.

## 3. Set up and optimize a Google Business Profile (biggest lever for a local Canadian business)

For a small business, the branded search result people actually click is often the **Business Profile / knowledge panel** on the right or in the map pack, with your website button. Google says local ranking depends on relevance, distance and **prominence**. Prominence is "how well-known a business is," including links to your business and the number of reviews ([Google Business Profile help](https://support.google.com/business/answer/7091)). So:
- Claim and verify the profile with your exact business name (no keyword stuffing) and your website URL.
- Choose the right categories, hours and photos, and actively get reviews.
- Add consistent listings in Canadian directories and citations (Yelp.ca, YellowPages.ca, your local chamber of commerce, industry associations).

Even before your organic listing climbs, this gives brand searchers a clear official path to your site.

## 4. Check whether the name itself is the problem

Search your brand in an incognito window and read the results honestly:
- **Is the name generic or shared?** If it's "Maple Home Services" or a dictionary word, Google may read the search as a topic search, not a search for you. Mueller's advice for this case was to pick names you can reasonably expect to rank for ([SER](https://www.seroundtable.com/google-generic-name-ranking-38504.html); [Stan Ventures summary](https://www.stanventures.com/news/google-says-choose-site-names-you-can-rank-for-6476/)).
- If so, aim to rank for **brand + modifier** ("BrandName Toronto," "BrandName bakery"), which is what most people will actually type. Use that combination consistently in your titles, Business Profile and social bios.
- If the domain is new or recently changed, expect it to take a few months for Google to connect the dots.

## 5. Build real brand signals, not just "branded backlinks"

If the branded backlinks came from link packages, directories built for SEO, or blog networks, they probably do little. They can even look manipulative. Better:
- **Local press and partners:** local news, BIAs/chambers, suppliers, event sponsorships, local blogs, "best of [city]" roundups.
- **Real mentions and searches:** run your offline and social marketing so it pushes people to the website, e.g. the domain on packaging and receipts, and a link in your bio to a specific page.
- **Content that shows you're the real entity:** about page, team, address, contact details, and service pages with real photos.

## 6. Treat the social profiles as allies

For branded searches, ranking #1 while your own Instagram and Facebook take #2–4 is a *good* result, because you control the whole first page. Make sure those profiles are complete and link to your site prominently. The aim isn't to beat your own profiles. It's to make sure your site shows up among them and that third-party sites don't push it off the page.

## Quick checklist

1. URL Inspection on the homepage: correct canonical, indexed, no noindex, content visible.
2. Brand-first title and H1, plus WebSite + Organization/LocalBusiness schema with `sameAs`.
3. Google Business Profile verified, linked to your site, with reviews coming in.
4. Consistent name, address and phone, and links back to your site from every profile and directory.
5. Real local mentions instead of bought "branded" links.
6. Give it 4–12 weeks after the fixes, then re-check.

If you tell me the brand name (or whether it's a common word) and your domain, I can help pinpoint whether this is a canonical issue, a name-ambiguity issue, or just a new site that hasn't built enough entity signals yet.

----- ANSWER Y -----
Nothing you've described points to Google punishing you for being small or new. For a brand query, Google is choosing whichever page it's most confident *is* that brand. Right now your Facebook and Instagram profiles send clearer signals than your homepage does. So yes, approach it differently: stop treating it as a link problem and start treating it as an "is the homepage eligible, and does Google know it's the official you?" problem.

I can't see your site, Search Console or the live results from here, so treat what follows as a provisional diagnosis until you send me a few things.

**Step 1: confirm the homepage is actually eligible.** "Sitemap submitted" and "indexing checked" can still hide the real issue. Run URL Inspection on the exact homepage URL and look for these states:

| What URL Inspection says | What it usually means | What to do |
|---|---|---|
| "URL is on Google" | Eligible; this is a relevance/entity problem | Go to step 2 |
| "Duplicate, Google chose different canonical" | Google picked another version (www vs non-www, http, a trailing-slash or `?ref=` variant) | One canonical version, 301 the rest, self-referencing canonical |
| "Excluded by noindex" or "Blocked by robots.txt" | A leftover setting from a site builder or staging | Remove it, then request indexing once |
| "Crawled, currently not indexed" | Google fetched it but didn't find enough distinct content | Make the homepage say clearly who you are and what you sell, in real text |
| "Page fetch failed" or empty rendered HTML | Server, firewall or JavaScript rendering issue | Check the rendered HTML in the inspection tool |

Also check the Manual Actions report. If it's empty, there's no manual penalty, full stop.

One thing I'd specifically rule out: bot blocking. When I reviewed bot requests across 22 sites, I argued for deciding access by purpose, because [a blanket block can also stop search retrieval](https://x.com/illyism/status/2116793959041368471). A security plugin or a Cloudflare "block AI bots / bot fight" setting that's too aggressive can catch Googlebot too.

**Step 2: if it's indexed, make "this is the official site" obvious.** This is my advice for your situation, not a documented case:

- **Homepage title and H1.** Put the exact brand name first, then what you do and where: "BrandName | Custom Cabinets in Calgary". A surprising number of small-business homepages are titled "Home" or only describe the service.
- **Visible text.** Say the brand name, what you sell, who it's for and where you operate in plain HTML text, not only inside a logo image or a slider.
- **Organization markup** with your name, logo, URL and `sameAs` links to your Facebook and Instagram, matching what's visible on the page. Google's guidance is that [structured data should be consistent with visible content](https://developers.google.com/search/docs/appearance/ai-features); it helps understanding, it doesn't force a ranking.
- **Point every profile back to the site.** Facebook, Instagram, and especially a **Google Business Profile** if you serve Canadian customers from a location or service area. For a local small business that profile is often the strongest "this is the official entity" signal you can add for free.
- **Internal links and an About page** that repeat the brand name naturally and link to the homepage.

**About the branded backlinks.** If those came from directories, link packages or paid placements, I'd stop building them. Google's spam policies treat [manipulative link schemes as a violation, and paid placements need sponsored or nofollow attributes](https://developers.google.com/search/docs/essentials/spam-policies). Best case they get ignored. Genuine mentions are worth more: a local news piece, a supplier or partner listing you, a Canadian industry association, your chamber of commerce.

Also, don't keep hitting "Request indexing" repeatedly. Once after a real fix is enough.

**Why I'd treat this as urgent, not cosmetic.** People searching your exact name are your highest-intent visitors, and right now they land on platforms you don't control. With GenPPT, I traced a revenue drop to a [third-party comparison article whose referrals collapsed when its ranking fell](https://il.ly/blog/outputmaxxing). My own dashboards weren't monitoring that external dependency. Your situation is different (social profiles, not an article), but the risk is the same: your branded demand is flowing through someone else's page.

**A small test with a baseline.** In Search Console Performance, filter Queries to your exact brand name and note impressions, clicks and average position for the homepage today. Make the step 1 fix (if any) plus the step 2 changes, then compare over the next four to eight weeks. That timeframe is my rough estimate, not a promise. Alongside that, track how many enquiries or orders come from organic search, since a ranking win only matters if branded searchers convert on your site.

To narrow this down, send me:

1. The URL Inspection result for the homepage (screenshot is fine)
2. Your exact brand name and domain, and whether the name is also a common word or shared by another business
3. The homepage title tag and the first screen of visible text
4. Where those branded backlinks came from

A generic or shared name changes the plan a lot, so that one matters most.


=============== e16 ===============
QUESTION: I'm a lifelong entrepreneur, but this is my first time going the indie hacker route, and the project is ready. I don't want to do PPC because I don't have the budget. I've been told to use Product Hunt and other directories, but every other directory looks scammy and Product Hunt seems intimidating. How should I approach this launch, what are the best practices for Product Hunt now, and are there any non-scammy directories?

----- ANSWER X -----
Treat Product Hunt as one day inside a launch week, not the launch itself. The thing that actually moves people is a clear demo of your product doing something your buyer cares about, pushed to places where those buyers already are. Directories are a minor supporting act at best.

Two of my views shape how I'd approach this with no ad budget.

First, a launch is a [concentrated burst of attention, not a repeatable growth engine](https://x.com/mattepstein/status/2107041787357311165). It can bring signups, feedback and early customers, but something else has to carry growth the week after. In that same thread I argue virality depends on how impressively the product is demonstrated, not on production budget. That's good news for you.

Second, budget matters less than fit. When I wrote about [when an X launch is worth the money](https://x.com/mattepstein/status/2105708530074304954), my rule was that companies that raised over $15M can treat a big agency launch as a reasonable bet, while smaller teams should usually run it themselves. You're squarely in "run it yourself" territory, and that's fine.

## Start with the demo, because every channel reuses it

Before picking platforms, nail one asset: a short video (30 to 60 seconds) or GIF showing the product doing its main job. Start from what your ideal customer would have to believe to feel foolish not trying it, then find the most visible way to show that.

In my [four-part launch framework](https://x.com/mattepstein/status/2066664675542999369), the elements are a bold claim tied to a conversation people already have, the most striking moment in the first seconds, no context gaps (say the problem plainly before the product) and the strongest outcome. You don't need a crew for that. A clean screen recording with a voiceover works if the outcome is visible.

A rough 60-second shape I'd propose (adjust freely, it's not a fixed template):

- 0–6s: the result, shown, plus one plain-language line on who it's for
- 6–15s: the before-state your buyer recognizes
- 15–42s: the product doing the job, real screens, no random UI montage
- 42–52s: one piece of proof or the main objection answered
- 52–60s: the one action (try it free, join, book a demo)

That same cut becomes your Product Hunt gallery video, your X/LinkedIn post, your Show HN screenshot and your landing page hero.

## Product Hunt, made less intimidating

My research doesn't cover Product Hunt's current rules in detail, so this is my general advice, and you should check their current launch guidelines before your date because they change how launches get featured over time.

- **Don't ask for upvotes.** Asking people to "upvote us" or using upvote groups breaks their rules and can get a launch penalized. Ask your people to "check it out and leave honest feedback" instead.
- **Your first gallery image does most of the work.** Make it the outcome, readable at small size, not a logo on a gradient.
- **Tagline: what it does, for whom.** "Invoices that chase late clients for you" beats "The future of finance."
- **Post a maker comment right away**: why you built it, who it's for, what's free, what you want feedback on.
- **Spend the day in the comments.** Reply to every comment fast and specifically. My X launch framework calls for an active first hour focused on replies, and the same instinct applies here.
- **Line up your warm audience in advance**, ideally people who've already used it, so the first comments come from real users. You don't need a famous hunter.

The tradeoff to know: Product Hunt audiences skew toward makers, marketers and early adopters. If you're selling to dentists or contractors, a top-five finish can still bring few buyers. That's the same logic I use for X: [check your buyers actually spend time there](https://x.com/mattepstein/status/2105708530074304954) before betting the launch on it.

## Directories: how to tell the real ones from the scams

Again, general advice rather than something my research covers. Red flags: "launch on 300 directories for $49" bundles, guaranteed traffic or "top 10 placement", sold do-follow backlinks, paid upvotes, and sites with no visible community or comments. Most of those exist to sell listings to founders, not to send you users.

The ones that tend to be legit and free or cheap (check each one's current rules before posting):

- **Show HN on Hacker News** if your buyer is technical. Plain title, no marketing language, be there to answer questions.
- **Indie Hackers** for the build story, which suits your situation.
- **BetaList** if you're pre-launch or early access.
- **Relevant subreddits**, only where self-promotion is allowed, framed as "I built this, here's what I learned".
- **AlternativeTo**, and **G2 or Capterra** if it's B2B SaaS, because people there are actively comparing tools.
- Niche communities, Slack/Discord groups or newsletters where your exact buyer hangs out. These usually beat any general directory.

If you want the SEO side of directory links, [Ilias Ism](/chat/ilias-ism) is the better person to ask which listings are worth having for search.

## Use your entrepreneur network, it's your unfair advantage

You've built businesses before, so you likely have past customers, peers and contacts. Marc Louvion got [DataFast's first group of customers by introducing it to people who already bought ShipFast or CodeFast](https://marclou.com/p/how-i-grew-my-saas-to-5k-mrr). He didn't report a conversion rate, and he had a large adjacent customer base you may not, but the mechanism transfers: the warmest launch traffic comes from people who already trust you. Write them personally a few days before launch, with the demo.

## Then keep launching small

In my piece on [tech copying ecommerce's distribution playbook](https://x.com/mattepstein/status/2060819727237402731), I pointed to teams treating launches as a system: one big moment, then small feature launches every week. For you, that's a post on each meaningful update, each one reusing the same demo-first structure.

```sauce-visual
{"type":"flow","title":"Proposed no-ad-budget launch week","steps":[{"label":"Demo asset","detail":"One 30 to 60 second video showing the main outcome.","icon":"spark"},{"label":"Warm list","detail":"Personal messages to past customers and peers a few days before.","icon":"message"},{"label":"Product Hunt day","detail":"Gallery, maker comment, replies all day, no upvote asks.","icon":"flag"},{"label":"Communities","detail":"Show HN, Indie Hackers, buyer-specific groups over the following days.","icon":"browser"},{"label":"Weekly mini-launches","detail":"Ship and post one improvement each week.","icon":"target"}]}
```

Measure signups and activated users by source, not upvotes or views. Use a UTM or a "how did you hear about us" field on every link so that a week later you know which channel was worth repeating.

What's the product and who's the buyer? That decides whether Product Hunt is the main event or a side quest, and I can draft the demo script once I know.

----- ANSWER Y -----
Congrats on getting it ready. Your instinct is mostly right. Product Hunt is worth doing but not worth being scared of, and most "submit to 300 directories" offers are not worth your time. Here's how I'd approach it.

## 1. Treat the launch as a two-to-three-week sequence, not one day

For a bootstrapped product with no ad budget, a launch is mainly a reason to show up in places where your buyers already are, several times over. Product Hunt is one stop in that sequence. A rough order:

1. **Week 0, soft launch:** get 10–30 real people using it. Use friends in the target market, your existing network (as a lifelong entrepreneur you have more of one than most indie hackers), and one or two niche communities. You want working onboarding, a couple of testimonials, and confidence that nothing breaks on the main flow.
2. **Week 1, communities:** post a useful "here's what I built and why" write-up where your audience hangs out: a niche subreddit, Slack or Discord groups, LinkedIn if it's B2B, and Indie Hackers. Lead with the problem and what you learned. Don't post bare links.
3. **Week 2, Product Hunt:** by then you have users who can leave genuine comments, plus a short list of people who asked to be told when you launch.
4. **After launch, directories and SEO:** list on a handful of legitimate directories (below) for backlinks and a slow trickle of traffic. Then start the compounding channels: content, comparison pages, integrations and partnerships.

## 2. Product Hunt in 2026: what actually matters

Product Hunt's own Launch Guide is now quite explicit, and it clears up several myths. Here are the points worth knowing:

- **Featuring is an editorial decision.** The team reviews every launch and picks which ones go on the homepage leaderboard. Meeting the guidelines doesn't guarantee a spot ([How Product Hunt works](https://help.producthunt.com/en/articles/17734306-1-how-product-hunt-works)). They look for something genuinely fresh, a clear edge over alternatives, plain-language copy, a product that works on first use, and something people can actually try (closed betas generally don't qualify) ([What gets featured](https://help.producthunt.com/en/articles/17734341-2-what-kind-of-products-get-featured)).
- **Featuring has become much harder.** Launch volume has exploded. The tracker hunted.space shows roughly 1,000 launches a day over the last 30 days, with about 30 featured a day. Its by-year featured rate falls from 17% (2024) to 6% (2025) and 4% (2026) ([hunted.space Pulse](https://hunted.space/product-hunt-pulse)). A lot of that volume is low-quality spam, so a well-presented, real product does better than 4%. Still, plan as if you might not be featured, and don't make PH your only bet.
- **You don't need a hunter.** PH says to hunt your own product, and that "who posts it doesn't affect ranking." Paying someone to hunt for you breaks the rules ([Launch FAQ and myths](https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths)).
- **Not every upvote counts the same.** Votes from established, active PH members carry far more weight than votes from brand-new accounts. Ranking also uses comments, time since launch and other signals ([FAQ](https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths)). Getting 200 friends to sign up and upvote won't help much and can hurt.
- **Never ask for upvotes.** Ask people to try it and leave feedback. Don't run giveaways tied to upvotes, don't mass-DM strangers, and don't use extra accounts ([How to promote](https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid)). Avoid any "upvote service" you're offered. Those are the scammy part of the ecosystem.
- **Launch from your personal account.** Company accounts can't launch or comment. Launches go live at 12:01 AM Pacific, and you can schedule 1–30 days ahead ([FAQ](https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths)).
- **Day of week:** PH's official line is "the day you're most prepared for." Third-party data suggests weekends are easier to rank on. An analysis of 3,869 H1-2026 launches found Sunday had the fewest launches and the best average reception, while Tuesday was busiest and weakest. Weekend traffic is lower overall, though, and solo makers averaged fewer upvotes than small teams ([Anysite analysis](https://www.producthunt.com/p/anysite/who-actually-launched-on-product-hunt-in-2026)). If your goal is feedback and early users rather than a badge, a weekend launch is a reasonable choice for a solo maker.
- **You can relaunch.** After a significant update (a major feature set, new platform or redesign) you can launch again. If it's been less than two months, you need to submit a request ([Relaunch](https://help.producthunt.com/en/articles/17734411-7-relaunch-your-product)). A quiet first launch isn't a one-shot failure.

**Practical prep checklist:**
- Spend the 2–4 weeks before launch being a real PH member: comment thoughtfully on other launches and in the forums. PH recommends this directly, and it gives your account and your network weight.
- Write a descriptive tagline that says what it does and for whom ("Invoice reminders for freelancers that sound human", not "The future of getting paid").
- Use a first gallery image that shows the outcome, plus a 30–60 second demo video. PH's own launch guide says about half of Products of the Day since 2021 included one. It's optional, but it helps.
- Write a short maker comment: who you are, why you built it, what's different, and one specific question you want feedback on.
- Add a launch-day offer (an extended trial or discount) for PH visitors, and a landing page with one clear call to action.
- Clear your whole day and reply to every comment quickly and substantively.
- Set an honest goal, such as "50 sign-ups and 10 conversations," rather than "#1 Product of the Day."

## 3. Non-scammy directories and launch sites

A useful test: a legitimate site has real traffic from your target users, lets you list for free (or charges an honest flat fee for faster review), and doesn't sell "guaranteed upvotes" or "submission to 500 sites" packages. Pick the 5–8 that match your audience:

**General / maker audience**
- **[Hacker News: Show HN](https://news.ycombinator.com/showhn.html)**: free and high-impact *if* the product is technical or genuinely novel. It's brutal on marketing-speak. An analysis of 188k Show HN posts found the median post gets 2 points, and 50+ points puts you in the top 6%. The best odds came on Sunday evening US Eastern / Monday 00:00 UTC ([Show HN by the numbers](https://danfking.github.io/blog/2026/04/23/show-hn-by-the-numbers/)).
- **Indie Hackers**: post your story, numbers and lessons rather than an ad. The audience is engaged, but visibility depends on how much you participate ([startups.fm roundup](https://startups.fm/blog/best-free-startup-directories)).
- **BetaList**: only for genuinely pre-launch or early products. Free listings have a long queue, with a paid option to skip it ([BetaBoard](https://betaboard.beehiiv.com/p/top-startup-directories-for-pre-launch-products-in-2025)). Skip it if you're already fully launched.
- **Reddit**: r/SideProject, r/startups (follow each sub's self-promo rules), and above all the niche subreddit where your buyers are.
- **Smaller indie launch platforms** (Uneed, Peerlist Launchpad, Microlaunch, Fazier, DevHunt for dev tools): real but small audiences. They're good for a few backlinks and early-adopter feedback. Use the free tiers and don't pay for "premium placement" at the start.

**Evergreen, intent-driven listings (often more valuable than launch sites)**
- **AlternativeTo and SaaSHub**: people search them for "alternatives to X," so list yourself as an alternative to the incumbent you compete with.
- **G2 / Capterra (if B2B):** free basic profiles. They're only worth it once you can get a few real reviews.
- **Niche or industry directories**: for example, Zapier/Slack/Shopify app marketplaces if you integrate, and "There's An AI For That" if it's an AI tool. Integration marketplaces are underrated free distribution.

There are curated lists if you want more, such as the GitHub list [awesome-producthunt-alternatives](https://github.com/DirectorySurf/awesome-producthunt-alternatives) and a dev who [manually checked 100 directories and kept 16 free ones](https://dev.to/_41cda9e439997374d9a9f/i-manually-checked-100-startup-launch-directories-here-are-16-free-ones-to-start-with-1mgg). Be skeptical of any list that's also selling you a submission service.

## 4. What to expect, and where growth will really come from

Most launches, including Product Hunt, produce a spike lasting a day or two, then a long tail of almost nothing. Directories mostly give you backlinks and a trickle. The real value of the launch week is **conversations with your first users**, so put a "reply to this email, I read everything" line in onboarding and talk to everyone who signs up.

Without PPC, the channels that compound for bootstrapped products are:
- **Direct outreach** to the specific people with the problem. At your stage, 20 personal messages a day beat any directory.
- **SEO content** around problem keywords and "X vs Y" or "alternative to X" comparisons.
- **Communities where you're a genuine regular**, not a drive-by poster.
- **Integrations and partnerships** with tools your users already use.
- **Your own network**, which as a serial entrepreneur is probably your biggest unfair advantage.

If you tell me what the product is and who it's for (B2B or consumer, technical or not), I can narrow this to the 3–4 specific launch venues and a day-by-day plan for your PH week.


=============== e17 ===============
QUESTION: I'm a solo indie dev and I launched my open-source project on Product Hunt today, and it's basically invisible. The top products are all VC-funded or backed by big teams with built-in audiences, and mine is stuck at the bottom with almost no traffic. Is this just how Product Hunt works now, and does an indie project have any realistic chance there without an existing following?

----- ANSWER X -----
Partly, yes. A Product Hunt launch mostly measures the attention you bring with you on the day. Teams with an audience, a customer list or a launch crew start with momentum, and a solo dev with no following usually doesn't. So sitting near the bottom today tells you very little about whether your project is any good.

What it doesn't mean is that an indie open-source project has no path. It means Product Hunt is a weak place to put your main bet if you don't have an audience yet.

For Postiz, the attention that kept compounding came from the open-source side, not one launch day. I kept the project open source and charged for hosted convenience, and releases, relevant directories and developer communities brought attention and feedback. When the community asked for Docker packaging, I shipped it ([building Postiz on DEV](https://dev.to/nevodavid/i-did-it-my-open-source-company-now-makes-142k-monthly-as-a-single-developer-1179)). The revenue figure in that title is historical and self-reported, and the article has a muddled year in one comparison, so treat it as a story rather than a precise timeline.

The other thing I did was pick an audience the big players weren't serving. Postiz started with technical users instead of the marketer audience the incumbents were chasing ([my idea-selection framework](https://x.com/wickedguro/status/2090778859352563921)). That's your version of the VC problem: don't fight them for the general Product Hunt crowd, go where they aren't paying attention.

One honest note: some of my older posts include launch-day promotion stories ([Postiz at $20K MRR](https://x.com/wickedguro/status/2022361200932315279)). I wouldn't copy that part. Asking people to coordinate upvotes can get a launch penalized and doesn't build anything that lasts.

What I'd do with the rest of today:

- **Live in the comments.** Answer every question fast and with real detail. The people who do show up are often exactly the devs who might use or contribute.
- **Take it to where your users already are.** That's the communities around the problem your project solves. Follow each community's self-promotion rules and lead with what it does and a runnable example, not "please support my launch".
- **Make the repo convert the visitor.** The first screen of the README should show the outcome, setup should be one command if you can manage it, and a short GIF or demo helps. If someone can't get it running in a few minutes, the traffic is wasted anyway.
- **Measure the right thing.** Rank and upvotes are a different signal from people who actually installed it, opened an issue or came back. Track the next step in the funnel, not the leaderboard.

After today, treat every meaningful release as a small launch. Ship something people asked for, write up what changed, post it where those users hang out, collect the feedback and repeat. Product Hunt is one shot. That loop you can run every month, and it gets stronger as the community grows.

```sauce-visual
{"type":"flow","title":"Open-source distribution loop","steps":[{"label":"Ship a release","detail":"Something users or issues actually asked for.","icon":"flag"},{"label":"Post where devs are","detail":"Communities around the problem, following their rules.","icon":"message"},{"label":"Runnable in minutes","detail":"Clear README, one-command setup, quick demo.","icon":"browser"},{"label":"Collect feedback","detail":"Issues, comments and real usage, not just stars.","icon":"target"}]}
```

One thing would change my advice: who is this actually for? If it's developers, GitHub and dev communities are your main channel and Product Hunt is a side quest. If it's for non-technical people, the open-source repo won't reach them on its own, and you'll need a hosted version and a different place to find them.

----- ANSWER Y -----
That feeling is very common, and it's mostly structural, not a verdict on your project. Here's what's probably going on, what you can still do today, and where an open-source project tends to get better traction.

## First, check whether you were featured

This is the single biggest factor. Product Hunt's team manually picks which launches appear on the homepage leaderboard. Everything else still goes live, but it sits behind the "See all of today's products" link at the bottom of the list ([PH: what gets featured](https://help.producthunt.com/en/articles/17734341-2-what-kind-of-products-get-featured), [How PH works](https://help.producthunt.com/en/articles/17734306-1-how-product-hunt-works)). If you're not on the main homepage list, near-zero organic traffic is expected. Very few people click through to the unfeatured list.

The numbers make this concrete. According to the tracker hunted.space, Product Hunt has averaged roughly 1,000 launches a day over the last 30 days, with only about 30 a day featured. Its featured rate by year has fallen from 17% in 2024 to 6% in 2025 and about 4% in 2026 ([hunted.space Pulse](https://hunted.space/product-hunt-pulse)). Much of that flood is low-effort or spam, but it still means "not featured" is now the default outcome, not a sign that you did something wrong.

## Is it rigged toward funded teams?

Partly, but not through pay-to-win. It's mostly audience and preparation:

- An analysis of 3,869 launches in H1 2026 found solo makers averaged **123 upvotes**, versus 188 for 2–3 person teams and 288 for teams of 4+. Hunters with 10+ prior hunts averaged 79% more upvotes ([Anysite analysis](https://www.producthunt.com/p/anysite/who-actually-launched-on-product-hunt-in-2026)). Those are correlations, but they reflect what you're seeing: teams bring networks, and networks bring the early engagement the ranking rewards.
- Not all upvotes count the same. Votes from established, active PH members weigh much more than votes from new accounts ([PH FAQ & myths](https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths)). Bigger teams usually have people who've been active on PH for years.
- What PH says *doesn't* matter: you don't need a famous hunter ("who posts it doesn't affect ranking"), and finishing #1 isn't the only way a launch is worth it ([FAQ](https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths)).

So yes, a solo maker without a following is at a real disadvantage on PH. Realistically, Product Hunt is a weak *discovery* channel for an unknown open-source project. It works better as an amplifier once you already have some momentum.

## What to do with the rest of today

- **Turn the launch into conversations.** Share the PH link (or better, the GitHub repo) in places you're already a member: Discord/Slack groups, your X/Bluesky/LinkedIn, dev friends. Ask for *feedback* and for people to *try it*. Never ask for upvotes, which violates PH rules and can get the launch flagged ([PH promotion rules](https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid)).
- **Reply to every comment thoroughly**, and leave thoughtful comments on a few other launches.
- **Don't buy upvotes or join "upvote exchange" groups.** It gets launches removed and accounts banned.
- **Capture what you learn.** Every question someone asks is a hint for your README and positioning.

## Where open-source projects actually get discovered

For OSS, your real "launch day" is probably still ahead of you:

1. **Show HN (Hacker News).** This is the most proven channel for developer and open-source tools. A study of 188k Show HN posts found the median post gets only 2 points, but 50+ points puts you in the top 6%. Among successful posts, each upvote converted to roughly 1.4 GitHub stars within 48 hours. The best odds came around Sunday evening US Eastern (Monday 00:00 UTC) ([Show HN by the numbers](https://danfking.github.io/blog/2026/04/23/show-hn-by-the-numbers/)). Use a plain, specific title ("Show HN: X – an open-source Y that does Z"), link straight to the repo, and post a first comment explaining why you built it and the technical choices. The same study notes the spike fades within about 48 hours, so have your README ready to convert visitors.
2. **Reddit.** Pick the subreddits your users actually read: r/opensource, r/selfhosted (if it's self-hostable), r/programming, language or framework subs (r/rust, r/golang, r/reactjs…), and r/SideProject. Read each sub's self-promo rules and write a "what I built and what I learned" post, not an ad.
3. **GitHub itself.** Make the README sell in 10 seconds: a one-line description, a GIF or screenshot, a one-command install and a "why this vs X" section. Add topics/tags, and submit PRs to relevant "awesome-*" lists. A concentrated burst of stars from HN or Reddit is also what can put you on GitHub Trending, which brings its own second wave.
4. **Developer newsletters and aggregators.** Many weekly newsletters (language-specific ones like the "X Weekly" family, plus Console.dev and similar) accept submissions of new OSS tools. Lobsters is good if you can get an invite. Free dev launch sites like DevHunt exist, but treat them as minor.
5. **Content.** One solid technical blog post ("how I built X" / "why existing tools fail at Y") gets reposted much more readily than a product link, and it keeps bringing in search traffic.

Opinions from other OSS makers are mixed ([PH discussion on OSS launches](https://www.producthunt.com/p/general/is-product-hunt-a-good-place-to-post-an-open-source-software-launch), [Indie Hackers thread](https://www.indiehackers.com/post/is-product-hunt-a-good-place-to-share-an-open-source-project-d54b4ff6d7)). Some had good PH launches, and many say developer audiences mostly live on GitHub, HN and Reddit. The common pattern in success stories is stacking channels, so PH works best alongside them rather than alone.

## Product Hunt round two

This launch isn't wasted, and it isn't your last shot. PH lets you relaunch after a significant update, such as a major feature set, a new platform, or a v2. If your last launch was under two months ago, you submit a relaunch request ([PH relaunch rules](https://help.producthunt.com/en/articles/17734411-7-relaunch-your-product)). Next time:
- Spend the weeks before being an active PH member (commenting on launches, forums), since established accounts' engagement weighs more.
- Launch *after* you've built a small following from HN, Reddit and GitHub, so you have people who'll genuinely show up and comment.
- Consider a weekend. In the H1 2026 data, Sunday had about a fifth as many launches as Tuesday and the best average reception, though overall traffic is lower ([Anysite](https://www.producthunt.com/p/anysite/who-actually-launched-on-product-hunt-in-2026)).
- Lead with what's genuinely fresh, and say "open source" and "free/self-hostable" prominently. That's a real edge against the VC-backed tools on the board.

**Bottom line:** an indie project without an audience rarely wins Product Hunt on its own today, but it can still do well there as the second or third step. For an open-source project, I'd make Show HN plus two or three well-chosen subreddits your real launch, polish the README first, and come back to PH with a bigger release once you have a few hundred stars and some users willing to show up.

If you share the repo or what the project does, I can help draft the Show HN title and first comment, or pick the right subreddits.


=============== e18 ===============
QUESTION: We're 10 months into our first startup and launched our product last week; we've had 15+ sign-ups so far, and one user ran into bugs but is enjoying the product. My co-founder has been without a corporate job for a little over a year and is burning through savings. Assuming a 30% profit margin and a $15 subscription, we'd need over 4k paying customers to come close to a corporate salary. What growth should we expect after launch, and should we consider fundraising?

----- ANSWER X -----
Honestly, nobody can tell you what growth to expect after launch, and I'd be suspicious of anyone who gives you a number. One week and 15 sign-ups tells you people were curious. It doesn't yet tell you whether they'll come back or pay, and those are the two things your co-founder's savings actually depend on.

So before growth or fundraising, I'd change what you're counting. Sign-ups are easy to get and easy to buy, and they can rise while the product leaks. Back in 2013 I wrote about picking one compass metric that reflects recurring value instead of acquisition, reviewing it in a weekly report, and spending the meeting on what changed and what to do next ([pick your compass metric](https://tobi.lutke.com/blogs/news/11280913-pick-your-compass-metric)). For Shopify that was committed recurring revenue at the time. That's a historical choice for a different stage, so don't copy the metric, copy the habit.

For you, I'd track something like "people who used the core feature this week" and "paying customers," weekly, side by side with sign-ups but never replaced by them.

Now your math. Let me check it, because the assumption hiding inside it matters more than the 4,000.

At $15 a month and a 30% margin, each customer leaves you $4.50 a month, or $54 a year. So 4,000 customers is $60K a month in revenue and about $216K a year in profit, which is roughly $108K each before tax if you split it. Your number holds up. But the 30% margin is doing a lot of work, and I'd want to know where it comes from.

| Profit per founder per year (two founders) | Customers needed at 30% margin | Customers needed at 70% margin (illustrative) |
|---|---|---|
| $50K | 1,852 | 794 |
| $100K | 3,704 | 1,588 |
| $150K | 5,556 | 2,381 |

The 70% column is a hypothetical, not a benchmark. My point is that if most of your costs are fixed (hosting, tools, store or payment fees), margin usually improves as you grow, and the target moves a lot. If 70% of each $15 really goes to variable costs like AI inference, that's a pricing problem to solve now, not at 4,000 customers.

Also, the near-term number isn't a corporate salary. It's the monthly amount your co-founder needs to stop burning savings. That might be a few hundred customers, not thousands. Work that out first.

On fundraising, my advice: not yet, and not as a way to fix the savings problem by default. Right now you'd be raising on a story rather than evidence, and raising takes months of founder time away from the product exactly when you need to learn fastest. It also commits you to a business that has to get much bigger than 4,000 customers at $15. If what you want is a profitable company that pays you both well, that's a fine goal, and outside capital may simply be the wrong tool for it.

What I'd do this week is write the decision down. I've argued that good decisions under uncertainty come from making sound calls when you don't know the answer, not from waiting until you do ([decisions when the answer is not known](https://tobi.lutke.com/blogs/news/11280225-good-at-making-decisions)). Practically, that means:

- **Runway:** how many months of savings your co-founder has left, and the minimum monthly income they need.
- **Options:** keep going full time, co-founder takes part-time or contract work to stretch runway, or raise a small round.
- **Evidence and a date:** for example, "by a set date, X people using the core feature weekly and Y paying." If you hit it, raising becomes easier and maybe unnecessary. If you miss it, the part-time option kicks in before the savings hit zero.

And fix that user's bugs first, then talk to them. Someone who enjoys the product despite bugs is the most useful person you have right now. Ask what they'd lose if it disappeared, and ask the other 14 why they haven't come back, if they haven't.

If you want to go deeper on the $15 price, trials or churn, you could invite the [Adapty Subscriptions Expert](/chat/adapty-subscriptions), who focuses on subscription pricing and payback.

----- ANSWER Y -----
Congrats on shipping. Getting a product out after 10 months is a real milestone. Here's an honest take on growth expectations, your math, and fundraising.

## 1. Re-check your math. The price matters more than the margin

A 30% margin is low for software. Typical private SaaS gross margins sit around 70–80% (benchmarks vary by source: a 2025 dataset of 342 companies shows ~76–80% ([Aleph](https://www.getaleph.com/answers/saas-gross-margin-2026)), and reports citing the KeyBanc survey put it in the low-to-mid 70s ([summary](https://stealthagents.com/research/startup-gross-margin-benchmarks-2026))). If you meant *net* margin after paying yourselves and other costs, that's a different calculation. If your gross margin really is 30%, maybe because of heavy AI or API costs, that's worth fixing before you scale.

Here's how the number of customers you need changes with the price (gross MRR, before tax and fees):

| Target | At $15/mo | At $29/mo | At $49/mo |
|---|---|---|---|
| $10k MRR (~one decent salary, before costs) | 667 customers | 345 | 204 |
| $20k MRR (two salaries) | 1,334 | 690 | 409 |
| $60k MRR (your ~4,000 × $15) | 4,000 | 2,069 | 1,225 |

The takeaway is that **$15/month is a volume business**. If your customers are businesses or professionals, test higher pricing or a higher tier now, while you only have a handful of users. It's the cheapest growth lever you'll ever have. If it's a consumer product, $15/month is fine, but then you need a cheap, scalable acquisition channel, and that should be your main focus.

## 2. What growth to realistically expect after launch

- **The launch spike is normal, and so is the drop-off.** Most launches bring a burst of sign-ups for a few days, then a quiet period. 15 sign-ups in week one is a typical start, not a bad one. The real question is what happens in weeks 2–8.
- **Benchmarks for SaaS that survive:** ChartMogul's data shows the *median* SaaS company takes about **2 years 9 months from its first paying customer to $1M ARR**. The top 10% do it in about 9 months. Median companies grow about 2–2.5% per month, top-quartile about 5–7%, and top-decile 10–17% early on ([ChartMogul SaaS Growth Report](https://chartmogul.com/reports/saas-growth-report/2023/)). These figures carry survivorship bias, since they only include companies that got there. Your 4,000 × $15 target is $720k ARR, so even a good trajectory puts it roughly 1.5–3 years away, not months.
- **Funnel math:** to end up with 4,000 paying customers you need a lot of sign-ups. Free-to-paid conversion benchmarks are commonly cited around 2–5% for freemium, roughly 18–25% for no-card trials, and around 50% for card-required trials ([Crazy Egg roundup](https://www.crazyegg.com/blog/free-to-paid-conversion-rate/)). At 20% trial conversion, 4,000 customers means about 20,000 trials, and that's before churn. So model your plan as "sign-ups per month × conversion × retention," and measure your real numbers over the next 4–8 weeks.

**Over the next 4–8 weeks, track these signals, not total sign-ups:**
1. How many sign-ups reach the "aha" moment (activation)?
2. How many come back in week 2 and week 4 (retention)?
3. How many will **pay** at all. Get to your first 10 paying customers fast, even manually.
4. Would they be "very disappointed" if the product disappeared? Ask them directly.

The user who hit bugs and still enjoys the product is a good sign. Fix their bugs fast, get on a call with them, and ask what they'd pay and who else has this problem.

## 3. Should you fundraise?

Start with Paul Graham's question, **"default alive or default dead?"**: at your current burn and growth, do you reach profitability before the money runs out? He also warns against assuming you can raise, and suggests treating fundraising as plan A while writing down an explicit plan B ([Default Alive or Default Dead](https://paulgraham.com/aord.html)). Today you're almost certainly default dead on revenue alone, so the real constraint is your co-founder's personal runway.

**Arguments for raising (probably a small pre-seed):**
- It buys both of you time to find product–market fit full-time.
- Pre-seed money is available. US startups on Carta raised $10.4B across about 50k SAFEs and notes in 2025. Median post-money caps were around $10M for $250k–$1M rounds ([Carta, State of Pre-Seed 2025](https://carta.com/data/state-of-pre-seed-2025/)).

**Arguments against, or at least "not yet":**
- Pre-seed is getting more selective. Deal count fell 13% in 2025 even as total dollars held flat ([Carta](https://carta.com/data/state-of-pre-seed-2025/)). With one week of data and no revenue, you'd be raising mostly on team and market story. Fundraising also takes months of founder time you'd be taking away from customers.
- Investors need a credible path to a very large outcome. A $15/month product fits that only if there's a huge market and a scalable acquisition channel. If this looks more like a great $1–5M ARR business, venture money pushes you toward the wrong goals. Bootstrapping, angels, or later revenue-based financing may fit better.
- Raising after 6–10 weeks of real retention and payment data gives you much better odds and terms than raising now.

**My recommendation:**
1. **Set a hard runway date.** Work out exactly how many months your co-founder can go, and agree on a date to decide.
2. **Spend the next 6–10 weeks proving willingness to pay:** first 10–30 paying customers, a price test, and week-4 retention numbers. Talk to every user.
3. **Extend runway cheaply in parallel.** One founder doing part-time freelance or consulting is not failure. Plenty of companies bridge this way. Also look at accelerators (YC, Antler, local programs), which give modest capital plus a network and are designed for exactly this stage.
4. **Then decide.** If you see real pull and the market is venture-sized, raise a pre-seed with numbers in hand. If the business looks solid but modest, aim for "ramen profitable" with pricing and costs that make the founders' salaries reachable at a few hundred customers, not 4,000.

If you share what the product does, who pays for it, and your current costs, I can help you build a simple runway and growth model, and look at whether $15 is the right price.


=============== e19 ===============
QUESTION: A few months ago I launched a simple API that converts websites or raw HTML into high-quality PDFs using headless Chrome. I've written blog posts and docs, made a YouTube intro video, answered questions on Reddit and Quora, run Google Ads, built backlinks and directory listings, and posted from Facebook and X accounts, but the results are underwhelming: a few signups and free trials, very few conversions, and low traffic. How do I find my first 50-100 paying customers when organic and content marketing aren't taking off?

----- ANSWER X -----
I'd stop adding channels for a while. Your list is wide but thin, and for a developer API the first 50 to 100 customers usually come from finding the specific people who repeat the job and showing them their own output, one conversation at a time.

That's roughly how my own early days looked. For Bannerbear's first 25 paying customers, I talked directly to early users, kept improving the product and wrote tutorials. A referral credit did nothing noticeable, an affiliate program helped a little, and I honestly couldn't point to one repeatable channel that got me there ([the experiments behind the first 25 paying customers](https://www.bannerbear.com/blog/how-to-get-your-first-25-saas-customers/)). So "nothing is taking off" at this stage is normal. The fix is focus, not more surface area.

**1. Count your real denominator first**

Before you change anything, pull your recent signups and check how many actually converted their own URL or HTML into a PDF. Separate obvious junk or automated registrations from real people, then compare activated accounts with the absolute number of payers.

When I did this at Bannerbear, I looked at 200 recent registrations and whether each had created a first project. A lot were suspicious accounts with no activity, and filtering them out changed the conversion rate dramatically while the number of new paying customers stayed about the same ([what I found inside my signup denominator](https://www.bannerbear.com/blog/how-i-increased-my-saas-conversion-rate-by-7x/)). The lesson for you: "few signups, few conversions" might hide a small group of serious users worth talking to today.

**2. Talk to the payers and one serious trial who left**

Email every paying customer and a couple of trials who rendered real documents and then went quiet. Ask what they were generating, how often, and what they used before. The difference between the person who paid and the qualified person who left is your next experiment.

**3. Sell the part they don't want to operate**

Here's the uncomfortable bit about your category: any developer can get Puppeteer printing a PDF in an afternoon. What they don't want is to own it in production. Think Chrome memory spikes, missing fonts, broken page breaks, timeouts and queueing when a thousand invoices go out at month end.

In my [September 2026 piece on rebuilding Bannerbear](https://www.bannerbear.com/blog/how-to-pivot-your-saas-company-in-the-age-of-ai/), I separated writing a feature from operating it reliably, and suggested looking for work a buyer is reluctant to own. Those are my strategic hypotheses, not proven results, but I think they fit an HTML-to-PDF API very closely. Your homepage and outreach should talk about that operational pain, not "high-quality PDFs."

**4. Pick one buyer who repeats the job**

Someone who needs one PDF of a web page is a visitor. A SaaS team that generates invoices, reports or statements for every customer every month is a buyer, because they need the next batch and the one after that. I'd choose one of those groups and make the landing page, demo and examples about their exact document.

Bannerbear went through a version of this. A rebrand got attention but few sales. I then left the Shopify app store and exposed the template editor through a REST API, developers started using the rendering in workflows I'd never anticipated, and I later described the product in terms of the jobs it handled ([the product and buyer behind the API pivot](https://www.bannerbear.com/journey-to-10k-mrr/)). That was a change of buyer as much as a change of delivery. My history can't prove there's demand for your API, but it's the reason I'd question who your current channels are attracting.

**5. Go find people already fighting this problem**

This is my suggestion for your situation, not something from my own playbook. Look for developers publicly struggling with headless Chrome PDFs: GitHub issues on PDF libraries, Stack Overflow threads about page breaks or fonts, people running Puppeteer on serverless and hitting memory limits. Also look at SaaS products whose docs mention PDF exports of invoices or reports.

Then send a short, personal note with a rendered PDF of their actual page or a document like theirs, plus the exact API request that produced it. Offer to help them integrate. Something like 15 to 20 of these a week is a reasonable starting volume for one person, but I can't tell you how many will convert. Track replies, first real render and payment so you learn which buyer responds.

**6. Let people judge the output before signing up**

Bannerbear visitors could generate an image before creating an account and see example API requests next to the demo. I also wrote about technical problems I'd personally debugged. I didn't have the tracking to rank those activities by revenue impact ([how the live demo fit into developer marketing](https://www.bannerbear.com/blog/one-year-of-marketing-a-saas-from-10k-to-20k-mrr/)), so treat it as what I did, not a measured lift. For you: paste a URL or an invoice template, get the PDF, and see the curl request underneath.

```sauce-visual
{"type":"flow","title":"One marketing week for the PDF API","steps":[{"label":"Audit signups","detail":"Real renders vs junk vs payers.","icon":"target"},{"label":"Talk to payers and leavers","detail":"What document, how often, what before.","icon":"message"},{"label":"Pick one repeated document","detail":"Invoices, reports or statements for one buyer type.","icon":"flag"},{"label":"Send their own output","detail":"Rendered PDF plus the exact API request.","icon":"browser"},{"label":"Track to payment","detail":"Reply, first real render, paid.","icon":"cursor"}]}
```

**On free tools and ads**

If you build a free tool (say, an invoice PDF generator), decide what it's for. My certificate generator and other free tools brought search traffic and inbound links, but visitors who need a single free file may never subscribe ([how I evaluated free tools](https://www.bannerbear.com/blog/7-lessons-growing-a-bootstrapped-saas-to-50k-mrr/)). My inference is that the same risk applies to your Google Ads: generic "HTML to PDF" searches probably attract a lot of one-off users.

Finally, protect the time. I alternate coding weeks and marketing weeks because, as a solo founder, it's too easy to keep polishing one more feature ([why I do 50% coding and 50% marketing](https://www.bannerbear.com/blog/why-you-should-do-50-coding-and-50-marketing-as-a-solo-tech-founder/)). I'd put a date on your next marketing week and spend it entirely on steps 1 to 5 for one buyer. That schedule worked for me, but it can't predict the growth you'll get.

----- ANSWER Y -----
You've already tried most of the broad channels, and that tells you something. You don't need more channels. In a crowded developer-tool category, the first 50–100 customers almost never come from general awareness. They come from finding people who already have a PDF-generation problem, ideally at the moment it hurts, and getting them to a working PDF quickly. Below is how I'd change course.

## 1. Why the current approach isn't working

**HTML-to-PDF is a crowded, half-commoditized category.** You're up against established APIs (DocRaptor, PDFShift, Api2Pdf, PDFMonkey and others), newer cheap entrants (PDFGate is [listed at around $9–15/month](https://toolradar.com/compare/docraptor-vs-pdfgate)), and free self-hosted options like Gotenberg or plain Puppeteer. Most developers who see "headless Chrome → PDF" think "I could do that myself." So "high-quality PDFs with headless Chrome" doesn't give anyone a reason to pick you. Your pitch has to name the pain they hit after they tried doing it themselves.

**Your effort is spread thin.** Blog, YouTube, Reddit, Quora, Google Ads, backlinks, directories, Facebook and X, each done lightly, add up to little. The founders who succeeded here went deep on one or two places where the buyers already were. PDFShift, the best-known indie example, launched on Indie Hackers, got [1,059 upvotes and Product of the Day on Product Hunt](https://superframeworks.com/blog/pdfshift), and then kept answering HTML-to-PDF questions on Quora in a low-key way. Today [about 46% of its traffic is organic search](https://superframeworks.com/blog/pdfshift). That was 2018, when there was less competition. You won't copy their results with the same playbook today.

**You have a conversion problem as well as a traffic problem.** You say you have signups and trials but very few conversions. The people who signed up are your most valuable source of information right now.

## 2. Pick a wedge where the pain is acute

People pay for a PDF API when doing it themselves becomes painful. Choose one or two of these, build your messaging and landing pages around them, and drop the generic pitch:

- **wkhtmltopdf refugees.** The wkhtmltopdf repo was [archived in January 2023](https://computingforgeeks.com/wkhtmltopdf-alternatives/). It won't get fixes or security patches, and its WebKit engine is [frozen with known unpatched CVEs](https://hackernoon.com/dinktopdf-c-alternative-the-hidden-dependency-risk-in-2026). Many older Rails, PHP/Laravel, Django, .NET and Odoo apps still use it. "Swap wkhtmltopdf for a modern Chrome renderer in 10 minutes, same output, plus flexbox and grid support" is a concrete offer aimed at a group that's easy to find.
- **Puppeteer-on-serverless pain.** Running Chrome on Lambda, Vercel or Cloud Run means fighting bundle size, missing fonts, memory, cold starts and timeouts. Developers searching for those errors are already in the market.
- **One vertical use case.** Invoices, reports, certificates or contracts for SaaS products. "Generate invoices from your app" sells better than "convert HTML to PDF", especially with ready-made templates.
- **No-code builders.** Bubble, Airtable, Zapier, Make and n8n users can't run headless Chrome at all. They are often the least price-sensitive buyers, and the platforms' marketplaces give you distribution.

## 3. Get your first 50–100 customers (roughly in priority order)

**A. Mine your existing signups (this week).**
- Email every trial user personally, from you, in plain text: "What are you trying to generate? Did it work?" Expect replies from the ones who are serious.
- Check activation. What share made a first successful API call, and how long did it take? If it's over 5 minutes, or fewer than half get there, fixing that matters more than any channel. Add copy-paste snippets for each language, a no-signup playground, and a template that renders an invoice in one click.
- Offer a 20-minute call to anyone who's active. Find out what blocked them: price, a rendering bug, trust or security, missing features (headers and footers, page breaks, async jobs, webhooks, S3 upload).

**B. Targeted outbound to people with a visible problem (the main lever).** Cold outreach works when it's specific:
- Search GitHub for public repos and open issues about wkhtmltopdf, puppeteer PDF problems, "pdf page-break", "chromium lambda". Also look at Stack Overflow, framework forums and Odoo or Frappe threads ([example](https://discuss.frappe.io/t/wkhtmltopdf-alternative/108812)).
- When a company is behind the repo, write to the engineer: "Saw you're still on wkhtmltopdf for invoices in X. Here's your template rendered through our API [link]. Want me to wire it in?" Doing the migration for them is the best close.
- Send 15–25 of these a day. One screenshot-API founder logged [17 sent, 3 replies, 1 call](https://allscreenshots-dev.pages.dev/blog/day-26-customer-acquisition) in a push, and their [second customer came from a cold email that turned into a pilot](https://allscreenshots-dev.pages.dev/blog/day-27-second-customer). The numbers are small, but this is how the first 50 usually come in.

**C. Be where the buying happens: integrations and marketplaces.** Ship a Zapier, Make or n8n app, a Bubble plugin, a Laravel or Rails package, and npm and PyPI SDKs, and list on RapidAPI. Each one is a ready-made audience searching for "PDF" inside a tool they already use. These convert far better than Facebook or X posts.

**D. Write content that matches buying intent.** Pause general blog posts. Write pages people find when they're actively switching:
- "wkhtmltopdf alternative / migration guide (Rails, Laravel, Django, .NET)"
- "Puppeteer PDF on AWS Lambda: why it breaks and how to fix it"
- "[Competitor] alternative" and comparison pages. Competitors do this heavily ([example](https://21pdf-marketing.pages.dev/blog/pdfshift-alternative)) because it works.
- Free tools that rank and lead to signups: an HTML/CSS print preview, a "test your invoice template" page, a page-break debugger.

**E. Agencies and SaaS builders as multipliers.** One dev agency that standardizes on your API brings 5–20 client projects. Offer agencies a partner plan, white-label docs and priority support.

**F. Stop or pause** broad Google Ads, Facebook, generic X posting and directory submissions. Keep only things that bring in signups who activate.

## 4. Check pricing and packaging

- Make the first paid step easy: a low monthly plan with a clear PDF quota, plus overage, so a developer can put it on a company card without asking anyone.
- Don't make the free tier so generous that hobby use never has to upgrade. Limit volume and add a watermark, rather than limiting quality.
- Sell what buyers actually worry about: uptime, data handling (no storage, EU region), consistent rendering, async jobs and webhooks for large documents.

## 5. A 30-day plan

| Week | Focus |
|---|---|
| 1 | Personally email every past signup. Fix time-to-first-PDF. Choose one wedge (I'd start with wkhtmltopdf migration). |
| 2 | Build a list of 200 repos or companies with visible wkhtmltopdf or Puppeteer-PDF pain. Send 20 personalized outreach emails a day with a rendered sample. |
| 3 | Ship one integration (Zapier/Make or a framework package). Publish 2–3 migration and comparison pages. |
| 4 | Review: which source gave you activated users and paying ones? Double down on that and drop the rest. |

**Reality check:** at roughly $20–50/month per customer, 100 customers is about $2–5k MRR. That's very achievable with manual, targeted work. Count paying customers per channel, not traffic. If 300 targeted emails and talks with your activated users still produce no buyers, that points to positioning or product, not marketing. The calls in step A will tell you which.


=============== e20 ===============
QUESTION: I've built a habit-tracking app for 3 years: 35,238 installs, $86 MRR from 20 subscribers, 0.8% free-to-paid conversion, and retention of D1 4.2%, D7 1.1%, D30 0.9%. I've rebuilt onboarding 4 times and added AI coaching, gamification, a WearOS app, daily notifications and early wins in the first session, but D1 never moved; 9 power users love it (one said they'd cry if it disappeared), yet none of them pay, 30% of subscribers have zero activity, and cancellations are 43% 'don't use it enough' and 30% cost. I've tested $1-6/month with PPP. Is this a pricing, positioning or feature problem, or is the category unfixable? What am I blind to?

----- ANSWER X -----
I don't think this is mainly a pricing problem, and I don't think the category is unfixable. Your numbers point to two other things: most people who install don't get a reason to come back tomorrow, and your paid plan isn't attached to what your best users actually value.

```sauce-visual
{"type":"bars","title":"Your reported retention","unit":"% of installs","basis":"user","items":[{"label":"D1","value":4.2},{"label":"D7","value":1.1},{"label":"D30","value":0.9}],"caption":"User-reported figures. Almost all of the loss happens before day 1; the curve nearly flattens after day 7."}
```

**What the numbers are telling you**

A D1 of 4.2% means roughly 96 of every 100 installs never come back the next day. You've rebuilt onboarding four times, added early wins and notifications, and it hasn't moved. When a number survives that many screen-level fixes, my inference is that the problem sits upstream: who is installing, and what they think they're getting.

Now look at the tail. You go from 1.1% at D7 to 0.9% at D30, so most people who make it to day 7 are still around at day 30. For a small group, the app works. That's the opposite of a dead category, and it's the most valuable data you have.

**Why I don't think price is the lever**

43% of cancellations say "don't use it enough," and 30% of your current subscribers have zero activity. When someone isn't using something, almost any price feels too high, so I'd read part of the 30% "cost" answers as the same value problem. You've also already tested $1 to $6 with PPP.

One thing to check: 0.8% of 35,238 installs is about 282 people. If that's lifetime conversions and only 20 still pay, then keeping payers is a much bigger leak than converting them. If the 0.8% uses a different denominator, tell me which, because it changes where I'd look first.

**What I think you're blind to**

First, a habit tracker's core action usually isn't the habit itself. In Duolingo, the lesson is the useful thing you repeat. In a tracker, the run or the meditation happens somewhere else and the app is a checkbox, so gamification can end up rewarding checking boxes. In my [TED talk on making learning as addictive as social media](https://www.ted.com/talks/luis_von_ahn_how_to_make_learning_as_addictive_as_social_media), I described borrowing techniques from games and social media while keeping learning at the center. The mechanics only made sense around a real task. I'd also ask what the natural return frequency is for the habits people set up, because not every habit is daily.

Second, you've been adding scope (AI coaching, gamification, a WearOS app) instead of making one path work. [Duolingo's handbook](https://blog.duolingo.com/handbook/) describes picking a small outcome, making it work well, shipping a test with a clear success measure and reviewing it before expanding. That's how a company operates, so for a solo developer it's an adaptation, but the discipline fits you.

Third, you've been designing for the 96% who leave instead of learning from the people who stay. Your nine power users and the roughly 1% still there at D30 should define what "activated" means: which habit they picked, how many habits they set up, whether they set a reminder, and where they came from. That pattern is a correlation, not proof of cause, but it's a much better starting point than a guessed aha moment.

Fourth, your power users don't pay because the free version already gives them what they love. That's a packaging question, not a price level question.

**What I'd do over the next few weeks**

1. Freeze new features.
2. Call the nine power users. Ask what they track, what they'd lose if the app vanished, and what they'd happily pay for. Then talk to a few of the inactive subscribers and recent cancellers.
3. Compare first-session behavior and install source for D7 retainers against D1 churners.
4. Pick one specific person and habit from that pattern. Rewrite your store listing and first session around that promise, then measure D1 and D7 for new installs against your current numbers. Decide in advance what counts as a win; for example, I'd want to see D7 clearly above your 1.1% over a few thousand installs, but that threshold is my suggestion, not a benchmark.
5. Leave pricing alone until retention moves. Then rebuild premium around what power users told you they value.

**Is it worth a fourth year?**

Early on at Duolingo, we focused on retention and kept experimenting with the product instead of letting short-term monetization pressure drive decisions ([my conversation with Eric Ries](https://news.theleanstartup.com/p/luis-von-ahn)). But we had funding and a long horizon, and you're a solo developer at $86 MRR after three years. So set a window: if a focused version for one audience can't move D7 in a fair test, that's real evidence that the generic version isn't worth more years, and you can decide with data instead of hope.

When you get to repackaging the paid tier, [Adapty Subscriptions Expert](/chat/adapty-subscriptions) can help think through plans, trials and churn.

----- ANSWER Y -----
This is a hard question to ask after three years of work. Here's my honest read: **it's mainly an audience and positioning problem, with a monetization-design problem on top. It's not a feature problem.** The category isn't unfixable, but a generic habit tracker is close to it for a solo developer. The clue that I think you've missed is in your D1 number.

## 1. Your D1 doesn't look like an onboarding problem

Typical health and fitness retention looks something like **D1 ~27%, D7 ~13%, D30 ~8%** in [Adjust's data](https://trysonar.app/blog/app-user-retention-benchmarks-and-what-moves-it.md). AppsFlyer data puts D30 for the category [around 3%](https://businessofapps.com/data/health-fitness-app-benchmarks). Your D30 of 0.9% is low but not absurd. **Your D1 of 4.2% is roughly 6x below typical.**

You rebuilt onboarding four times, added early wins, coaching and gamification, and **D1 never moved**. When nothing you change inside the app moves a metric, the cause is usually outside the app or in how it's measured. Things to check:

- **Who's installing, and why.** Which store keywords, ads, countries or listing promises bring people in? A listing that ranks for something adjacent, or installs from incentivized or low-intent sources, can produce a 4% D1 whatever the onboarding looks like. Break D1 down by acquisition source, country (your PPP pricing suggests a large share of installs come from lower-income markets) and device.
- **Measurement.** Is D1 based on store "installs" or analytics "first opens"? What share of installs ever open the app? Is retention counted only when the analytics event fires, and could battery-optimization settings on Android stop it? Is a WearOS-only session counted? A 4.2% D1 with 4 onboarding rewrites behind it calls for a measurement audit first.
- **Your curve flattens.** D7 1.1% → D30 0.9% means almost everyone who survives the first week stays. That's a product with a small, real core audience, not a broken product. The problem is that very few of the people who install are that audience.

## 2. Your best users have no reason to pay

- **9 power users love it and none pay.** That means the free version already gives them everything they need. Your paywall sits on features your best users don't need: AI coaching, gamification and other extras added to fix retention.
- **30% of subscribers have zero activity, and 43% cancel because they "don't use it enough".** Those are the same type of person. They're paying for the *intention* to build habits, not for the app. They were always going to churn.
- **30% cite cost, at $1–6/month.** At these prices, "cost" usually means "not worth it to me", not "I can't afford it". More PPP price cuts won't fix that.

So the people who value the app don't pay, and the people who pay don't use it. That's a packaging problem, and lowering prices can't fix it.

## 3. Is the category the problem?

Generic habit tracking is crowded and pulled toward free. On Android, for example, **Loop Habit Tracker** is free and open source, and every platform has polished paid options. "Another habit tracker with AI and streaks" has nothing users can tell apart, which may also explain the low-intent installs.

The habit apps that monetize usually own a **specific outcome or identity**, not "habits" in general: sobriety and quit-counters, self-care framed as caring for a pet, ADHD routines, Apple-native minimalism, and so on. Your 9 power users are probably your positioning, if you look at what they have in common.

## 4. What I'd do in the next 4–6 weeks

1. **Audit the funnel (1 week).** Track listing view → install → first open → first habit created → D1, broken down by source, country and keyword. If one source or country holds D1 at 15–25% and the rest are at 2%, you've found a positioning and acquisition fix, not a product fix.
2. **Interview the 9 power users and all 20 payers.** What do they use it *for* (the specific habit, context, life situation)? What would they lose if it disappeared? What would they pay for? Then ask the person who'd cry plainly whether they'd pay for a lifetime license or a supporter tier.
3. **Repackage monetization around how your loyal users behave:**
   - Offer a **one-time or lifetime purchase**. Habit trackers are long-lived utilities, and many fans prefer paying once.
   - Put the paywall at a point of commitment: unlimited habits past a small number, history and analytics past N days, widgets, backup and sync, Wear complications. Your power users rely on these, unlike the AI extras.
   - Test a **free trial to subscription** for new users instead of soft freemium. RevenueCat reports a [median trial-to-paid of 39.9% for health and fitness](https://athletechnews.com/?p=124212), and download-to-paid medians for the category are around [2.7–4.2%](https://adapty.io/blog/freemium-to-premium-conversion-techniques). You're far below that today. Treat these as directional, since most are from secondary sources.
4. **Reposition around one niche** taken from the interviews, and rewrite the store listing, screenshots and keywords for it. Expect fewer installs and much better D1. That trade is worth making.
5. **Stop adding features** until steps 1–4 have run.

## 5. Set an exit rule

Three years for $86 MRR is a lot. Decide your thresholds now, for example: "If a niche listing doesn't get D1 above 15% and the repackaged pricing doesn't double MRR within 90 days, I put it in maintenance mode and move on." The real core users you have are evidence that *something* in this app works. Whether that something can support a business depends on how many more people like them exist and how cheaply you can reach them. The funnel audit and interviews will tell you that within weeks. Another round of features won't.

**Summary:** it's not pricing, and not features. It's who you're attracting, and a paywall that doesn't line up with what your real users value. The generic category is close to unfixable. A specific niche inside it may well not be.


=============== e21 ===============
QUESTION: We're getting ready to launch our first self-serve onboarding flow for our B2B SaaS, so customers can get started without booking a demo. Should I put a Stripe credit-card wall with a 30-day trial up front, or let users try the product without a credit card and show warnings as day 30 approaches? My goal is to speed up how fast good-fit customers try the product and start paying for it.

----- ANSWER X -----
I'd launch without a credit card. But I wouldn't rely on a 30-day clock and day-30 warnings to get people to pay.

For your goal (good-fit customers trying the product and paying sooner), the card wall mostly solves a different problem. It filters out tire-kickers and turns forgetfulness into charges. It doesn't help anyone reach value faster, and it removes people before they've seen anything.

The forgetfulness part is what worries me. With VirallyBot, selling before building finally got me a paying customer, but customers who didn't use it churned, and annual billing didn't fix that ([my retrospective on ten years of failures](https://newsletter.marclou.com/p/i-ve-made-3m-with-my-36-startups)). A card taken at signup is a milder version of the same trap: a charge on day 31 from a team that never set the product up, followed by a refund request, a chargeback or a cancellation a month later. That's a billing event, not a good-fit customer.

There's also a learning reason for your first self-serve flow. You don't know yet where people get stuck. Without the card, more people reach the product and you can see every drop-off between signup and the first useful result. You need that before you tune anything else.

Here's what I'd change in your plan:

1. **Ask for payment when they get value, not on a date.** A day-30 warning says "time's running out." A prompt triggered right after the first real result ("you just did X, keep it running for $Y/month") asks for money when the value is obvious. Keep the date-based reminder as a backup, with the billing terms stated clearly.
2. **Size the trial to your real time-to-value.** If a good-fit team can see the result in two days, a 30-day trial puts off their decision for weeks. I'd start around 14 days if setup takes a few days, shorter if it's instant. That's my suggestion for you to test, not a rule I've proven.
3. **Cut onboarding down to the steps that deliver the promise.** For DataFast, I deferred team invitations and custom goals, kept setup to installing tracking and connecting payments, and showed a short video of a populated dashboard while new accounts waited for their own data ([onboarding is killing your SaaS](https://newsletter.marclou.com/p/onboarding-is-killing-your-saas)). Revenue per visitor went from $0.04 at launch to $0.30 in the 30 days before that post, but lots changed between those periods, so I can't credit onboarding alone.

```sauce-visual
{"type":"flow","title":"Proposed no-card trial path","steps":[{"label":"Sign up, no card","detail":"Work email plus the one question that tells you if they fit.","icon":"browser"},{"label":"Core setup only","detail":"Only the steps needed for the first result. Invites and settings come later.","icon":"cursor"},{"label":"First useful result","detail":"Your activation event. Track how long it takes.","icon":"target"},{"label":"Upgrade prompt at value","detail":"Ask for the card right after the result, with clear pricing.","icon":"spark"},{"label":"Date reminder as backup","detail":"Only for accounts that haven't hit the result yet.","icon":"message"}]}
```

I'd flip to card-up-front in a few cases. Each free signup might cost you real money (heavy compute, manual setup, sales follow-up). Good-fit buyers might be a small slice of signups, with your team losing time on the rest. Or your buyers might be used to entering a card for this kind of tool. In those cases the card works as a qualification filter, and that's a fair trade.

If you'd rather settle it with data than opinions, split new signups between the two flows. Measure **paid and activated accounts per 100 people who reach the signup page**. Count from the page, not from trial start, because the card wall removes people before the trial begins. Guardrails: refunds, chargebacks and cancellations in the first billing cycle, plus accounts that paid without ever reaching the activation event. Only keep the card wall if it wins on customers who are still paying after their first renewal, not just on day-31 charges.

One caveat: early B2B self-serve volume is often too low for a clean split test. If you only get a few dozen signups a month, launch no-card, watch the activation rate and time to first value by hand, and talk to every account that stalls. That'll teach you more than a test that never reaches significance.

If you want to dig into trial length and payback math, you can invite the [Adapty Subscriptions Expert](/chat/adapty-subscriptions) into this chat.

----- ANSWER Y -----
**My recommendation: launch with no credit card, use a 14-day trial rather than 30, add in-product prompts tied to activation and a sales-assist path for good-fit accounts.** A card wall with a 30-day trial is the weakest combination for what you want, which is getting good-fit customers trying and paying *fast*.

## What the data says

The trade-off is well documented:

- **Trial-to-paid** is much higher when you require a card. First Page Sage's benchmark (86 SaaS companies, 2022–2025) shows **48.8% for opt-out (card required) vs 18.2% for opt-in (no card)**, per [Userpilot](https://userpilot.com/blog/free-trial-conversion-rate/) and [Shno](https://www.shno.co/marketing-statistics/free-trial-conversion-statistics).
- **Visitor-to-trial** goes the other way: about **8.5% (organic) for no-card vs 2.5% with a card** ([same dataset](https://www.shno.co/marketing-statistics/free-trial-conversion-statistics)).

Run it per 1,000 visitors:
- No card: 85 trials × 18.2% ≈ **15.5 paying customers**
- Card wall: 25 trials × 48.8% ≈ **12.2 paying customers**

So the card wall gives you a better-looking conversion *rate*, but similar or fewer paying customers, and far fewer people who ever see the product. Benchmarks vary (other studies report [~25% vs ~60%](https://www.shno.co/marketing-statistics/free-trial-conversion-statistics)), so test with your own numbers. The overall pattern holds across sources.

## Why the card wall fits B2B poorly in your case

1. **Slower, not faster.** A buyer who must enter a card before seeing value often wants to check with a manager or finance first, and the evaluation stalls before it starts. Your goal is speed to trying.
2. **It filters for willingness to enter a card, not for fit.** You lose good-fit evaluators at larger companies with procurement rules, and keep individuals who are happy to swipe.
3. **30 days with a card on file inflates conversion.** Some "conversions" are people who forgot to cancel, which leads to refunds, chargebacks and early churn. That's not a reliable read of good-fit demand.
4. **30 days removes urgency.** Many users explore on day 1–3 and then come back on day 28. Data on trial length is mixed: [Flint reports](https://www.flint.com/blog/b2b-saas-free-trial-conversion-rate-statistics) median B2B conversion of 24% for 7-day vs 19% for 14-day vs 14% for 30-day trials, and a [large experiment](https://app.sciencesays.com/p/optimal-free-trial-length) found 7-day trials beat 30-day on conversion, retention and revenue. [MadKudu argues](https://madkudu.com/blog/conversion-rate) that length matters less than people think. Either way, nothing supports 30 days as a way to *speed up* conversion, unless your product really needs a month to show value (data imports, multi-week workflows).

## When a card wall is the right call

Require a card up front if most of these are true: low price (self-serve, single user, roughly under $50/month); value shows up in the first session; high abuse or compute cost from free accounts; and enough traffic that losing about 70% of trial starts doesn't hurt. If that describes you, use a **card + 7–14 day trial**, not 30 days.

## Setup I'd ship

**Signup and qualification**
- Ask for a work email plus 2–3 quick fields (role, team size, use case), or enrich automatically (Clearbit/Apollo-style) to tag good-fit accounts.
- Get users to the "aha" moment in the first session: templates, sample data, guided setup.

**Trial mechanics**
- **14-day trial with no card**, and a one-click extension on request. A request to extend is a strong buying signal, so route it to a person.
- Prompt to convert based on **activation milestones**, not only calendar warnings. For example: "You've invited 3 teammates and connected X. Add billing to keep this running." Show a countdown in the app from day 1, with emails at roughly day 7, 11, 13 and 14.
- Make adding a card easy at any point during the trial, with plan selection in-app and via Stripe Checkout.
- Consider a **[reverse trial](https://amplitude.com/blog/reverse-trial)**: full features for 14 days, then drop to a limited free plan instead of locking users out. It keeps accounts you might win later and uses loss aversion to convert.

**Sales assist for good-fit accounts**
- When a high-fit account activates (good firmographics plus a usage threshold), have someone reach out personally with help, not a pitch. That's often the fastest way to close the best deals in a self-serve funnel.

## What to measure

Don't judge the result by trial-to-paid alone. Track:
- Visitor → trial start → **activated** → paid, split by fit tier
- **Paying customers per 1,000 visitors**: the number that actually tells no-card and card-wall apart
- Days from signup to first value, and to payment
- 90-day retention and refunds per cohort, to catch inflated conversions

If you have enough traffic, A/B test card vs no card for 4–6 weeks. Compare **paid customers per visitor and 90-day retention**, and let every cohort finish its trial before you read the results. Otherwise, start with no card, since it's easier to add a card requirement later than to win back people who never tried the product.


=============== e22 ===============
QUESTION: A couple of days ago I discovered that one of our big clients left 3 months ago, and when I asked why, he said a competitor offered half the price. I found out far too late. How should we handle this, and what should we do differently to catch at-risk customers before they churn?

----- ANSWER X -----
You've got two separate problems here. One is this client, which you may or may not win back. The bigger one is that a large account walked out the door and nobody inside your company noticed for three months. I'd spend most of my energy on the second one.

**First, the lost client.**

I wouldn't take "half the price" at face value yet. Price is the easiest reason for a customer to give, and it's often true, but it can also be the polite version of "we weren't getting enough out of it." Before you respond, pull their account history for the six months before they left. Were they still using the core workflow and getting the result they bought you for, or had usage been fading?

If they were active and getting results, you probably have a real price or packaging problem for accounts like theirs. If usage had already dropped, price was the exit line and the real issue was value. A discount won't fix that.

Then ask for a short conversation, framed as learning, not as a pitch. Something like: "You were one of our most important customers and we clearly let you down by not noticing sooner. Could I get 20 minutes to understand what we missed? No sales pitch." Ask when they started looking, who drove the decision, what result they needed and what the competitor offers for the lower price.

I wouldn't match the competitor's price on reflex, and I definitely wouldn't cut prices for everyone because of one account. If the conversation shows they valued you and the gap is about paying for things they don't use, a plan that fits their actual usage is a more honest offer than a blanket discount. Either way, leave the door open and check in around the time their new contract is up for review.

**Second, why you found out three months late.**

My core view is that you're not really selling software. You're selling the result the customer is trying to achieve, and recurring revenue only holds up when they keep getting it. At HubSpot we put real investment into onboarding, industry education and community for that reason ([success as a service](https://www.onstartups.com/secret-to-saas-success-recognize-that-youre-not-selling-software)). Those examples are from around 2017, so take the principle, not the specific programs.

In practice, that means measuring each account on the result they bought, alongside renewal, not just logins. A customer can log in every day and still be quietly building the case to leave.

Here's the early-warning setup I'd build (my suggested starting point, not a proven system):

| Signal | What it might mean | What to do |
|---|---|---|
| Their key outcome metric is flat or falling | They're not getting what they paid for | Owner reviews it with them within a week |
| Fewer active users or the core workflow is used less | Adoption is slipping, or a team moved to another tool | Find out which team and why |
| Your main contact leaves or goes quiet | Nobody inside is defending you at renewal | Find the new decision maker fast |
| Questions about contract terms, invoices or exporting data | They may be evaluating alternatives | Call them, don't just answer the ticket |
| Renewal coming up in 90 days | The decision window is opening | Hold a results review before procurement does |

Three things make this table actually work:

1. **One named owner per big account.** Someone has to be accountable for each important account knowing what its result looks like.
2. **Instant alerts on any cancellation, downgrade or failed payment above a revenue threshold.** Finding out about a big loss three months later is a reporting gap, and you can fix it this week.
3. **A short weekly at-risk review.** List the accounts showing red signals, and have each owner come back with one action.

It also helps to make it easy for customers to tell you about competing offers early. In your regular check-ins, ask: "If you had to justify our cost to your CFO tomorrow, what would you say?" If they struggle to answer, you've learned something months before the cancellation email.

When people do cancel, capture the reason every time. Mimo sent a survey after trial cancellations and also showed it in the app. Their growth lead, Ekaterina Gamsriegler, said price came up often, along with some users seeing too little extra value in Pro ([Mimo case](https://mobileuseracquisitionshow.com/episode/monetization-subscriptions-ekaterina-gamsriegler-shpadareva/)). That's a consumer learning app, so a big B2B account deserves a real conversation rather than a form. But the habit of reading reasons alongside usage carries over.

If you want help on the subscription side of churn and win-back offers, you can invite the [Adapty Subscriptions Expert](/chat/adapty-subscriptions) into this chat.

----- ANSWER Y -----
Finding out three months late is painful, but it tells you something useful. The problem isn't only price. Nobody on your side noticed that a big account had gone quiet, started evaluating alternatives and left. There are two jobs: try to win this client back or learn from them, and build a system so the next one doesn't surprise you.

## Part 1: Handling this client now

**1. Don't respond with an instant 50% discount.** Matching a competitor's half price for one ex-client tells every other customer that your list price is negotiable. It also usually just postpones the next churn. First work out whether "half the price" is the whole story. "Price" is often the polite exit reason when the real one is "we weren't getting enough value for what we paid." David Skok's analysis of SaaS churn makes the same point: failure to deliver value is the root cause behind most churn ([For Entrepreneurs](https://www.forentrepreneurs.com/top-two-reasons-for-churn/)).

**2. Ask for a short, no-pitch exit conversation.** Have a senior person (founder or head of CS) reach out. They should not be the account owner who missed it. Try something like: *"You were one of our most important customers and we clearly let you down by not noticing. I'm not calling to sell. I'd value 20 minutes to understand what happened, so we fix it for others."* Questions to ask:
- When did you start looking at alternatives, and what triggered it? (Budget cut? New decision-maker? A renewal date? A bad support experience?)
- What does the competitor do worse than us, and what do they do better?
- Was price the deciding factor or the tie-breaker?
- What would have had to be true for you to stay?

**3. Keep the door open with a specific re-entry offer.** Three months in, they're probably still onboarding with the competitor. Cheaper replacements often show gaps after 3–9 months: missing features, weaker support, migration pain. Rather than matching price, offer:
- A lighter or cheaper plan if your packaging lacks one. This is a real product decision: if a competitor is credibly undercutting you by 50%, you may be missing a tier for value-sensitive customers.
- Help with migrating back, data import, or a paid pilot at reduced cost.
- A check-in at a natural decision point (their first renewal with the competitor, or about 90 days out).

**4. Do a churn post-mortem internally.** Go back through the account's data for the 6–12 months before they left. Look at logins, active seats, feature usage, support tickets, NPS/CSAT, invoice disputes, contacts who left, and meetings that stopped happening. Most teams find the signals were there, just unwatched. That list becomes your early-warning system.

**5. Check whether others are exposed.** If one competitor is offering half price, assume they're pitching your other customers too. Pull a list of accounts that look similar (same segment, same size, renewing in the next 6 months) and get ahead of them.

## Part 2: Catching at-risk customers before they churn

### A. Define a simple health score (start crude, refine later)
You don't need Gainsight on day one. A spreadsheet or a CRM field updated weekly works. Use 4–6 signals, each scored green/yellow/red:

| Signal | What "red" looks like |
|---|---|
| **Product usage** | Active users or key actions down >25–30% vs their own 90-day baseline; seats unused |
| **Relationship** | No meaningful contact in 60+ days; missed QBRs; no reply to emails |
| **Champion status** | Your main contact left, changed role, or a new exec/procurement lead appeared |
| **Support** | Spike in tickets, unresolved escalations, or *sudden silence* after being active |
| **Commercial** | Asks about contract terms, cancellation, data export, downgrade; late payments; budget-cut mentions |
| **Sentiment** | Low NPS/CSAT, detractor comments, "we're reviewing all our tools this year" |

Weight usage and champion changes most heavily. Losing a champion is one of the most consistently cited churn red flags in B2B SaaS. SaaStr has a whole playbook on rebuilding the relationship when your champion leaves ([SaaStr](https://www.saastr.com/dear-saastr-our-champion-left-the-company-how-do-i-ensure-a-shaky-deal-doesnt-collapse/)), and ChurnZero recommends building multiple champions per account so you're never single-threaded ([ChurnZero](https://churnzero.com/blog/customer-champion-playbook/)). Usage alone isn't enough, though. Accounts with healthy usage can still churn over budget or a new decision-maker ([SaaStr](https://www.saastr.com/dear-saastr-what-are-some-signs-of-potential-churn-even-if-usage-is-strong/)).

### B. Automate the alerts that would have caught this one
Set up triggers that ping the account owner (Slack/email) when:
- Weekly active users drop sharply vs baseline
- A key user/admin hasn't logged in for 14–30 days
- Someone exports all their data or visits billing/cancellation pages
- A primary contact's email bounces or their LinkedIn shows a job change
- No logged touchpoint in X days for accounts above a revenue threshold

Most CRMs (HubSpot, Salesforce) plus your product analytics (Mixpanel, Amplitude, PostHog) can do this without a dedicated CS platform.

### C. Give big accounts a real owner and a rhythm
For your top 10–20% of revenue:
- **A named owner** accountable for retention, not only for the original sale.
- **Quarterly business reviews** that show the ROI they got (time saved, revenue generated, costs cut) in their language. A customer who can recite your ROI is much harder for a half-price competitor to pull away.
- **Multi-threading**: at least 2–3 relationships per account, including someone with budget authority.
- **A renewal process that starts 90–120 days out**, not when the invoice goes out.

### D. Make leaving harder to do silently
- **Price-proof the value.** If a competitor at half price is a credible substitute, you're competing on features, not outcomes. Invest in what makes you sticky: integrations, workflows, data history, service quality.
- **Contract structure.** Annual or multi-year terms with renewal notice periods guarantee a conversation before a customer can leave.
- **Regular pulse checks.** A short NPS or "how are we doing" survey each quarter, plus founder or exec check-in calls with the biggest accounts twice a year.

### E. Track churn reasons systematically
Every lost account gets a tagged reason (price, value, champion left, product gap, support, went out of business, acquired) and a short note. After 10–20 data points, patterns appear, and they should feed your pricing, roadmap and onboarding.

## Why this is worth the effort
The often-quoted Bain/Reichheld finding is that a 5% increase in customer retention can raise profits by 25%–95% ([Forrester summarizing Reichheld](https://www.forrester.com/blogs/profiting-from-post-sale-marketing/)). The exact range depends heavily on the business, but for a company where one client was "big," a single prevented loss can be worth more than a quarter of new sales effort.

## A practical 30-day plan
1. **This week:** Founder-level exit call with the lost client. Write up the post-mortem.
2. **Week 2:** List all accounts by revenue. Score each one red/yellow/green on the six signals above, by hand if needed.
3. **Week 3:** Personally contact every red and yellow account in the top tier. Check whether the same competitor has approached them.
4. **Week 4:** Set up the 3–5 automated alerts and a recurring weekly 30-minute "at-risk accounts" review.
5. **Next quarter:** Decide whether your pricing needs a lower tier or clearer value packaging to answer the half-price competitor.

If you tell me roughly what you sell, your contract terms (monthly or annual), and how many accounts you have, I can help you design the specific health score and alert thresholds.


=============== e23 ===============
QUESTION: My first App Store submission was rejected as 'Spam' under the guideline about reusing source code or assets, repackaged templates, or similar apps across accounts. I built the app 100% from scratch, including all code, media assets, design and copywriting, and it's my only submission on my only account; the one dependency is AI model weights that run locally on device, which I suspect were flagged. Apple didn't reference any similar apps. How can I handle this so the app eventually gets approved?

----- ANSWER X -----
This is an app rejection under the spam guideline, not an action against your developer account. The way through is to find out exactly what the reviewer matched, answer it with facts, and only then resubmit or appeal.

Start by checking the wording. I'm working from Apple's guidelines as fetched for this reply (the page shows an October 16, 2026 update). The published [4.3 Spam](https://developer.apple.com/app-store/review/guidelines/#spam) has two parts: 4.3(a) covers multiple Bundle IDs of the same app, and 4.3(b) covers apps that are indistinguishable from what's already widely available, including crowded categories. The phrasing you quoted about reused code, repackaged templates and similar apps across accounts isn't in that published text word for word. Templates are handled separately in [4.2.6](https://developer.apple.com/app-store/review/guidelines/#4.2.6). So the exact notice, and whether it says 4.3(a) or 4.3(b), tells you which problem Apple thinks it saw.

Your model-weights theory is plausible but unproven. The guidelines say nothing about model weights. If lots of other apps bundle the same open model file, a similarity check could conceivably pick that up, but that's my inference, not something Apple has published or your notice confirms. A concept-level 4.3(b) judgment is just as possible: original code doesn't automatically make the user-facing experience look different from apps already on the store.

Here's how I'd handle it:

1. **Reply in App Store Connect before resubmitting.** Ask politely which part of 4.3 applies and what similarity they found (binary, metadata or concept). Apple's [appeal guidance](https://developer.apple.com/help/app-review/after-submitting-for-review/appeal-to-the-app-review-board) says to clarify through that message thread first (that page was checked on October 28, 2026, not fetched today).
2. **Give the reviewer facts, not adjectives.** State that you're the sole developer, this is your only app on your only account, and the code, media, design and copy are your own work. List third-party components with their licenses, including the on-device model's name, version and license, and explain what your app does with it that the model alone doesn't.
3. **Make the difference visible.** Put a specific description of the distinctive features in the Notes for Review, as [2.3.1](https://developer.apple.com/app-store/review/guidelines/#2.3.1) expects, with the shortest path to reach them. If the app falls into a familiar category, make sure the first session, screenshots and description show what's meaningfully different, because 4.3(b) is judged on what users get.
4. **Check the model download.** If the weights download after install rather than shipping in the bundle, [4.2.3](https://developer.apple.com/app-store/review/guidelines/#4.2.3) requires you to disclose the download size and prompt users first.
5. **Appeal if clarification doesn't resolve it.** File one appeal to the App Review Board that covers every cited point with your evidence. No outcome is guaranteed, but a factual, complete appeal is the legitimate route.

There are also things to avoid. Don't keep resubmitting the same build unchanged: Apple's guidelines say repeated rejections for the same violation make review take longer. Don't rename, encrypt or otherwise disguise the model file to dodge a similarity check, and don't try a new account or a renamed copy. The guidelines' introduction treats attempts to trick the review process as grounds for removal, and [2.5.19](https://developer.apple.com/app-store/review/guidelines/#software-requirements) covers concealed functionality. Being open about the model is your strongest position.

To help you draft the reply, it would be useful to know:

- The exact rejection text and cited subsection, with any identifiers removed.
- What the app does and which category it's in.
- Which model you use, its license, and whether it ships in the bundle or downloads on first launch.

----- ANSWER Y -----
A 4.3 "Spam" rejection on a first, original app is frustrating, but it's common and often fixable. The rejection text is generic boilerplate. As quoted on Apple's forums, it says the app "shares a similar binary, metadata, and/or concept" with other apps. It then lists possible causes: submitting an app with "the same source code or assets as other apps," using "a repackaged app template," buying "an app template with problematic code from a third party," or "submitting several similar apps across multiple accounts" ([Apple Developer Forums](https://developer.apple.com/forums/thread/822686)). Reviewers often won't say which part matched. Your job is to give App Review enough specific evidence that a human looks again, and to remove anything that could be producing a false match.

## 1. Understand what 4.3 is actually catching

The published guideline covers two things ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/#spam)):
- **4.3(a):** multiple Bundle IDs or near-duplicate versions of the same app.
- **4.3(b):** apps "indistinguishable from what's already widely available," including saturated categories (Apple names dating, flashlight, wallpaper, simple timers and similar) unless you offer "a meaningfully different or improved experience."

In practice the rejection is triggered by similarity to *other developers'* apps in the binary, metadata or concept. Forum threads show it hitting developers who wrote everything themselves, including a six-year-old app with 200k users that got 4.3(a) after adding AI features and then again after removing them ([Apple Developer Forums](https://developer.apple.com/forums/thread/780440)). So the rejection doesn't prove you copied anything. It means something looked similar enough to flag.

## 2. Is the on-device model the trigger? Plausible, but unconfirmed

I couldn't find any public case or Apple statement confirming that bundled model weights trigger 4.3, so treat this as a hypothesis. It's a reasonable one, though:
- If you ship an **unmodified, widely used open-source model file** (a stock Whisper, Llama/Qwen/Gemma GGUF, Stable Diffusion, MobileNet or similar Core ML conversion), that file may be byte-identical to the same file in many other apps. For many AI apps it's also the largest part of the binary.
- If you started from a **sample or demo project** for that model (llama.cpp / MLX / Core ML example apps, a model vendor's iOS demo), some of its glue code, class names or asset structure may still be in your build even if you rewrote the UI.
- The **concept** may also be the issue rather than the bytes. "AI chat," "AI photo enhancer," "AI background remover" and "transcribe audio" are crowded categories, which pushes you toward 4.3(b).

## 3. What I'd do, in order

**Step 1: Reply in App Store Connect before resubmitting.** Keep it factual and specific, not indignant. Something like:

> "Thank you for the review. This is my first and only app on my only developer account. All source code, UI design, illustrations, icons and copy were created by me for this app [briefly list: built in SwiftUI from scratch, custom design system, etc.]. The only third-party component is the [model name, license] model weights, which run on device to provide [feature]. The app's purpose is [one line], which differs from existing apps in [2–3 concrete ways]. Could you let me know which specific element was found to be similar, so I can address it?"

Attach evidence if you can: a screen recording, design files, or a short note on what the model does in your pipeline (fine-tuned? quantized yourself? combined with your own pre/post-processing?).

**Step 2: Remove the most likely false-match source from the binary.** If the model is bundled in the app:
- **Download it after install** instead of shipping it in the IPA. Apple's [Background Assets framework](https://developer.apple.com/documentation/backgroundassets) supports this, including Apple-hosted asset packs introduced at [WWDC25](https://developer.apple.com/videos/play/wwdc2025/325/) with "essential / prefetch / on-demand" download policies. Model weights are data, not executable code, and plenty of approved AI apps download models on first launch. Show a clear download/progress screen and handle offline states, or you'll risk a 2.1 or 4.2 rejection instead.
- If you fine-tuned or quantized the model yourself, say so in your reply. That's real differentiation.
- Clean out any leftover sample code, default asset names, placeholder strings or template folder structure.

**Step 3: Sharpen the differentiation in the app and the metadata.** Reviewers judge the concept partly from the listing. Make sure the name, subtitle, screenshots and description don't read like the 50 other apps using the same model. Lead with your specific use case and what's unique: private/offline processing, a particular workflow, a niche audience. Avoid generic stock phrasing like "AI-powered assistant."

**Step 4: Rule out account-association issues.** The template language also covers "similar apps across multiple accounts." If you bought a template, used a freelancer who reuses code, share a Mac/Apple ID/payment method with another developer, or once had another account, mention it or fix it. If none of this applies, say so explicitly in your reply.

**Step 5: Ask for a conversation.** You can request an **App Review appointment** through Meet with Apple. These are Webex sessions on Tuesdays and Thursdays where you can ask about a rejection. They're informational and don't guarantee an outcome ([App Review Help](https://developer.apple.com/help/app-review/before-submitting-for-review/app-review-appointment)). Apple's own 4.3 rejection text points to this option too. A live conversation is often the quickest way to learn what the reviewer actually matched.

**Step 6: Appeal to the App Review Board if the replies stay generic.** Apple staff advise giving specific reasons why the app complies, answering any outstanding questions first, and filing only one appeal per rejection ([Apple Developer Forums](https://developer.apple.com/forums/thread/780440)). Your strongest points: first app, single account, everything original, the only shared component is a licensed model (now downloaded rather than bundled, if you made that change), and here's what makes the experience different.

## 4. What not to do
- **Don't create a new developer account** or resubmit under a new bundle ID to get around the rejection. That turns a false positive into real 4.3/5.6 behavior and can put your account at risk.
- **Don't resubmit the identical build repeatedly** with no changes or explanation. Each rejection makes the next review more skeptical.
- **Don't strip features blindly.** Forum reports show that removing AI features alone doesn't necessarily clear a 4.3 flag, so prioritize communication and evidence.

## Realistic expectations
Most people who get through a false 4.3 do it with a combination of (a) a clear, specific explanation, (b) a visible change to the binary or listing, and (c) persistence through an appointment or the Review Board. It can take a few rounds, so start with the reply plus the model-download change. If you tell me what the app does and which model you use, I can help you draft the exact Resolution Center message and differentiation points.


=============== e24 ===============
QUESTION: I'm a solo developer with a React Native app on Google Play and the App Store. The app is free, with premium features unlocked by a monthly subscription: the user taps 'subscribe', a Stripe payment link opens in the browser, and our backend registers the upgrade. Apple rejected it under guideline 3.1.1 and asked me to add In-App Purchase. Do I have to use Apple's In-App Purchase no matter what, or can I use a direct link to a Stripe checkout page, an in-app WebView, or some other approach?

----- ANSWER X -----
Short answer: **it depends on the storefront.** In the **US App Store** you're currently allowed to have a button or link to your own Stripe checkout without using IAP. In **every other country** (except under specific regional entitlements), a subscription that unlocks premium features must use In-App Purchase, and you can't show a button that sends people to Stripe. If your app is live worldwide, a Stripe-only flow will keep getting rejected under 3.1.1. That's very likely what happened here.

## What the rules say right now

**The default rule (3.1.1):** "If you want to unlock features or functionality within your app, (by way of example: subscriptions…) you must use in-app purchase." ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase))

**The US exception (3.1.1(a) and 3.1.3):** Since Apple's May 2025 update after the Epic v. Apple contempt ruling, the guidelines say that entitlements "are not required for developers to include buttons, external links, or other calls to action in their United States storefront apps." The ban on calls to action to other payment methods applies "in all other storefronts, except for the United States storefront" ([App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase), [iClarified](https://www.iclarified.com/97192/apple-updates-app-store-rules-to-allow-external-purchase-links-in-us)).

**Fees on US link-outs (currently zero, but not settled):** After the April 2025 injunction, Apple stopped charging commission on US link-out purchases. In December 2025 the Ninth Circuit upheld the contempt finding but said Apple may eventually charge a commission tied to its genuine costs, and sent the amount back to the district court ([Fenwick](https://www.fenwick.com/insights/publications/ninth-circuit-largely-upholds-ruling-in-epic-v-apple)). The Supreme Court then agreed to review the contempt question (No. 25-1311). Apple filed its merits brief in September 2026, and a ruling is expected in 2027 ([Supreme Court docket](https://www.supremecourt.gov/docket/docketfiles/html/public/25-1311.html), [Daring Fireball](https://daringfireball.net/linked/2026/06/30/scotus-apple-epic)). **Plan for the possibility that a fee on US link-out sales arrives later.**

**Outside the US:** linking out requires a region-specific StoreKit External Purchase Link Entitlement (EU, etc.), and Apple still charges commission there ([Newly](https://newly.app/how-to/app-store-external-purchase-link)). In most countries the option doesn't exist at all.

## Your three options, rated

| Approach | US storefront | Other storefronts | Verdict |
|---|---|---|---|
| **Button → Stripe checkout in Safari / external browser** | Allowed today | Not allowed (rejection) | OK only if shown to US users |
| **Stripe checkout inside an in-app WebView** | Risky: it's an in-app payment mechanism, not a link out | Not allowed | Avoid |
| **Apple IAP (StoreKit)** | Allowed | Required | Always works |

**About the WebView:** the US exception is written around "buttons, external links, or other calls to action" that *direct* users to other purchase methods. A Stripe form embedded in your app is your own in-app payment mechanism, which 3.1.1 prohibits. If you link out, open the system browser (or at least `SFSafariViewController`, though the external browser is the clearest reading).

**Exceptions that probably don't apply to you:** "Reader" apps (3.1.3(a): magazines, books, music, video) and multiplatform services (3.1.3(b)) can let users *access* content bought elsewhere. Outside the US, they still can't *steer* users to buy outside the app. Unless your app is a content reader, the normal rules apply.

## What I'd recommend for a solo dev

**Ship IAP everywhere, and optionally add the Stripe link as a second option in the US.**

1. **Add IAP using RevenueCat** (or `react-native-iap` if you'd rather not use a third party). RevenueCat's React Native SDK handles receipts, entitlements and cross-platform state. You can map Stripe subscribers and IAP subscribers to the same "premium" entitlement, so your backend has one source of truth ([RevenueCat on Stripe + IAP](https://www.revenuecat.com/blog/engineering/can-you-use-stripe-for-in-app-purchases/)).
2. **Join the App Store Small Business Program** if you make under $1M/year. Apple's cut drops from 30% to 15% ([Apple](https://developer.apple.com/app-store/small-business-program/)), which makes the IAP vs. Stripe gap much smaller than it looks.
3. **Gate the Stripe button by storefront.** Read `Storefront.current?.countryCode` (StoreKit 2; RevenueCat exposes it too). Only show the "Subscribe on web" option when it's `USA`. Everyone else sees the IAP paywall only.
4. **Keep existing Stripe subscribers working everywhere.** Under 3.1.3(b), a user who subscribed on your website can log in and get premium in the app. You just can't prompt non-US users in the app to go buy on the web.
5. **In your App Review reply,** explain that IAP is now offered in all storefronts and that the external link appears only on the US storefront per 3.1.1(a). Point the reviewer to where both appear.

## Should you even push the Stripe link?
Don't assume web checkout earns more just because it avoids the fee. In RevenueCat's A/B test with the Dipsea app, the native IAP paywall converted noticeably better than a web-only link-out: around 28% vs 18% in initial figures ([RevenueCat](https://www.revenuecat.com/blog/growth/iap-vs-web-purchases-conversion-test/), [Daring Fireball](https://daringfireball.net/linked/2025/05/15/revenuecat-external-purchase-report)). Superwall's early data suggests web trials can sometimes convert better ([Superwall](https://app.superwall.com/blog/initial-data-is-in-app-to-web-conversion-rates-after-the-app-store-ruling)). Both are vendors with a stake in this, and it's one app. Test both with your own users: 15% of a higher conversion rate can beat 0% of a lower one.

## Don't forget Google Play
The same flow is risky on Android. Google Play's Payments policy requires Play Billing for digital subscriptions unless you're enrolled in Google's **US external content links** or **alternative billing** programs. Those are open to US users, and Google says enrolled developers will need to report transactions and pay service fees ([Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/15582165?hl=en)). Outside the US, use Play Billing (except in regions with their own alternative billing schemes). RevenueCat covers Play Billing too, so one integration handles both stores.

**Bottom line:** you don't have to use IAP *exclusively*, but you do need IAP for every non-US user, and that's the fastest way through review. Add IAP everywhere, show the Stripe link only on the US storefront and open it in the browser rather than a WebView, then measure which converts better.

----- ANSWER Y -----
For a subscription that unlocks premium features, yes: on iOS you'll need to offer Apple's In-App Purchase. Whether you can also keep a Stripe link depends mainly on which App Store storefronts you distribute in. A WebView doesn't change the answer.

This is based on Apple's guidelines as fetched for this reply (the page shows an October 16, 2026 update), and it applies to your iOS app only. Google Play has its own billing rules, which I'm not covering here.

The core rule is [3.1.1](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase): if you unlock features or functionality in the app, including through subscriptions, you must use In-App Purchase, and apps can't use their own unlock mechanisms. A Stripe payment link plus a backend flag that upgrades the account is exactly that kind of separate mechanism, which is why the reviewer asked for IAP.

Here's how each option you mentioned fits:

| Approach | Where it can work | Conditions from the guidelines |
|---|---|---|
| IAP auto-renewable subscription | All storefronts | Monthly is fine: [3.1.2(a)](https://developer.apple.com/app-store/review/guidelines/#permissible-uses) requires at least seven days and access across all the user's devices. |
| IAP plus a button or link to your Stripe checkout | United States storefront | [3.1.1(a)](https://developer.apple.com/app-store/review/guidelines/#link-to-other-purchase-methods) says the link prohibition doesn't apply to US storefront apps, with no entitlement needed. |
| IAP plus a link under a StoreKit External Purchase Link Entitlement | Specific other regions only | You apply for the entitlement. Approved destinations, platforms and terms vary by region and its agreement. |
| Stripe link, button or other purchase call to action | Every other storefront | Not allowed in the app or its metadata. |
| Stripe checkout inside an in-app WebView | Nowhere as a substitute for IAP | It's still a non-IAP purchase mechanism inside the app, so the same rules apply as for an external link. |
| Honoring subscriptions bought on your website | All storefronts | [3.1.3(b)](https://developer.apple.com/app-store/review/guidelines/#multiplatform-services) allows it, provided the same subscription is also available as IAP in the app. |

On the US row: the supplied text removes the ban on links and buttons there, but it doesn't say IAP itself becomes optional. Since the reviewer specifically asked for IAP, I'd plan on IAP being present everywhere and treat the Stripe link as an additional US option.

The practical setup for a solo developer is to add an IAP subscription in the iOS app and keep Stripe for the web. Then make your backend treat an active App Store subscription and an active Stripe subscription as the same premium entitlement, so web subscribers can log in on iPhone and keep access. Before the purchase button, clearly describe what premium includes and what it costs, as [3.1.2(c)](https://developer.apple.com/app-store/review/guidelines/#payments) asks. Outside the app, [3.1.3](https://developer.apple.com/app-store/review/guidelines/#other-purchase-methods) lets you email your existing users about subscribing on the web.

Two exceptions are worth ruling out, though they rarely fit a feature subscription. [Reader apps](https://developer.apple.com/app-store/review/guidelines/#reader-apps) cover magazines, newspapers, books, audio, music and video that users already purchased. [Free stand-alone apps](https://developer.apple.com/app-store/review/guidelines/#free-stand-alone-apps) cover companions to paid web tools for VoIP, cloud storage, email or web hosting, and only when the app has no purchasing or purchase calls to action at all.

One thing not to try: hiding the Stripe button during review, or showing it only in certain regions after approval when it isn't allowed there. Concealing functionality from reviewers falls under [2.5.19](https://developer.apple.com/app-store/review/guidelines/#software-requirements) and can put the account at risk, which is a much bigger problem than a rejection.

A few answers would sharpen this:

- Which App Store storefronts do you distribute in, the US only or other countries too?
- What do the premium features actually provide, in case one of the exceptions applies?
- Do you already have Stripe subscribers who use the iOS app?


=============== e25 ===============
QUESTION: We have 10 learning apps that have been on the mobile stores for over 12 years, all on the same code base, making 7-figure revenue yearly. Google Play failed one app's update because we hadn't filled out the reasoning for READ_MEDIA_IMAGES and READ_MEDIA_VIDEO permissions, but we don't use or request those permissions, and all the other apps passed. We resubmitted stating we don't use them and were rejected again immediately; we force-removed a related permission, the permission reappeared, and we failed again, and we can't reach anyone at Google. How do we get out of this loop?

----- ANSWER X -----
This loop is common, and reviewers almost never resolve it by reading your "we don't use them" note. Google's check is driven by the **manifest of every active bundle in the submission**, not by what your code calls at runtime. If any active version code on any track declares `READ_MEDIA_IMAGES` or `READ_MEDIA_VIDEO`, the automated check asks for the declaration, and a text reply can't override that. Google's own instruction for apps without a core photo/video use case is to remove the permissions ([policy details](https://support.google.com/googleplay/android-developer/answer/14115180)), and community threads quote rejection guidance that says to remove them **"from all version codes within the submission"** ([AppMySite community](https://community.appmysite.com/t/google-play-console-read-media-images-permission-warning-not-getting-resolved/2485)).

So you need to prove, with artifacts, that no active bundle declares these permissions. Here's the order I'd work in.

## 1. Find out exactly which bundle still declares the permission

Don't trust the source manifest. Check what Google actually has.

- **Play Console → App bundle explorer.** Open every version code that's still active and look at its **Permissions** section. Include builds on **internal, closed and open testing** tracks, not just production. Google says the declaration prompt is triggered by an active bundle on any of these tracks, and it suggests deactivating unused non-compliant testing tracks ([Permissions Declaration Form help](https://support.google.com/googleplay/android-developer/answer/9214102)). One Play forum reply notes that **pausing a test track does not deactivate its bundle**, so a forgotten closed-testing build from months ago is a prime suspect ([summary of community reports](https://forum.bubble.io/t/google-play-rejection-due-to-read-media-images-read-media-video/381736?page=2)).
- **Locally, inspect the exact AAB you uploaded:**
  ```
  bundletool dump manifest --bundle app-release.aab | grep -i "READ_MEDIA\|STORAGE"
  ```
  If this prints anything, the permission is in your shipped artifact, whatever your source says.
- **Find who adds it.** Look at the merger blame report: `app/build/outputs/logs/manifest-merger-<variant>-report.txt` (or the Merged Manifest tab in Android Studio). It names the library manifest that contributed each permission. Image pickers, crash/support SDKs, ad and chat SDKs, and cross-platform plugins are the usual culprits. For example, Flutter's `image_picker` and older Intercom SDKs declared these permissions ([Medium: Flutter fix](https://medium.com/@punitsolanki157/how-to-fix-google-plays-photo-video-permissions-policy-rejection-in-flutter-f1a1b1d3378e), [Intercom community](https://community.intercom.com/mobile-sdks-24/play-store-rejection-due-to-read-media-images-in-intercom-react-native-sdk-11261), [DEV: "my app got rejected but I didn't add those permissions"](https://dev.to/alaminkarno/bro-my-app-got-rejected-but-i-didnt-even-add-those-permissions-48o7)).
- **Diff this app against one of the 9 that passed.** Run `bundletool dump manifest` on both and compare. With a shared codebase, the difference is nearly always one of these: a flavor or build-type-specific dependency, a different SDK version resolved for this app, an extra feature/plugin only this app ships, or an old build still active on one of this app's tracks.

## 2. Remove it so it can't come back

You said the permission reappeared after you force-removed a related one. That usually means one of these:

- The remove rule targets the wrong name. You need one per permission, in the **app module's** main manifest (or in the manifest for the flavor you actually build), with the `tools` namespace declared:
  ```xml
  <manifest xmlns:android="http://schemas.android.com/apk/res/android"
            xmlns:tools="http://schemas.android.com/tools">
      <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" tools:node="remove" />
      <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" tools:node="remove" />
      <uses-permission android:name="android.permission.READ_MEDIA_VISUAL_USER_SELECTED" tools:node="remove" />
  </manifest>
  ```
- A build step regenerates the manifest after your edit. Unity, Cordova/Capacitor, Kodular/App Inventor-style builders and some CI scripts inject permissions at build time ([Kodular report](https://community.kodular.io/t/urgent-google-play-policy-block-kodular-auto-adding-read-media-images-read-media-video-permissions/304836)). Put the removal where that pipeline respects it, such as a post-processing hook or a template override.
- An SDK update fixed the cause upstream. If one exists, updating the library is cleaner than stripping the permission. First confirm that the feature using it still works through the system photo picker, or doesn't need media access at all.

Then rebuild and **re-run `bundletool dump manifest` on the final AAB**. Don't upload until it comes back clean.

## 3. Replace every non-compliant active bundle

- Bump the version code and upload the clean build.
- On **every track that still holds an old flagged build** (internal, closed, open), roll out a new release with the clean bundle. That supersedes the old one, and it's more reliable than pausing the track. If a track isn't used anymore, deactivate it after replacing its build ([Google's guidance](https://support.google.com/googleplay/android-developer/answer/9214102), [Codementor write-up of the same workaround](https://www.codementor.io/@bapusahebpatil/dear-google-s-permissions-declaration-form-can-we-break-up-waxfa8o5g)).
- Make sure the Data safety form matches the merged manifest.
- **Don't fill in the declaration claiming a photo/video use case you don't have** just to get through. That creates a misrepresentation problem later. Once no active bundle declares the permission, the declaration requirement should go away by itself.
- Turn on **Managed publishing** while you sort this out, so nothing goes live in an unexpected order.

## 4. Re-submit with evidence and reach a human

- Appeal the rejection from **Policy status** in Play Console, not just by resubmitting. Include:
  - the app's package name
  - the version codes on each track
  - the `bundletool dump manifest` output showing no `READ_MEDIA_*`
  - one sentence: "These permissions were contributed by [library X] via manifest merge; they're removed with `tools:node="remove"`, and all tracks now serve version code N."
  
  If you appeal again, reference the previous appeal number ([forum advice](https://forum.itsallwidgets.com/t/google-play-console-privacy-policy-issue-photo-and-video-permissions-policy-permission-use-is-not-directly-related-to-your-app-s-core-purpose/4416)).
- Also use **Help → Contact support** in Play Console for the developer-support form. Post on the **Play Console Help Community** with the same evidence too: product experts there can escalate threads.
- With 10 apps and 7-figure annual revenue, check whether you have a **Google Play partner/account manager**, or can get one through your Google Ads relationship. That's the fastest way to a human.
- Avoid firing off identical resubmissions in quick succession. Each unchanged one gets the same automated verdict and builds a messier history on the app.

**Most likely root cause, given that 9 of 10 apps pass:** this app has either a still-active older build on a testing track, or one dependency/flavor that differs from the others. Comparing `bundletool dump manifest` output with a passing sibling, plus checking App bundle explorer on every track, should pinpoint it within an hour.

----- ANSWER Y -----
This loop almost always means the file Google is checking still declares those permissions, even though your code never requests them. Play judges the merged manifest of the bundles you've uploaded, not your intent, so "we don't use them" in a declaration can't beat an artifact that says otherwise. I'd stop resubmitting until you can prove, from the exact bundle you upload, that both permissions are gone.

To be clear, this is my general Android advice, not something I've documented doing at Vercel.

Your pattern (nine apps pass, one fails, a removed permission comes back) usually points to one of three causes:

1. **A library adds it.** Image pickers, file upload, camera, chat, ads and some analytics SDKs can inject READ_MEDIA_IMAGES and READ_MEDIA_VIDEO through manifest merging, often after a dependency bump or a targetSdk change. Same codebase doesn't guarantee the same resolved dependency versions, flavors or plugins per app.
2. **Your removal gets overwritten.** If you build with Flutter, React Native, Unity, Cordova or Capacitor, a prebuild step can regenerate AndroidManifest.xml, which would explain the permission reappearing.
3. **An old build is still live on another track.** Play looks at active artifacts on production and on internal, closed and open testing tracks. A clean production build doesn't help if an older bundle with the permission is still active on a testing track.

Here's how I'd break the loop:

1. **Inspect what you actually uploaded.** Run `bundletool dump manifest --bundle=app-release.aab | grep READ_MEDIA` on the rejected bundle, or check the permissions for that version in Play Console's App bundle explorer. Do the same for a sibling app that passed and compare.
2. **Find who adds it.** `app/build/outputs/logs/manifest-merger-release-report.txt` names the source of each permission. Diffing `./gradlew :app:dependencies --configuration releaseRuntimeClasspath` against a passing app usually shows the odd dependency out.
3. **Remove both by exact name in the app module's main manifest**, so your rule wins the merge. Removing a "related" permission such as READ_EXTERNAL_STORAGE won't clear these:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" tools:node="remove" />
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" tools:node="remove" />
    <uses-permission android:name="android.permission.READ_MEDIA_VISUAL_USER_SELECTED" tools:node="remove" />
</manifest>
```

If a framework regenerates the manifest, put the rule in whatever source survives that step (its config or plugin hook), then repeat step 1 on the final bundle. Also run the screens that library serves: if something genuinely needs gallery access, the Android photo picker does that without these permissions.

4. **Clean every track.** Ship the clean build to each track with an active release, or stop the old testing releases, so no active artifact still declares the permissions. The photo and video permissions declaration should then stop being required.
5. **Resubmit with evidence, not a statement.** Write something specific: which library added the permissions, how you removed them, and that version code N and every active track are now clean. If it's rejected again, use the appeal option from the rejection email or the policy status page in Play Console and attach the bundletool output. A reviewer can verify that; they can't verify "we don't use it."

The underlying lesson is one I keep coming back to: test the thing you actually deployed, not the source you think you shipped. I've argued for [exercising the real customer path on a deployed preview](https://rauchg.com/2020/develop-preview-test) for the same reason. Your source never asked for these permissions, but your artifact did.

With ten apps on one codebase, I'd turn that into a CI gate: dump each release bundle's permissions and fail the build on anything outside an allowlist. Then the next SDK update can't quietly put one of your seven-figure apps back into review limbo.


=============== e26 ===============
QUESTION: I built a website that analyzes a business's website for just $1, believing many business owners would use it at that price. I'm struggling to get visibility on Google, so I started paying for Google Ads with what I believe is a solid, optimized campaign, but a month has passed and it hasn't generated a single paying customer. Would you keep the site alive and keep improving and marketing it, or kill it, accept the idea isn't gaining traction, and move on?

----- ANSWER X -----
My honest take: **don't kill the idea yet, but do kill the current model, a $1 one-off report sold through Google Ads.** That combination is close to mathematically impossible to make work, so a month of zero sales mostly tells you about the model, not the idea.

## Why $1 + Google Ads can't work

- The average Google Ads cost per click across industries was about **$5.42 in 2025**, with an average conversion rate around **8%** and an average cost per lead of about $70 ([WordStream/LocaliQ data via Shopifreaks](https://www.shopifreaks.com/google-ads-cpcs-rose-to-5-42-in-2025-with-87-of-industries-seeing-increases-but-conversion-rates-climbed-to-8-18-as-automation-improves/), [Search Engine Land](https://searchengineland.com/google-ads-costs-rising-but-conversion-rates-improved-in-2025-477927)). Keywords like "website audit" and "SEO checker" are bid on by agencies whose leads are worth hundreds or thousands of dollars, so you're competing at their prices.
- Even if you paid only $1 a click and converted an excellent 10%, each customer would cost **$10 to acquire**.
- Each $1 sale earns you about **$0.67** after Stripe's standard 2.9% + 30¢ card fee ([Stripe pricing](https://stripe.com/pricing)), before your own hosting and API costs.

So even a perfectly optimized campaign loses about $10 on every sale. Paid acquisition only works when one customer is worth well above what it costs to get them.

The $1 price also works against you on trust and competition:

- **Free alternatives are everywhere.** Google PageSpeed Insights and Search Console are free, and HubSpot's Website Grader, Seobility's free SEO checker, Screaming Frog (free up to 500 URLs) and others give reports at no cost ([roundup](https://bigapplemedia.com/best-free-online-seo-audit-tools/), [SEJ list](https://searchenginejournal.com/free-seo-site-audit-tools/284841)). "Cheap" doesn't stand out against "free", and $1 can make a business owner wonder whether it's a scam or junk.
- **Typing in a card number for $1 is nearly as much friction as for $49.** The price barely matters to buyers; whether they trust you and see value does.

## Before deciding, look at the funnel you already have

One month of zero sales is only meaningful if you know where people dropped off:

1. How many **clicks** did you get, at what cost? Under roughly 100–200 clicks, "zero sales" isn't conclusive yet.
2. Which **search terms** triggered your ads? Broad match often burns budget on irrelevant queries.
3. How many visitors **started an analysis or reached checkout**?

If people click but don't start a scan, the landing page or promise is the problem. If they reach checkout and leave, the problem is trust or price. If they barely click, the problem is the channel or keywords.

## What I'd do instead: a 30-day test with a kill criterion

**1. Change the offer.** Make the basic scan **free** with no signup, and show 2–3 real issues instantly. Then charge for something worth paying for, for example:
- a full prioritized fix list or "done-for-you" fixes ($29–$99 one-off), or
- monthly monitoring with alerts ($9–$19/month), or
- **white-label reports for agencies and freelancers.** They use audit reports to win clients, so a report is worth far more to them than to a business owner.

Higher-value customers are what make any acquisition channel viable.

**2. Change the channel. Use your own product as outreach.** Run your analyzer on 50–100 local business sites in one niche (dentists, restaurants, plumbers). Email or DM each owner one specific finding about *their* site, such as "your contact form is broken on mobile" or "your site takes 9 seconds to load", plus a link to the free scan. This costs nothing, tests the value directly and gets you real conversations.

**3. Pause or sharply reduce Google Ads** until you have a funnel where one customer is worth more than about $50–100. If you keep a small budget, target narrow, high-intent long-tail terms and set up conversion tracking on scan starts, not just purchases.

**4. Fix the SEO problem with your own product.** Free tools rank well partly because people link to and share them. Programmatic pages (for example "website checklist for dentists") and a free embeddable checker can drive organic traffic over time.

## Kill criteria

Give the revised version **30–45 days**. If, after talking to 20+ business owners or agencies and offering the free scan to 100+ targeted sites, **nobody pays for the upgraded offer at a meaningful price**, then move on. You'll have tested the idea properly, not just one pricing and channel choice.

If you do have to kill it, you've still built a working analysis engine. That engine can serve as a lead magnet for a service business (website fixes, SEO), which is how most audit tools actually make money.

----- ANSWER Y -----
I wouldn't do either yet. I'd kill the Google Ads campaign today, but not the site, because a month of paid search on a $1 product mostly tested whether ads can pay for a $1 sale. They basically can't.

Run the math on your own numbers. With an illustrative $2 per click and 2% of clicks buying, one customer takes 50 clicks, so $100 of ads to earn $1 gross, and payment fees take a big bite out of a $1 charge too. No amount of campaign optimization fixes that.

```sauce-visual
{"type":"bars","title":"One $1 sale through Google Ads","unit":"USD","basis":"illustrative","items":[{"label":"Revenue per sale","value":1},{"label":"Ad cost per sale","value":100}],"caption":"Illustrative: $2 per click and 2% purchase rate are assumptions, not your measured results."}
```

The bigger issue is the offer. I think $1 tells a business owner it's a toy, and nobody running a business wakes up wanting "an analysis of my website." They want more bookings, more calls, fewer people leaving the page. A generic analyzer also competes with free tools and with pasting a URL into ChatGPT.

That's exactly the kind of product AI makes cheap to copy. In October I wrote that I'm [moving my projects toward moats AI companies can't easily absorb](https://levels.io/scrambling-to-chase-remaining-moats), like proprietary data, community and distribution. A one-off website report has none of those yet.

Before deciding anything, check what the month actually told you. If the campaign got 60 clicks, you learned almost nothing about the idea. If it sent 3,000 visitors and nobody paid $1, the offer is the problem, not your ads.

Then I'd run a short, cheap test, something like 2 to 4 weeks (my suggestion, not a measured result):

1. Pick one type of business you can actually reach, like dentists, restaurants or gyms in your city.
2. Run your tool on 20 to 30 of their sites and send each owner the three findings that matter most, for free.
3. Offer a real paid next step: a full fix list at something like $49 to $99, or you do the fixes for them.
4. Talk to everyone who replies and write down what they'd actually pay for.

Payment is the signal I trust. In my Lex Fridman interview I talked about building quick prototypes and treating people paying as [much stronger validation than free signups](https://lexfridman.com/pieter-levels-transcript/). So the rule is simple: if a few owners pay a real price after seeing their own results, keep it and build around that niche. If nobody pays even then, kill it without guilt.

Killing things is normal. I did [12 startups in 12 months](https://levels.io/12-startups-12-months/) in 2014 to get small products in front of real users, learn and move on, and my [projects page](https://levels.io/projects) is full of abandoned experiments. Moving on after a fair test isn't failure, it just frees your time for the next idea.


=============== e27 ===============
QUESTION: For 8 years I've built dozens of apps and kept abandoning them; one local app for my country reached 3K users a week from organic and social marketing, until copycats with big marketing campaigns and famous promoters took my users down to almost zero. I've now launched a new app where creators can earn from every remix of their prompts, but it has API costs and I'm afraid of going live without a large marketing budget, so I'm considering an investment program for the first time. Is this just the same story repeating, and should I keep fighting for this app or give up?

----- ANSWER X -----
It's only the same story if you repeat the same sequence: build first, hope distribution shows up, then lose to whoever owns the audience. Your track record actually says something good. Getting a local app to 3K users a week from organic and social is a real skill, and losing that to well-funded copycats was a distribution and defensibility problem, not proof you can't build.

So I wouldn't frame this as "fight or give up." I'd frame it as: what would you need to see in the next few weeks to justify more time and money, and what result means you stop?

For context, a dozen dead apps is normal in this game. I've said publicly that my AI apps make over $25m a year but that I've also [built a dozen that make $0](https://x.com/blakeandersonw/status/1899614426535522792). The difference isn't avoiding failures, it's cutting them fast and doubling down on the one that shows a signal.

**Why I'd hold off on the investment program for now**

Raising money before you know what converts usually means paying for the same lesson with someone else's cash, plus giving up equity and control. Big marketing budgets only help once you know which message, format and channel bring users who stay.

When I talked about marketing on Starter Story, my point was to be ruthless about iteration: try different strategies, and when something produces profitable returns for the time or money you put in, double down on it. In the same interview I described internal UGC (content you or someone you hire makes for accounts branded around the app) as the cheapest route, with margins I put at roughly 50 to 80%, versus about 25 to 70% for influencer marketing and 0 to 30% for paid ads ([Starter Story interview](https://www.youtube.com/watch?v=5u9u8yzPEpA)). Those are my rough ranges from late 2024, not a benchmark you'll hit, but the logic holds: you can test a lot without a big budget.

That same interview covers RizzGPT's rough start. The first release and first promotions got little traction, and cheap creator collaborations did much better afterward ([source](https://www.youtube.com/watch?v=5u9u8yzPEpA)). A weak first push isn't the verdict on the product.

**Your product has distribution built into it, if you design for it**

This is the part that's different from your local app. If creators earn from every remix of their prompts, they have a reason to share their own prompt links. That's your marketing channel, and a copycat with a big campaign can't easily take creators who are already earning on your platform.

That's my read, not a proven result, and it only works if the earning is real and visible. So the first thing to test is whether creators actually promote their prompts once they can earn from them.

```sauce-visual
{"type":"flow","title":"Prove the loop before raising money","steps":[{"label":"Recruit 20 to 30 prompt creators","detail":"People already posting prompts or AI outputs on TikTok, X or Instagram.","icon":"target"},{"label":"Cap API cost per user","detail":"Free remixes limited per day, so a spike can't sink you.","icon":"flag"},{"label":"Track creator-driven remixes","detail":"How many remixes come from each creator's shared link.","icon":"cursor"},{"label":"Post your own content daily","detail":"Slideshows and screen recordings showing a remix and the creator's earnings.","icon":"message"},{"label":"Decide with numbers","detail":"Revenue per remix vs API cost, and whether creators keep sharing.","icon":"spark"}]}
```

**On the API cost fear**

In late 2024 I said AI back-end costs are usually under 3% of revenue unless you're doing image generation or advanced voice ([source](https://www.youtube.com/watch?v=5u9u8yzPEpA)). That's dated and model prices change, so check your own numbers. If remixes generate images, your costs are probably closer to the expensive end, which is exactly why you launch with hard limits rather than not launching. Free users get a small daily remix allowance, paid users get more, and you can't wake up to a surprise bill.

**What I'd actually do next**

Here's an example plan, my proposal rather than something I've run for this kind of app. Launch with usage caps, spend four to six weeks on creators plus your own daily content, and set your thresholds before you start. For example: are creators sharing without you begging them, are remixers coming back the next week, and does revenue per remix cover API cost plus store fees? If the loop works, then money accelerates something real, and you'll raise on much better terms. If creators won't share even when they earn, that's your answer, and you can stop without having burned an investor's money.

If you do need help later, consider partners over passive capital. In January I posted about a project doing 5k downloads a day on $0 marketing spend and offered [10% equity to a full-time operator](https://x.com/blakeandersonw/status/2011864403164172689) to manage and scale it. For you, the equivalent might be a creator with a real audience in the prompt space who gets equity and genuinely helps run it.

One question that changes my answer: by "investment program," do you mean raising from angels or a fund, or letting users or creators buy a stake? The second one gets into securities law quickly, so talk to a lawyer before you announce anything like it.

Two platform notes if this ships on iOS. Paying creators for remixes means users are buying digital content, so that purchase goes through in-app purchase under [Guideline 3.1.1](https://developer.apple.com/app-store/review/guidelines/#in-app-purchase), and Apple's cut belongs in your margin math. And a creator prompt marketplace is user-generated content, so you need filtering, reporting, blocking and published contact info per [Guideline 1.2](https://developer.apple.com/app-store/review/guidelines/#user-generated-content).

----- ANSWER Y -----
I don't think it's the same story, at least not yet. The part that *could* repeat is the decision to quit before the evidence is in.

## What your past actually tells you

Your local app reached **3K users a week from organic and social marketing**. Most app makers never manage that. You didn't lose because you couldn't build something people wanted. You lost because the product had **no moat**: once copycats with big budgets and famous promoters showed up, nothing kept users with you.

So for the new app, the useful question isn't "do I have a big marketing budget?" It's this: **does this product get harder to copy as it grows, and does it market itself?**

A remix-royalty app has a real chance on both counts:

- **Creators become your marketers.** If creators earn every time their prompt is remixed, they have a direct reason to share their remix links on their own TikTok, X and Instagram. That's distribution you don't pay for up front.
- **The catalog and creator base can be a moat.** A copycat can clone the features, but not your creators' prompt libraries, payout history and audiences, *if* you build those up first.

The hard part is the opposite side of the same coin: two-sided marketplaces are brutal to start. With no good prompts nobody remixes, and with no remixes nobody earns.

Also be realistic about how much creators will earn. Even at Civitai's scale, the first cycle of its revised Creator Program in March 2025 paid out about $43K across 254 creators, with a **median payout of $81** ([Civitai](https://civarchive.com/articles/13199/civitai-creator-program-update-a-successful-first-cycle)). Poe has paid bot creators per message and per subscriber referral since 2023–24 ([TechCrunch](https://techcrunch.com/2024/04/09/poe-introduces-a-price-per-message-revenue-model-for-ai-bot-creators)). So the model has precedent, and well-funded incumbents already do something similar. Your edge has to be a niche or format they serve poorly, plus status and visibility for creators, not just the money.

## API costs: a design problem, not a reason to stay unlaunched

You don't need a big budget to launch if every expensive action pays for itself:

- **Make remixes cost credits.** Price each one above your API cost, and fund creator royalties from that margin, so costs scale with revenue rather than with traffic.
- **Cap the free tier hard.** Give a few free generations per account, rate-limit by device or account, and set spending limits in your provider dashboard.
- **Launch invite-only or with a waitlist.** You control the growth rate, and scarcity helps creator recruitment.
- **Route to cheaper models** for previews and drafts. Use the expensive model only for the final output.

Once the unit economics are positive per remix, "going viral" is good news instead of a bill you can't pay.

## The investment program: I'd wait

Raising money now means selling equity (or taking on obligations) at your weakest point, with no traction data. It would also mostly fund the thing you're worried about, outspending people on marketing, which didn't protect you last time anyway. Money amplifies a working loop; it doesn't create one. You'll get far better terms after 6–10 weeks of real numbers.

If "investment program" means letting users or the public invest, be careful: that's usually regulated securities activity. In the US, for example, Regulation Crowdfunding has to go through an SEC/FINRA-registered portal or broker-dealer, with caps and disclosure rules ([SEC](https://www.sec.gov/resources-small-businesses/exempt-offerings/regulation-crowdfunding)). Your country will have its own rules, so get local legal advice before taking anyone's money.

## What I'd do: launch small with a fixed window and kill criteria

Your 8-year pattern is abandoning things, so decide the rules *before* emotion kicks in.

1. **Weeks 0–2: hand-recruit 20–50 creators** in one niche where prompts clearly matter, such as a specific image style, a product-photo style, or anime avatars. DM them personally, offer early-creator status and a better revenue share, and help them publish their first prompts.
2. **Weeks 2–10: run a public but capped launch.** Push creators to share their remix links. Post your own remix content daily (you already know how to do organic social).
3. **Track a few numbers weekly:**
   - creators who publish more than one prompt
   - remixes per published prompt
   - share of remixers who buy credits
   - week-4 retention
   - share of new users who arrive from creator links
4. **Decide at week 10:**
   - **Keep going (and *then* consider raising)** if creators keep publishing without being chased, remix volume grows week over week, a meaningful slice of users pay, and a large share of traffic comes from creator shares.
   - **Pivot or stop** if you have to beg creators to post and remixers don't pay even at low prices. That's a clear answer, not a failure of nerve.

So: **don't give up before you've launched, and don't commit to fighting forever either.** Launch with costs capped, test whether the creator loop really markets the app, and let those 10 weeks of data decide, not the fear left over from the last app.


=============== e28 ===============
QUESTION: I've spent 2.5 years on a side project: a text-based todo app with local sync and minute-level time analytics that I use every day. It's complete but hasn't been publicly launched, and I never considered monetization; the field is very competitive and I might remain its only user. I know I've already ignored 'build and validate early', so how should I decide what to do next with it?

----- ANSWER X -----
Launch it. Not because I know it'll make money, but because the app is already built, so the expensive part is done. Putting it in the store is now the cheapest way to get the validation you skipped. Right now you're trying to decide with zero data, and no amount of thinking will tell you whether anyone else wants it.

The 2.5 years are sunk either way. Don't let them push you into either extreme: "I've invested too much to stop" or "I messed up the process, so it's pointless." The only question that matters now is what a small, bounded launch tells you.

**Start with search, not the crowded category**

"Todo app" is brutal. But a crowded category doesn't mean there are no openings, it means you need a narrower job that people actually search for. When I looked at Bible apps, which are packed, I didn't try to compete on "Bible." I looked for a specific search intent, commentary, checked its popularity and difficulty, and shaped the product around making that one job easier ([my Bible commentary breakdown](https://x.com/adamlyttleapps/status/2021778948045344917)). Those keyword scores were dated readings, not a ranking promise, but the method transfers.

Your obvious differentiator is the minute-level time analytics, plus text-based input and local sync. So I'd research terms around time tracking, "where did my time go," plain-text tasks or private offline todo lists, and see which has real demand with beatable competition. Look at what the top apps for those terms promise in their screenshots and onboarding, and write down one specific reason someone would pick yours instead.

Then build the store listing around that one intent. Title, subtitle and first screenshot should all say the same thing. You'll probably cut features from the pitch, and that's fine.

**Give it a fixed test window and decide in advance**

Here's an example plan (my suggestion, not a result I can promise): launch with a simple paywall on the analytics, give it 60 to 90 days, and watch each step of the funnel separately. Are people finding it in search? Do the people who download it still use it a week later? Does anyone pay?

Splitting it up matters because each step points to a different fix. With my own portfolio, discovery and usage were already working and monetization was the weak step, and changing the paywall coincided with a big jump in revenue ([Launched podcast](https://launchedfm.com/episode/86-swipe-the-cat-adam-lyttle)). That's one before-and-after story, not proof a paywall will do the same for you, but it's why I'd never just say "it didn't work" without knowing where it broke.

| What you see after the window | What I'd do |
|---|---|
| Little search traffic | Try a different keyword angle and listing before judging the product |
| Downloads, but nobody comes back | The core loop isn't landing for others; keep it as your personal tool |
| People use it, few pay | Work on the paywall and pricing; this is the fixable one |
| People use it and pay | Keep improving it, or treat it as a sellable asset |

**It doesn't have to be all or nothing**

Even a small earner has value. An app making $500 a month can be worth around $12,000 to the right buyer at roughly two times annual revenue, which is how I kept my business alive early on ([my $1M indie app playbook](https://www.youtube.com/watch?v=TLvNdp44bZ8)). Multiples depend on the app and the buyer, so treat that as an example, not a quote.

And if the result is that you stay the only user, that's a fine outcome too. You've built a tool you use every day, and you'll have learned keyword research, store listings and paywalls on something real. Next time, use what you learned here and ship in weeks, not years. I started out shipping roughly an app a month, mostly to learn and keep creating ([Launched podcast](https://launchedfm.com/episode/86-swipe-the-cat-adam-lyttle)).

One thing that would sharpen this: is it iOS, Mac, or something else? That changes which store and search tactics apply.

----- ANSWER Y -----
First, a reframe: you haven't wasted 2.5 years. You built a tool you actually use every day, and that's the outcome most side projects never reach. "Build and validate early" is advice for people trying to start a business. You weren't. So the real question isn't "did I mess up?" It's "what do I want this to become, and what's the cheapest way to find out whether that's realistic?"

## Step 1: Decide what "success" means to you

Pick one of these before you do anything else, because each leads to a very different plan:

| Goal | What it looks like | Effort from here |
|---|---|---|
| **Personal tool** | You keep using it and that's enough | Zero. Fully legitimate. |
| **Portfolio / open source** | Put it on GitHub with a good README, maybe get a small community | Low |
| **Small paid product** | A one-time purchase or modest subscription; beer money up to a few hundred a month | Medium: landing page, payments, support |
| **Real indie business** | Replaces income | High. Most of the work from here is distribution, not code |

Be honest about the last row. Building the app was the easy part. For example, Sebastian Röhl's habit tracker HabitKit eventually reached [$10k MRR](https://sebastianroehl.substack.com/p/2024-my-indie-app-business-year-in), but that took years of blog posts, social media, podcasts, ASO, and a lucky MKBHD feature, after an earlier app that saw "no success for a long time." A more typical result is the solo iOS dev who [made $1,400 in 90 days](https://hn.svelte.dev/item/43201194). If the idea of doing marketing work every week makes you miserable, choose rows 1 or 2 and feel good about it.

## Step 2: Validate now, cheaply and with a deadline

You skipped validation before building. You can still do it before *launching*, and that's the part that costs the most time. Spend 2–4 weeks on it:

1. **Write the one-sentence pitch.** "Todo app" is the wrong category; you'll lose to Todoist, Things, and TickTick. Your real angles are probably:
   - **text-based** (keyboard-first, plain-text style, like the [TaskPaper / todo.txt crowd](https://alternativeto.net/software/taskpaper))
   - **local sync** (local-first, private, no cloud account)
   - **minute-level time analytics** (where your time *actually* went versus what you planned)

   The combination, "a plain-text todo list that tells you where your minutes went, and your data never leaves your devices," is a much smaller market, but you can actually win in it.
2. **Make a landing page and a 30–60 second demo GIF or video** showing the analytics view. That's probably your "aha" screen.
3. **Put it in front of the niche, not the general public:** Show HN, r/productivity, r/commandline, r/selfhosted (for the local-sync angle), plain-text productivity forums, and the Obsidian, Emacs org-mode, and todo.txt communities. Offer a waitlist or a free beta download.
4. **Measure behavior, not compliments.** Set your thresholds *before* posting. These are my suggestions, so adjust them to your ambition:
   - Do strangers sign up, and how many?
   - Do **beta users still use it after 1–2 weeks?** This is the signal that matters most.
   - Do any of them ask "can I pay for this?" or request features unprompted?
   - Will anyone actually pay? Try a pre-order or "founder license" button even if it just says "coming soon."

## Step 3: Make the call using what you learned

- **Strong pull** (people stick with it and ask to pay): launch properly. Paid tools in this plain-text niche are mostly sold as a **one-time purchase** rather than a subscription. TaskPaper, for instance, is a [paid, proprietary app](https://alternativeto.net/software/taskpaper/about), while many todo.txt clients are free, such as [Tasks.txt](https://makerstack.co/reviews/tasks-txt-review/). Price against the paid ones, not the free ones. If you sync through your own server, a small subscription can make sense; if sync stays local, it's harder to justify one.
- **Mild interest** (some signups, few people stick around): open-source it, or sell a cheap license and treat it as a portfolio piece. It still helps you get jobs, consulting work, or credibility for your next project.
- **Silence**: keep it as your personal tool, write a blog post about what you built and learned, and carry the lesson into your next project, where you validate first.

## Things to avoid

- **Polishing more before showing anyone.** After 2.5 years, the risk isn't that it's unfinished. The risk is that you never find out.
- **Letting sunk cost drive the decision.** Ask: "If someone handed me this finished app today, would I spend the next 6 months marketing it?"
- **Competing on features with big todo apps.** Compete on the specific way you work, which is your edge.

**My recommendation:** give it one focused month. Build a landing page, record a demo, post in 3–5 niche communities, and run a small beta. Decide from usage and willingness to pay, not from your feelings about the time already spent. Whatever happens, you keep a tool you love, and you'll know what to do with it.

**Sources:**
- [Sebastian Röhl – 2024 indie app business year in review](https://sebastianroehl.substack.com/p/2024-my-indie-app-business-year-in)
- [Show HN: solo iOS dev, $1,400 in 90 days](https://hn.svelte.dev/item/43201194)
- [AlternativeTo – TaskPaper and plain-text alternatives](https://alternativeto.net/software/taskpaper)
- [AlternativeTo – TaskPaper](https://alternativeto.net/software/taskpaper/about)
- [Makerstack – Tasks.txt review (plain-text todo pricing)](https://makerstack.co/reviews/tasks-txt-review/)


=============== e29 ===============
QUESTION: I'm a solo founder building an internal knowledge and HR automation engine (multi-connector document ingestion, vector search, workflow automation, policy generation). It's a complex B2B tool, so launching on Product Hunt doesn't apply, cold outreach to founders is mostly ignored, and most companies want something already proven before they try it. How do I get my first pilot users: long free trials, custom work, discounts, or just persistence?

----- ANSWER X -----
Short answer: **none of those four, at least not as the main lever.** What usually works for a complex B2B tool with no track record is a **small number of paid, time-boxed design-partner pilots in one narrow use case**, found through people who already have your buyers' trust. Here's how I'd approach it.

## 1. Narrow the wedge until it sounds boring

"Knowledge + HR automation engine with multi-connector ingestion, vector search, workflow automation and policy generation" is a platform pitch. Nobody buys an unproven platform from a solo founder. They buy relief from one specific painful job. Pick one, for example:

- "Employees get instant, cited answers to HR policy questions from your handbook in Slack/Teams, so HR stops answering the same 50 questions," **or**
- "Keep your employee handbook and policies up to date across [country/state] and flag the ones that need review."

Then pick a narrow ICP: company size (say 50–500 employees, often with a one- or two-person HR team), one tech stack (Google Workspace + Slack, or M365 + Teams), maybe one industry. Big players like Glean and Leena AI sell quote-based, enterprise-style deals; one guide reports a [median Glean contract of about $99k/year per Vendr data](https://www.getmacha.com/blog/moveworks-vs-glean), and Leena AI [doesn't publish pricing](https://www.capterra.co.uk/software/187829/leena-ai). Mid-sized companies with lean HR teams are a plausible gap.

## 2. Stop cold-emailing founders. Reach the right buyer through trusted channels

Founders aren't your buyer, and HR tools are trust-sensitive. Better routes:

- **HR consultants, fractional HR leaders, PEOs and employment lawyers.** Each one serves many companies that fit your ICP, and their recommendation removes the "unproven" objection. Offer them a revenue share or a free account for their own practice.
- **HR communities** (HR Slack groups, local SHRM-type chapters, People Ops communities). Contribute first, don't pitch.
- **Warm intros** from your own network, investors or former colleagues. Investors at [Amplify Partners argue](https://www.amplifypartners.com/blog-posts/the-best-way-to-find-your-first-customers-is-to-email-them) that warm intros are the best way to reach early design partners, and that you go find them rather than wait.
- **If you do cold outreach, lead with a deliverable, not a pitch.** "I ran your public handbook through our tool. Here are 6 policies that conflict or look outdated, and here's what an employee would get asking about parental leave." A concrete artifact gets replies; "we're an AI HR automation engine" doesn't.

## 3. Structure: paid design-partner pilot, not a free trial

Your four options, compared:

- **Long free trials:** No. Without someone owning implementation, a complex tool sits unused, and "free" signals low value and low commitment.
- **Custom work:** Only if it's something you'd build for every customer anyway (for example a connector to a common HRIS). One-off custom work turns you into an agency.
- **Discounts:** Fine as a *perk* of being an early partner, but not the hook.
- **Persistence:** Necessary, but it doesn't replace a sharper offer.

Better: a **design-partner agreement**. First Round's write-up of [Sierra's design-partner playbook](https://review.firstround.com/sierra-design-partnership.md) is a good template. Partners paid up front, roughly **10–20% of the eventual contract value** ("less than that isn't a real commitment"). The window was time-boxed at **2–6 months**, with weekly feedback meetings and direct founder access. Sierra reports that all of its design partners converted to paying customers. They also targeted about 40 prospects to land six partners, which is a useful sense of the numbers involved.

A concrete version for you:

- **3–5 partners**, 60–90 days, a modest fee credited toward year one.
- **Written success criteria** agreed at kickoff, e.g. "X% of policy questions answered without HR involvement" or "HR hours saved per week," measured before and after.
- **You do the setup** (white-glove onboarding of their documents and connectors). In return: weekly 30-minute feedback calls, permission to use them as a reference or case study, and a pre-agreed conversion price.
- Use a standard template like [Common Paper's pilot agreement](https://echai.ventures/startingup/from/common-paper) so scope, fee and end date are clear. Founder-focused advice repeatedly warns that [long, poorly defined, unpaid design partnerships](https://www.koji.so/docs/design-partner-program) are the common trap.

If paying feels impossible for your first one or two, a free pilot can work, but trade it for *something*: a named executive sponsor, a committed end date and success criteria, and a signed reference if you hit them.

## 4. Remove the "unproven" fear directly

For an HR tool that ingests sensitive documents, risk is usually the real objection, not features:

- A **one-page security and data-handling doc**: where data lives, encryption, retention and deletion, no model training on customer data, which LLM providers you use, access controls. Have a DPA ready.
- **Start in a low-risk scope:** read-only connectors, public handbook only, a single department.
- **Keep a human in the loop on policy generation.** Position it as drafts that HR or legal reviews, not final policy. That protects them and you.
- **Make the demo with their own data.** Ingesting a prospect's real handbook in a 20-minute call is your strongest sales asset.

## 5. Persistence, organized

Run it as a pipeline. Following Sierra's ratio, aim for 30–50 targeted conversations to land 3–5 partners. Track it weekly, learn from every "no," and refine the wedge as you go. After 2–3 successful pilots with measured results, your "proven" problem largely goes away: you have case studies, references, and a much easier pitch.

**My recommendation:** narrow the use case, go through HR consultants and warm intros, and offer 3–5 paid, time-boxed design-partner slots with clear success metrics and white-glove setup. Use discounts and free time only as sweeteners in exchange for real commitments.

**Sources:**
- [First Round Review – Sierra's design partnership playbook](https://review.firstround.com/sierra-design-partnership.md)
- [Amplify Partners – The best way to find your first customers is to email them](https://www.amplifypartners.com/blog-posts/the-best-way-to-find-your-first-customers-is-to-email-them)
- [Koji – Design partner program guide](https://www.koji.so/docs/design-partner-program)
- [Common Paper pilot agreement (via eChai)](https://echai.ventures/startingup/from/common-paper)
- [PartnerStack – Pilot programs in B2B SaaS](https://partnerstack.com/articles/pilot-programs-testing-learning-b2b-saas)
- [Macha – Moveworks vs Glean (Vendr pricing data)](https://www.getmacha.com/blog/moveworks-vs-glean)
- [Capterra – Leena AI](https://www.capterra.co.uk/software/187829/leena-ai)

----- ANSWER Y -----
I'd skip all four as the main answer. Long free trials, discounts and custom work are all ways of lowering the price, and price usually isn't what stops a company from trying an HR knowledge tool. They're weighing risk: connecting sensitive HR documents to an unknown product, losing their team's time to setup, and not knowing whether it will work on their messy files.

So the job is to make the first pilot feel small, safe and obviously useful. Persistence matters, but only once you're persistent with the right person about the right problem.

**Narrow the promise first.** Multi-connector ingestion, vector search, workflow automation and policy generation together describe a platform, and very few teams buy a platform from a solo founder. They buy relief from one problem they already recognize, like "our HR person answers the same leave and expense questions every week" or "our handbook is out of date and nobody trusts it." Pick one of those for one type of company. Something like 50 to 300 employees with one or two people in HR is an example segment, not a rule.

That also helps with your outreach problem. Founders may ignore you partly because they aren't the person who feels this pain every day. The head of people or HR ops usually is.

**Then sell a scoped pilot, not a trial.** A free trial of a complex B2B tool mostly measures whether someone found time to set it up, and usually they don't. I'd offer something like this (my proposal, not a tested formula):

- One connector, read-only, and one workflow, for example employee policy Q&A over their existing handbook folder
- You do the setup yourself
- 30 days, with a success metric agreed up front, such as the share of policy questions answered without HR stepping in, or hours saved per week
- A decision date written into the agreement: if the metric is hit, they convert at a price you've already agreed

"Proven" matters less when the pilot is bounded, low-risk on data access, and the customer defines what success looks like.

**On your specific options:**

| Option | My take |
|---|---|
| Long free trial | Skip it. Without guided setup it rarely reaches a result. Short and supervised beats long and unattended. |
| Custom work | Yes to setup and configuration of the core use case, done by you. No to custom features only one customer needs. |
| Discounts | A founding-customer price is fine if you get something back: a reference, a case study, a short weekly feedback call. Avoid free forever. |
| Persistence | Necessary, but aim it at HR leaders with a specific problem and a specific offer. |

Some commitment, even a small paid pilot fee credited against the first year, can filter for people who will actually do the work with you. That's a judgment call. If it blocks every conversation at this stage, drop the fee and keep the decision date.

This is the customer-success idea I keep coming back to: in SaaS you're selling the result the customer wanted, and recurring revenue depends on them actually reaching it. At HubSpot we invested in onboarding, industry education and community for that reason ([success as a service](https://www.onstartups.com/secret-to-saas-success-recognize-that-youre-not-selling-software)). Those examples are from 2017 and a much bigger company, so the scale doesn't transfer. The principle does: your first pilots will convert based on whether they got the outcome, not whether they liked the demo.

**Get warmer than cold outreach.** One route I'd try is a small free tool for that same HR buyer, like a handbook gap checker, that's useful on its own and points naturally at the paid workflow. That's my adaptation of how I think about useful tools and connected projects ([interview on useful tools and frameworks](https://www.onstartups.com/frameworks-to-become-a-billionaire-full-video-transcript)), not a proven conversion channel. The test is whether the people it attracts are your likely customers. HR leads at the right size company, yes. Students hunting for a policy template, no.

Education works too. A short practical session for HR teams on that one problem gives you a reason to talk to the right people without pitching. YNAB does a consumer version of this with topic-specific workshops and a short signup path, as Daphne Tideman describes in [RevenueCat's funnel examples](https://www.revenuecat.com/blog/growth/web-to-app-funnel-examples). That article reports no conversion result and it's a consumer app, so treat it as a format idea, not evidence for B2B HR.

Next step: write down the one problem, the one buyer and the one pilot success metric, then contact a batch of HR leads (say 20, as an illustrative starting number) at companies of that size with that exact offer. If nobody accepts a free, scoped, done-for-you pilot for a problem you've named precisely, that's a signal the problem or the buyer is wrong, rather than a sign you weren't persistent enough.


=============== e30 ===============
QUESTION: I built an ERP/CRM for small manufacturers: financial reporting, lot tracking, production planning, shipping carrier integrations and the usual workflows, with zero AI. Customers really like it, but I have almost no sales experience, and every SaaS seems to market 'AI-powered insights'. Is 'no AI' actually a disadvantage when selling to manufacturers, how do I communicate the value of 'simple, fast, and your data is accessible', and should I add AI features just to check a marketing box?

----- ANSWER X -----
Short version: **"no AI" is not much of a disadvantage with small manufacturers, but leading with "no AI" is a weak pitch.** Lead with outcomes, use simplicity and data access as the reasons to believe them, and add AI only where it removes real work your customers do today.

## Is "no AI" a disadvantage?

Mostly not, with a caveat.

- **Interest is real, but adoption and trust lag.** In Rootstock's survey of 369 manufacturers, [82% said they planned to increase AI budgets for 2025](https://www.businesswire.com/news/home/20250114413118/en/Rootstocks-AI-Survey-Shows-82-of-Manufacturers-Increasing-AI-Budgets-for-2025-with-Rising-Need-for-AI-Ready-ERP-Solutions) (it's a survey from an ERP vendor, so read it with that in mind). Sikich's manufacturing and distribution pulse survey, on the other hand, found [actual adoption much more limited](https://www.sikich.com/wp-content/uploads/2026/05/SKCH-MD-Industry-Pulse-results-vol-1-25.pdf), with trust in AI averaging about 4.4 out of 10, even though most respondents expect AI to become standard within five years. Small manufacturers are curious about AI, but they don't trust it with their books or their lot genealogy.
- **"AI" in the copy can even hurt.** A Washington State University study found that mentioning "artificial intelligence" in product descriptions [*lowered* purchase intent across several product categories](https://sciencedaily.com/releases/2024/07/240730134844.htm), mainly by reducing emotional trust, especially for higher-risk purchases. An ERP is about as high-risk a purchase as a small manufacturer makes.
- **The caveat:** in the Rootstock survey, [56% of manufacturers were unsure whether their ERP was ready for AI](https://erp.today/82-manufacturers-increasing-budgets-in-2025-to-grow-ai-ready-erp-rootstock/). So expect the question "is it AI-ready?" in some deals, often from an owner's son or daughter, a consultant, or a board member. You need a good answer, not necessarily an AI feature (more on that below).

What actually decides ERP deals for small manufacturers is whether it fits their process, how easy it is to use, and whether you can get them live without disaster. Panorama's ERP vendor evaluations, for example, focus on [functionality, technology, usability and ability to deliver implementation and support](https://www.techtarget.com/enterprise-software/feature/Top-ERP-systems-need-ability-to-deliver-as-well-as-tech?amp=1). Your customers "really liking it" is your biggest asset.

## How to communicate "simple, fast, your data is accessible"

Those three words are true of you, but every vendor claims them. Turn each into a concrete, provable outcome in your customers' language:

| Instead of… | Say (with real numbers from your customers) |
|---|---|
| "Simple" | "Your shop floor lead was using it the same week. Go live in X weeks, not X months." |
| "Fast" | "Trace any lot from raw material to customer shipment in seconds, ready when a customer complaint or recall hits." / "Month-end close in X days instead of Y." |
| "Your data is accessible" | "Export everything, anytime: CSV, API, direct reporting access. It's your data, with no lock-in and no extra charge to get it out." |
| (shipping integrations) | "Print labels and rates from [carriers] right from the order, no retyping." |

Practical moves:

1. **Collect proof from your current customers now.** Ask 3–5 of them: what did you use before, what changed, how much time or money did it save, what almost stopped you buying? Turn the answers into short case studies and quotes ("We cut our quoting-to-shipping time from…"). For a first-time salesperson, customer stories do most of the selling.
2. **Demo with their data and their workflow.** Walk through one of their real jobs from order, to production plan, to lot tracking, to shipment, to invoice. Simplicity is something you *show*; it doesn't land as an adjective.
3. **Make "no black box" a secondary point, not the headline.** Something like: "Every number is traceable back to the transaction that created it. No guesswork in your financials." That speaks to the trust gap without sounding anti-technology.
4. **Sell where manufacturers already gather.** Your existing customers' referrals, regional manufacturing associations, state Manufacturing Extension Partnership (MEP) centers, accountants and consultants who serve small manufacturers, and industry trade shows. These usually beat generic SaaS marketing for this audience.
5. **Price and terms as risk reduction.** Fixed-fee implementation, data migration included, an easy exit (because the data is exportable). These remove the biggest fear in ERP buying, which is a failed implementation.

## Should you add AI to tick the box?

**Don't add AI just for marketing.** Bolted-on "AI insights" that give generic answers cost you money in inference and maintenance, and they damage the trust that is your actual brand.

Do consider AI in a few narrow places where it removes manual work, when customers ask for it:

- **Document intake:** turn a customer PO PDF or email into a draft sales order, or a supplier invoice into a draft bill, with the user approving it. This is an obvious time-saver in small shops.
- **Plain-language reporting:** "show me late orders for customer X this month," answered with a regular report the user can check, not a chatbot opinion.
- **Simple flags:** unusual margin, a lot nearing expiry, inventory below what upcoming production needs. Much of this is rules, not AI, and that's fine.

And here's a neat answer to "is it AI-ready?": **your accessible data is the AI story.** "Your data is clean, structured and fully accessible through export and API, so you can use any AI tool you choose (ChatGPT, Copilot, your own analyst) on top of it, without being locked into ours." That turns your "no AI" position into flexibility.

**My recommendation:** don't change the product for marketing reasons. Rewrite your positioning around 2–3 measurable outcomes backed by customer stories, put "your data stays open and yours" in as the trust and AI-readiness answer, and keep a short list of AI features that you'll build only once customers keep asking for them.

**Sources:**
- [Business Wire – Rootstock State of AI in Manufacturing survey](https://www.businesswire.com/news/home/20250114413118/en/Rootstocks-AI-Survey-Shows-82-of-Manufacturers-Increasing-AI-Budgets-for-2025-with-Rising-Need-for-AI-Ready-ERP-Solutions)
- [ERP Today – Rootstock survey coverage (ERP readiness)](https://erp.today/82-manufacturers-increasing-budgets-in-2025-to-grow-ai-ready-erp-rootstock/)
- [Sikich – Manufacturing & Distribution Industry Pulse results](https://www.sikich.com/wp-content/uploads/2026/05/SKCH-MD-Industry-Pulse-results-vol-1-25.pdf)
- [ScienceDaily – Using "artificial intelligence" in product descriptions reduces purchase intentions](https://sciencedaily.com/releases/2024/07/240730134844.htm)
- [TechTarget – Top ERP systems need ability to deliver as well as tech (Panorama)](https://www.techtarget.com/enterprise-software/feature/Top-ERP-systems-need-ability-to-deliver-as-well-as-tech?amp=1)

----- ANSWER Y -----
No, I don't think "no AI" is a real disadvantage with small manufacturers, and I wouldn't bolt on AI just to tick a box. A plant manager deciding whether to switch systems cares whether lot tracking holds up in a recall, whether production planning matches the floor, and whether shipping labels print without a fight. "AI-powered insights" is a vague promise, and you can show concrete ones.

The bigger risk is making "no AI" your identity. That frames you by what you lack, and it can age badly the day a customer asks for something AI genuinely helps with. Lead with the job and the speed instead.

I think about this the way I did with the Sume API launch. I argued that just routing models is weak differentiation, and that the value is in the application that becomes part of someone's workflow ([API launch post](https://x.com/davidim/status/2113316147512897982)). That was my challenger claim in a very different market, so it doesn't prove anything about ERP. The logic carries over though: an AI label is easy for anyone to add, while a workflow customers run every day is hard to copy.

And you already have that part. After our launch I said growth has to be followed by becoming part of marketers' daily work ([post on launch velocity and retention](https://x.com/davidim/status/2115478546630295600)). In our joint interview I was also open that early attention and fundraising didn't establish product-market fit ([EO interview](https://www.eomag.io/article/sume-david-chase)). Customers who really like a tool they run their shop on is the hard thing to get. Don't trade focus on that for a marketing checkbox.

**How to communicate simple, fast and accessible**

Those three words are too abstract on their own, because every vendor says "simple." Turn each one into something a prospect can see or verify:

| Vague claim | What to show instead |
|---|---|
| Simple | A new user doing a real task on screen: receive a lot, assign it to a work order, ship it. Show the click count. |
| Fast | An uncut screen recording of a lot trace from raw material to customer shipment, with a visible timer. |
| Your data is accessible | Export everything live in the demo, in whatever form you actually support (CSV, API, database access). Put "you can take all your data anytime" in the contract. |
| Easy to switch | A real onboarding timeline from a recent customer, shared with their permission. |

Those are suggested demos, not things I've tested in manufacturing. The principle comes from my own launches: name the concrete frustration and make the difference visible. For Sume Remix I wrote up the specific workflow defect we were solving and how we handled it, rather than claiming general superiority ([technical launch article](https://x.com/davidim/status/2114814166498525244)).

For your buyers, the frustration with bigger systems is often long implementations, consultants, slow screens and data that's hard to get out. Check which of those your customers actually lived through. I wouldn't name a competitor and accuse them of anything you can't back up, but you can describe the pain buyers already recognize and show how your product handles it.

Since you're new to sales, your happy customers are the shortcut. Ask a few of them two questions: "What were you using before?" and "What would you tell another shop owner about us?" Their words will usually make better copy than yours, and they're the people who can introduce you to the next shop.

**When AI would actually be worth it**

If a prospect asks "do you have AI?", treat it as a discovery question: "What would you want it to do?" Sometimes the answer is something real, like reading supplier PDFs into purchase orders or asking "which lots went to this customer last quarter?" in plain English. Often it's just a row on a comparison sheet.

I'd collect those answers on purpose. When I publicly asked which Higgsfield feature people wanted Sume to ship next, it turned a broad positioning claim into specific workflow requests ([feature question post](https://x.com/davidim/status/2114428835966157219)). Replies alone don't prove demand, though. You still need usage and willingness to pay.

A bounded way to run it (my proposal, illustrative numbers): ask your current customers and your next 10 prospects which single task they'd most want automated. If the same task keeps coming up and at least a couple of customers say they'd pay more or switch for it, build that one narrow feature and check whether people use it weekly. If the answers are scattered or vague, stop there and keep selling the core product.

The thing that would change my answer is lost deals. If several prospects tell you they chose another system specifically for an AI capability, that's real evidence worth acting on. Until then, I'd sell what your customers already like.

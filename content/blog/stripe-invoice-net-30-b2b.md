---
title: "A B2B customer wants to pay your SaaS by invoice. How do you set it up in Stripe?"
summary: "Switch that customer’s subscription to send an invoice with a payment window, and decide what access they keep after the due date. In a hypothetical month of three invoiced customers, $3,600 of $9,600 is still outstanding on day 30."
date: '2026-11-24'
audience: SaaS makers
topic: Invoice billing
section: subscriptions
guideNote: "Use this when a company customer can’t pay by card. Set the invoice payment window, reminders and access rule in Stripe, and plan for cash that arrives weeks later than a card payment."
imageAlt: "Three invoiced customers: $6,000 paid on day 28, $2,400 on day 41 and $1,200 on day 55, leaving $3,600 unpaid on the 30-day due date."
imageCaption: "A hypothetical month of net-30 invoices. The revenue is booked; the cash comes later."
related: [saas-failed-payment-after-last-retry, annual-discount-cash-versus-contribution]
mentors: [dharmesh-shah]
cta: Set up invoice billing for your first company customer
prompt: "A company customer wants to pay my SaaS by invoice instead of card. I’ll add the plan price and interval, the payment terms they asked for, when access should start, and what I want to happen if they pay late. Help me configure the Stripe subscription, reminders and access rule, and plan my cash."
---

Bill them with an invoice they pay manually, give them a payment window such as 30 days, and decide in advance what happens to their access if they pay late. Stripe supports this per subscription: with the **send_invoice** collection method, it creates an invoice each billing period and waits for the customer to pay it, instead of charging a saved card. [Stripe’s collection methods](https://docs.stripe.com/billing/collection-method)

## What changes from card billing

With automatic charging, Stripe charges the saved card for each invoice and retries if it fails. With `send_invoice`:

- The customer gets an invoice with a due date you set, and can pay it on Stripe’s hosted invoice page.
- You can configure up to three reminder emails around the due date.
- If the invoice is still unpaid **by its due date**, the subscription becomes `past_due`. If you extend the deadline and they still don’t pay, your subscription settings decide whether it becomes `unpaid` or `canceled`.
- Manual methods such as wire transfers suit larger companies that need their own approval and reconciliation process.

Put the customer’s company name, billing address and any purchase order number on the invoice from the start. Many finance teams won’t pay an invoice without them.

## Plan for the cash arriving later

Suppose a hypothetical SaaS invoices three company customers on the same day, net 30:

| Customer | Annual invoice | Paid on day |
| --- | ---: | ---: |
| A | $6,000 | 28 |
| B | $2,400 | 41 |
| C | $1,200 | 55 |
| **Total** | **$9,600** | |

On day 30, $6,000 has arrived and **$3,600** is still outstanding: B is 11 days late, C 25. A card customer on the same plan would have paid on day 0. If your costs come first, such as onboarding, AI usage or seats you pay for, invoice billing means funding them for a month or two. [Compare cash timing with contribution](/blog/annual-discount-cash-versus-contribution) before you agree to long payment terms on a discounted annual plan.

## Decide the access rule in writing

Give access as soon as the invoice is sent; that’s what the customer is paying for. After the due date, choose a short grace period, for example 14 days, and say it in your terms. Then restrict access at `past_due` plus the grace period, or at `unpaid`. The statuses are the same ones that govern failed card payments, so [use the same access rules you set for those](/blog/saas-failed-payment-after-last-retry), adjusted for the longer payment window.

Before agreeing to the terms, ask who approves the invoice on their side and how long that usually takes. Customer B’s 11 days late is often just an approval queue.

Bring the customer’s requested terms and your costs to [Dharmesh Shah’s AI mentor to set the terms and access rule](/chat/dharmesh-shah). Use amounts and dates, not company names.

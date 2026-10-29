# Sponsorship discovery — launch state

The public advertiser page is `/advertise`, linked from the homepage navigation,
footer and the chat sidebar. The in-chat house card also opens it in a new tab so
the active chat and any temporary media remain available.

The founding offer is US$399/month. Requests open an email draft to the owner's
explicitly chosen public contact, `daveatt.attias@gmail.com`. No form submission,
lead database, background email send or audience analytics is implied.

## Current payment boundary

Stripe is still test-only. The public page accepts enquiries and accurately says
paid placements are not live. It does not expose sandbox checkout as a real
subscription, promise inventory, reserve dates, or activate ads after payment.
Creative, relevance and the start date must be agreed before billing.

Owner-only test links for checking the existing payment flow:

- Checkout: https://buy.stripe.com/test_eVq8wO6UugfberM9CU0x200
- Portal: https://billing.stripe.com/p/login/test_eVq8wO6UugfberM9CU0x200

The next launch phase requires approved campaign records, live Stripe setup, a
live payment link and verified payment/subscription events tied to campaign
status. Confirmation pages are not proof of payment. Do not enable automatic
paid placements from a client callback or an unverified success URL.

## House placement frequency

`ChatSponsorPlacement` is UI separate from saved messages and AI requests. It
never changes a prompt or sends chat data to an advertiser. Only new completed
rounds observed since the component mounted count. Existing saved history is a
baseline. All replies to one user question must complete; three mentors count
as one round. Errors, stopped replies, empty replies and streaming rounds don't
qualify.

- First invitation after six new completed rounds, counted across chats.
- Later placements require at least ten more rounds and twenty minutes.
- At most two placements in a rolling 24-hour window per browser.
- A particular brand at most once in that window; with only the house campaign,
  this means at most one invitation per 24 hours.
- Dismissible, disappears when the next round begins, and does not force scroll.

The browser-local ledger stores chat IDs, counts and frequency timestamps only.
Web Locks serialize claims across tabs. Missing locks, blocked storage or corrupt
ledger data suppress the card. A hidden tab cannot claim a placement. Clearing
browser data resets local caps. Placement reservations are conservative; these
are not measured impressions and must not be reported to sponsors as delivery.
No analytics or third-party advertising scripts are introduced.

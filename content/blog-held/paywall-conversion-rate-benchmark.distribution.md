# December 5 field note

Private, unsent draft for Dave's X account. Verify the public page before sharing. The app is hypothetical; the medians are Adapty's State of Paywalls 2026. Per the X copy rule, add the line that sauce is 100% free (no subscription, advertisers pay) before any link.

**Paywall conversion rate benchmark**

> the median subscription app converts 1.51% of paywall viewers within 30 days.
> in the us it's 2.75%. in europe 1.38%.
> a made-up fitness app at 1.73% beats its category median (1.58%).
> weight the medians by where its viewers come from and the bar is 1.96%. it's behind in every region.
> compare with the audience you actually have.

Canonical destination after release: https://gimmethesauce.com/blog/paywall-conversion-rate-benchmark. Original visual: `public/blog-art/paywall-conversion-rate-benchmark.webp`. Checked: 200 / 8,000 = 2.50%; 110 / 8,000 = 1.375%; 36 / 4,000 = 0.90%; 346 / 20,000 = 1.73%; 8,000 × 2.86% = 228.8, 8,000 × 1.54% = 123.2, 4,000 × 1.01% = 40.4, total 392.4 / 20,000 = 1.96%; gap 46.4 payers; US gap 2.86 − 2.50 = 0.36 points; 4.72% × 20.4% = 0.96%. All medians read from `src/data/public-report-tables.json` (the same tables as `/benchmarks`): view-to-paid by region and category (with p25–p75 and p90), the FY24–FY26 trend (US 3.20 to 2.75, Europe 1.17 to 1.38) and the drop table.

Target query: a paywall conversion benchmark query on Bing that landed on `/benchmarks` (Nov 27 entry in `docs/editorial-performance.md`, position 6). The article links `/benchmarks`, `/benchmarks/paywall-conversion-rate` and `/benchmarks/check` where it states the numbers, as that entry asked. `free-trials-no-paid-subscribers` links into it (plain text until Dec 5). No genuine place for the two SaaS guides; not forced.

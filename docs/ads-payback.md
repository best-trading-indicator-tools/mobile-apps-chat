# Ads → Payback

Public route: `/tools/ads-to-payback`. This is a local decision calculator, not a predictive model trained on campaign data. The version-one scope is one acquired cohort, with manual inputs or aggregate checkpoint CSV; no provider account connections or automatic category benchmarks are advertised.

## Arithmetic

`src/lib/payback-model.ts` is the shared pure calculation and import implementation. Calendar renewals are anchored to the first payment date and clamp month ends. The forecast horizon excludes the next boundary date. All acquired users enter together; expected payers are acquired users times full-funnel paid conversion. A fixed first-payment delay and fixed cash-receipt delay are editable assumptions. The percentage of subscribers lost applies at each billing renewal (monthly or annual). Annual billing receives a full annual price and accrues the paid year's variable service costs daily. Fractional expected subscribers are intentional.

Prices exclude sales tax. Expected refunds proportionally reduce each charge, then percentage fees apply to retained revenue. These are explicit simplified assumptions, not replicas of every store/payment processor. Refunded revenue does not separately alter forecast membership. Monthly service cost is spread over the actual calendar term; trial/free-user costs should be included separately in upfront costs. Costs are treated as cash paid as accrued. Receipts are already net; measured mode never subtracts a fee again. Fixed company overhead, income tax, financing, expansion and additional campaigns are excluded unless entered in applicable costs. Currency selection labels amounts without converting them.

Contribution is cumulative net receipts less cumulative service costs. Balance subtracts media and other upfront acquisition costs. Cash needed includes upfront spend and the deepest deficit within the horizon. In measured mode sparse checkpoints can miss deeper deficits, so cash need is labeled a lower bound. Recovery is the first nonnegative checkpoint after the final negative checkpoint in the shown data; a late refund or annual service obligation can reverse an earlier apparent recovery. Measured results say “by day” and never interpolate a precise payback date. Later observations may revise this status. Maximum media cost per acquired user is (contribution minus other upfront costs) / acquired users. Negative values mean no affordable media cost yet.

Sensitivity changes only media spend for the same customer group; it is not a probabilistic range or a promise scaling holds other rates constant. A measured/forecast comparison uses current assumptions and is not an independently validated historical backtest. Empirical forecast calibration has not been performed; this limitation is visible on the page.

## Observations and privacy

The strict template is `day,net_receipts,service_cost`: cumulative amounts, one matched cohort/currency/attribution basis; days strictly increase from 0 to 730; service costs do not fall; net receipts can fall or be negative after refunds. Blank/malformed values and formulas are rejected. A maximum 100 KB file is parsed locally. The youngest customer's measured age must cover every checkpoint. Actual provider exports must be mapped to the template by the user. No private CSV, file name, scenario or financial data enters analytics. Only the existing allowlisted public tool identifier enters CTA attribution. Save/load is explicit browser storage; the final mentor CTA prepares an editable unsent draft. No message is sent by testing the draft.

## Sources and release

Primary definitions checked 5 November 2026: [Adapty cohort analysis](https://adapty.io/docs/analytics-cohorts/), [RevenueCat realized LTV and cohort maturity](https://www.revenuecat.com/docs/dashboard-and-metrics/charts/realized-ltv-per-customer-chart), and [TikTok attribution differences](https://ads.tiktok.com/resources/help/article/about-reporting-discrepancies-between-tiktok-ads-manager-and-mmps?lang=en). References establish metric definitions, not calibration or forecast accuracy. Do not infer ad causality from attribution.

The shared public registry drives the Tools submenu, tool directory and MCP capabilities. Only shipped tools appear. The directory uses original repo-native SVG explanatory illustrations, labeled illustrative, with a raster social rendition. Their curves are conceptual, not financial observations. This visual change preserves the approved existing Views → MRR calculator.

Validation includes independently calculated monthly and annual cash examples, calendar edges, fees/refunds, payout delay, late reversals, malformed CSV, zero conversion/full churn, saved-state boundaries, integration parity, a production build, desktop/mobile visual review and interaction checks. Use the existing guarded site-only edition deployment; no founder embeddings or research budget are required.

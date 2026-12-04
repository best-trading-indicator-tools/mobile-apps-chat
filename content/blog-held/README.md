# Held articles

Finished articles taken out of the publication calendar. The build reads only `content/blog/`, so nothing here is published, listed in the sitemap or linked.

Held on December 4, 2026, when the demand rule started (`docs/blog-editorial.md`, "Demand first"). Each was queued for December 5–7 and aims at a search with no measured demand:

| Article | Was dated | Query it aimed at | Measured (Google US, a month) | Also |
|---|---|---|---|---|
| `paywall-conversion-rate-benchmark` | Dec 5 | paywall conversion rate benchmark | not in the database | `/benchmarks/paywall-conversion-rate` already answers it |
| `ios-phased-release-when-to-use` | Dec 6 | phased rollout ios | not in the database ("phased release": 20) | third page on phased release after `app-store-phased-release-pause` and `/glossary/phased-release` |
| `saas-onboarding-emails` | Dec 7 | saas onboarding emails | 10 | |

Each has its cover (`<slug>.webp`) and its private distribution note (`<slug>.distribution.md`) next to it.

To publish one: find a measured keyword it honestly answers (`npm run blog:keywords`), rework the title and opening for that search, then move the `.md` back to `content/blog/` and the cover to `public/blog-art/` with a free date and the `keyword` front matter. Don't publish one as it is.

# Daily Google Search Console submission (Dave's Mac)

Bing is automatic. `search-indexing.yml` sends new and changed URLs to IndexNow twice a day, at 23:37 and 11:37 UTC (just after midnight Paris, and midday). Google has no equivalent push from the cloud. This local task runs on Dave's Mac with Claude in Chrome, using his signed-in Search Console session. Each day it resubmits the sitemap and requests indexing for that day's released articles. It complements the cloud editorial task; it does not replace it.

## One-time setup

1. Install the Claude in Chrome extension (1.0.36 or later) in Chrome and sign in with the same claude.ai account and organization as Claude Code. An API key or `setup-token` login disables the Chrome integration.
2. In Chrome, open Search Console once and confirm the gimmethesauce.com property opens without a login page. In the extension's settings, allow `search.google.com` and `gimmethesauce.com`.
3. In the Claude desktop app, open **Scheduled tasks**, then **New local task**. Name it `Google sitemap submit`, schedule it daily at 08:07 Paris time and use the prompt below. Choose a permission mode that does not stop on browser prompts. Turn on **Keep computer awake** if you want runs while the Mac is idle. A missed run catches up once when the Mac wakes.
4. Click **Run now**, and check in the run's session that it reached Chrome. The documentation doesn't yet say whether local scheduled tasks can use Claude in Chrome. If the run can't reach Chrome, use the LaunchAgent fallback.

Chrome and the desktop app must be open. An expired Google session, a CAPTCHA or a modal dialog stops the run until Dave handles it.

## Task prompt

```text
Submit today's GimmeTheSauce updates to Google Search Console, using Claude in Chrome in my signed-in Chrome. Work in a new tab and close it at the end. Change nothing else in Search Console.

1. Open https://gimmethesauce.com/blog. Note the articles whose displayed date is today in Europe/Paris time (normally two). If none are dated today, skip step 3.
2. Open https://search.google.com/search-console/sitemaps?resource_id=sc-domain:gimmethesauce.com. If that property doesn't exist, use resource_id=https://gimmethesauce.com/. In "Add a new sitemap", enter sitemap.xml and click Submit. Confirm the "Sitemap submitted successfully" message. Note the sitemap's status, last read date and discovered pages.
3. For each article from step 1, paste its full URL into the URL Inspection bar at the top. Wait for the result, then click "Request indexing" and wait for "Indexing requested". If Google reports the daily quota is exceeded, stop requesting and say so.
4. If you hit a Google login page, a CAPTCHA or an error, stop and tell me what you saw. Don't retry more than twice.
5. Report: the sitemap status, last read date and discovered pages, each article URL with its indexing-request result, and anything that failed.
```

A Search Console receipt means Google received the request. It doesn't guarantee indexing or ranking.

## LaunchAgent fallback (only if the desktop task can't reach Chrome)

The docs don't cover running `claude -p --chrome` unattended. Test it by hand before scheduling it:

```bash
claude -p "$(sed -n '/^```text$/,/^```$/p' docs/google-search-console-daily.md | sed '1d;$d')" --chrome --permission-mode auto
```

If it works, schedule that command with a user LaunchAgent (in `~/Library/LaunchAgents`, not a LaunchDaemon) so it runs in the logged-in session where Chrome is open.

## Fully unattended alternative

A Search Console API service account added to the property can submit the sitemap from GitHub Actions with no browser. It cannot request indexing for individual articles. Set it up only if Dave adds the key as a GitHub secret.

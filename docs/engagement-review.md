# Mobile entry and engagement measurement

The user approved these two changes on November 4, 2026. The daily DataFast review remains read-only and proposal-only: every further product, tracking or campaign change needs separate approval.

On viewports below 640px, the homepage gives the existing free first roast one primary action. It opens Marc's AI persona with an editable idea/audience draft. The welcome tour no longer opens automatically over the mobile homepage or guided roast; it remains available through Getting started. It does not send a request or attach a saved product automatically. Returning to an unfinished starter preserves its draft; existing conversations are never overwritten. Desktop entry choices and existing free-reply eligibility, rate limits and daily spending cap remain as before.

## Event definitions

DataFast events use fixed labels only: public host `persona`, `channel`, `entry` (`standard`, `mobile_roast_v1`, or `home_team_roast_v1` for the homepage team roast from November 14, 2026) and, for the new goals, `access` (`free` or `connected`). Entry describes the route, not a detected device; use DataFast's device dimension separately. No prompts, raw errors, keys, uploads, product names or conversation IDs are sent.

| Goal | Meaning | Counting |
| --- | --- | --- |
| `chat_started` | First text or voice submission in a new chat, as before | Once per local conversation; now includes channel and entry |
| `chat_first_reply` | First completed, nonempty visible text answer in a chat whose initial submission was observed by this version | Once per local conversation; successful retries count, partial/stopped/failed replies do not |
| `chat_continued` | A further text message submitted after an observed first successful reply | Once per local conversation; opening connection settings does not count |
| `chat_reply_failed` | A text mentor request finishes with an error | Per failed mentor request, including failed retries; not a visitor count or a full-round failure rate |
| `chat_connection_needed` | A send attempt needs the user's own AI connection | Once per local conversation; a setup requirement, not proof of abandonment |

The four new goals measure website text chats. They do not measure voice replies or conversations inside MCP/skill hosts. Existing voice chat-start counts remain available under `channel=voice`. Local receipts deduplicate team replies, effect replays and reloads; blocked storage falls back to tab memory. Clearing browser storage resets receipts. Analytics is best-effort and never blocks a chat.

There are no passive exposure, timer or synthetic pageview events. New genuine interaction goals may change DataFast's bounce classification. Treat the release as a measurement boundary and do not attribute an immediate bounce change solely to better UX. Successful response and continuation measures are the primary outcomes. The unchanged free-first-reply allowance means continuation may require a user-owned connection; compare free and connected traffic separately.

## Review procedure

- Record the verified production release time in the private experiment ledger. November 4 is a partial rollout day; use the next complete Paris day as the first full instrumented day. `chat_started` itself was added November 3, so its initial partial coverage is not a whole-window activation baseline.
- Use explicit ISO bounds with the Europe/Paris offset, from 00:00:00 to 23:59:59.999. Date-only queries were observed to disagree across DataFast endpoints. Retain raw durations; observed API durations are milliseconds, verified against the dashboard.
- Compare mobile, desktop, X and other sources separately. Use unique goal visitors and matched periods for visitor activation; keep goal completions distinct from visitors. Marginal page counts are not sequential funnels. Cookieless new/returning figures cannot establish long-term retention.
- This is a staged rollout, not a randomized A/B test. Observe at least seven completed days and extend if samples are too small. Account for traffic mix and instrumentation changes. Do not infer causality from before/after totals alone.
- Recommend keeping, adjusting or reverting based on successful first replies, continued conversations, mobile bounce and session time, with errors and the existing spending cap as guardrails. Daily analysis produces a plan for approval; it never ships the next change automatically.

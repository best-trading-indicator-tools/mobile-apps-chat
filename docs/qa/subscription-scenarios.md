# Mac subscription scenarios 6–10

Run these in order. The browser workflow uses an isolated profile, zero provider keys, the production website and the real Sauce Connect HTTP server with a synthetic agent. It controls the free replies and the preparation response. It verifies routing, state and media delivery. Model accuracy and first-launch approval require the separate live checks below.

| Case | Action | Acceptance |
|---|---|---|
| 6 | Download and install the notarized Mac release. If none exists, use the terminal connector. Pair Codex from a clean browser, ask Jesse about 14 of 40 returning, reload and ask for the percentage. | Verify Developer ID, first-launch policy and native approval separately. Jesse returns 35% after reload without a Sauce API key. |
| 7 | Use all three included turns in a single-mentor workout chat. Type a fourth question, open pairing from that composer, pair, and reload. | The thread, mentor, product and draft survive. No fourth turn appears until Send. Only the first three calls use the included route. |
| 8 | Quit Sauce Connect while Rahul answers. Reopen it and choose Try again on the failed reply. | The retry uses the original message and mentor. Exactly one question and one finished answer remain. |
| 9 | Quit the app before disconnecting from the browser. Reload, reopen Sauce Connect, then retry disconnecting. | Immediately stop sending through this grant. Show pending across reload. Clear it after the connector confirms revocation or rejects the stale grant. Probe the revoked token for HTTP 401. |
| 10 | Upload the six-second silent fixture and ask for the three labels in chronological order. | The reviewed subscription answer reads KITE 47, PLUM 82 and CEDAR 19. The prompt, filename and soundtrack contain none of the answers. The browser regression also checks that both agent passes receive distinct sampled images. |

Fixture: `tests/fixtures/subscription-review.mp4`. Each label occupies two seconds. The CI reporter saves per-case results and failure screenshots in the conversation workflow artifact. The Mac installer workflow downloads from the public site and checks signature, team, architecture, the stapled notarization ticket and Gatekeeper assessment. The site no longer offers unnotarized previews; Apple revoked the Developer ID over one on 9 November 2026.

## Live test log · 8 November 2026

- The homepage DMG downloaded and mounted. A clean macOS runner rejected the installed copy because the disk image attached Finder metadata to its signed Node helper. The executable and sealed-resource bytes matched the submission. The replacement ZIP passed strict Developer ID verification before staging.
- Using the already-paired local connector, Jesse answered the first question, then recalled the original cohort after reloading: “35% of the original 40 returned (14 ÷ 40 × 100).”
- A clean browser used three genuine included turns. The first two replies correctly computed 12/30 as 40% and 15/30 as 50%. The third exhausted the allowance. Opening settings and reloading preserved the unsent fourth draft.

## Recovered run · 8 November 2026

The [full production regression run](https://github.com/best-trading-indicator-tools/mobile-apps-chat/actions/runs/42518718512) passed 42/42 browser checks, 807/807 application tests and 14/14 connector tests. Each browser passed cases 6–10. The browser tests use synthetic assistant replies. Linux WebKit uses an HTTPS loopback URL intercepted by Playwright and relayed to the real HTTP connector. Native Safari network permission and first-launch acceptance require independent checks.

| Case | Observed on the production site and Mac |
| --- | --- |
| 6 · First-time Mac setup | The [clean macOS installer check](https://github.com/best-trading-indicator-tools/mobile-apps-chat/actions/runs/42518842282) verified the 1.0.1 preview archive, Developer ID signature and arm64 executable. Gatekeeper rejected it with `source=Unnotarized Developer ID`. A fresh installation with default protections remains blocked. With the installed connector, Chrome displayed native approval, paired with Codex, and Jesse retained the cohort after reload. A later turn returned “16/40 = 40%.” |
| 7 · Free chat to subscription | The guest session retained all three genuine included replies. Its fourth draft, selected workout product, mentor and thread survived two unsuccessful pairing attempts and reload. Neither attempt produced native approval in the desktop app’s embedded browser. The fourth question remained unsent. The full handoff and exactly-once submission passed with a fixture in Chromium and WebKit. |
| 8 · Quit while answering | Closed the native app while Rahul was answering a question about the selected workout profile. The same message offered **Try again**. Reopened the app and retried once. The thread contained one question and one Rahul answer, which correctly identified the weekly goal as **Cedar Lap** from the product description. |
| 9 · Offline disconnect | Quit the Mac app, disconnected in Chrome and reloaded. The page retained “Disconnect pending.” Reopened the native app and clicked **Retry disconnect**. The page returned to the unpaired state. The HTTP regression separately confirmed that the old token received 401. Restored regular Chrome pairing and confirmed another genuine Codex reply. |
| 10 · Video comprehension | The real paired Codex chat received seven sampled frames from the silent six-second fixture. The prompt asked for the three labels in chronological order without supplying them. Rahul returned **KITE 47 → PLUM 82 → CEDAR 19**. |

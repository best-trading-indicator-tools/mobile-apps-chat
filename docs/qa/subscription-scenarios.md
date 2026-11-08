# Mac subscription scenarios 6–10

Run these in order. The browser workflow uses an isolated profile, zero provider keys, the production website and the real Sauce Connect HTTP server with a synthetic agent. It controls the free replies and the preparation response. It verifies routing, state and media delivery. Model accuracy and first-launch approval require the separate live checks below.

| Case | Action | Acceptance |
|---|---|---|
| 6 | Start at the homepage, download the Mac preview and install it. Pair Codex from a clean browser, ask Jesse about 14 of 40 returning, reload and ask for the percentage. | Verify Developer ID, first-launch policy and native approval separately. Jesse returns 35% after reload without a Sauce API key. |
| 7 | Use all three included turns in a single-mentor workout chat. Type a fourth question, open pairing from that composer, pair, and reload. | The thread, mentor, product and draft survive. No fourth turn appears until Send. Only the first three calls use the included route. |
| 8 | Quit Sauce Connect while Rahul answers. Reopen it and choose Try again on the failed reply. | The retry uses the original message and mentor. Exactly one question and one finished answer remain. |
| 9 | Quit the app before disconnecting from the browser. Reload, reopen Sauce Connect, then retry disconnecting. | Immediately stop sending through this grant. Show pending across reload. Clear it after the connector confirms revocation or rejects the stale grant. Probe the revoked token for HTTP 401. |
| 10 | Upload the six-second silent fixture and ask for the three labels in chronological order. | The reviewed subscription answer reads KITE 47, PLUM 82 and CEDAR 19. The prompt, filename and soundtrack contain none of the answers. The browser regression also checks that both agent passes receive distinct sampled images. |

Fixture: `tests/fixtures/subscription-review.mp4`. Each label occupies two seconds. The CI reporter saves per-case results and failure screenshots in the conversation workflow artifact. The Mac installer workflow downloads from the public site and checks signature, team, architecture and Gatekeeper assessment. A preview can pass signature verification and still lack an Apple notarization ticket.

## Live test log · 8 November 2026

- The homepage DMG downloaded and mounted. A clean macOS runner rejected the installed copy because the disk image attached Finder metadata to its signed Node helper. The executable and sealed-resource bytes matched the submission. The replacement ZIP passed strict Developer ID verification before staging.
- Using the already-paired local connector, Jesse answered the first question, then recalled the original cohort after reloading: “35% of the original 40 returned (14 ÷ 40 × 100).”
- A clean browser used three genuine included turns. The first two replies correctly computed 12/30 as 40% and 15/30 as 50%. The third exhausted the allowance. Opening settings and reloading preserved the unsent fourth draft.

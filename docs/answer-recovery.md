# Written answer recovery

Connected written replies use the selected provider/model for a draft and a review. A shared recovery budget permits at most one additional provider request (three total). SDK retries and provider-selected fallback models are disabled for these requests. Free first replies and live voice retain their existing delivery and billing behavior.

| Scenario | Result |
| --- | --- |
| Review passes | Display the completed reviewed answer. |
| Requested word count exceeded | Attempt shortening with the remaining recovery call. If still over, display a usable reviewed answer with a length notice. Never cut sentences or drop caveats just to meet the count. |
| Shortening returns empty/partial/bad output or fails | Keep the earlier completed review if it passed substantive checks. Never fall back to the original draft. |
| Calculation, citation, or experimental uncertainty findings | Send specific findings into one correction pass. If unresolved, identify the remaining categories with fixed, actionable messages. |
| Unsupported image or invalid diagram | Attempt repair; omit only the unsupported visual if needed and retain usable prose with a notice. Unsupported citations in prose remain blocking findings. |
| Only an unusable visual or follow-up metadata remains | Treat as empty, not a completed answer. |
| Empty, oversized, or truncated draft/review | Use the shared recovery attempt to request a complete concise answer; report a specific error if it still fails. |
| Provider stream lacks its completion marker | Treat as interrupted, never as a successful written answer. |
| Temporary network failure, timeout, HTTP 408 or 5xx | Use the same recovery allowance. Never stack application and SDK retries. |
| Rejected key, denied model, invalid request, billing, rate limit, refusal | Show the relevant action; no automatic retry. |
| User cancellation | Cancel active work and queued mentors, clear progress, never expose a held draft. |
| Request exceeds the server deadline | Abort before the hosting cutoff and send a readable timeout error. |
| Browser disconnect or malformed stream | Preserve already displayed text, mark incomplete, clear progress, offer a manual retry. No automatic browser resend. |
| One mentor fails | Continue other requested mentors; synthesize only completed replies. Manual retry requests the selected mentor. |

Progress distinguishes checking from adjusting. Length/visual notices survive saved-history reloads; progress state does not. The cost range includes two normal calls and a possible third call at its upper end. Unknown model prices stay unknown. MCP/HTTP tools return evidence and guidance and do not run website review calls; the portable skill records that boundary.

Regression coverage lives in `tests/answer-recovery.test.ts`, `tests/answer-quality.test.ts`, `tests/provider-completion.test.ts`, and existing chat, provider, team, history, voice, and cost suites. Successful simulated provider streams include their completion markers. Tests use synthetic credentials and responses; they do not establish real-model factual accuracy or guarantee that every future provider failure is recoverable.

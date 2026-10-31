# API key handling review

Reviewed October 30, 2026. This is a first-party application review, assisted by Codex, with synthetic-credential regression tests. It is not an independent audit, penetration test, certification, or proof of infrastructure behavior.

## Conclusion

The inspected application does not contain a path that intentionally saves a provider key entered in Settings, puts it in a mentor prompt, or sends it to an unrelated service. That conclusion is limited to the reviewed application paths. The server necessarily receives the raw key for website requests, so users still trust the operator, deployment and hosting infrastructure. Browser checks cannot prove the absence of server-side logging or future code changes.

The lowest-trust-friction path already exists: MCP/the portable skill fetch public research without receiving a provider key, and the user's own assistant generates the answer. The free first roast is another way to try the product without supplying a key; Sauce sends that request to OpenAI using its own key.

## Findings and changes

| Finding | Change and evidence |
| --- | --- |
| Copy said users did not need to trust Sauce, that spending could never exceed a chosen amount, and that hosting logs never contained keys/messages. The architecture and code review could not justify those promises. | Replaced these claims in the trust page and Settings. Explained the server handoff, provider retention, hosting review limits and the difference between alerts and enforced limits. OpenAI's current documentation also states that hard-limit enforcement can lag slightly. |
| SDK clients inherited some endpoint, credential-context and logging defaults from their environment. This made key handling dependent on configuration outside the visible call sites. | `src/lib/provider-transport.ts` now pins the five provider API destinations, refuses other origins and redirects, disables SDK logging, and prevents owner organization/project/admin credentials or Anthropic auth tokens from being inherited. Chat, model checks and audio review use this transport. Web lookup already used fixed URLs, no-store and redirect rejection. |
| Closing Settings while a model check was pending could allow its later response to install the key anyway. | `src/components/SettingsDialog.tsx` aborts the request and ignores stale results on close, replacement and unmount. Successful connection merges current preferences rather than an older snapshot. Removing a connected key clears the active tab's credential; it does not revoke the provider key or undo requests already sent. |
| Model validation had unbounded JSON input and inconsistent no-store headers on errors. Browser key endpoints did not explicitly reject foreign Origin headers. | Model checks now bound body bytes and duration, propagate cancellation and disable caching on every response. All six website key endpoints apply the same cross-origin guard. MCP retains its separate, intentional cross-origin policy and takes no provider keys. |
| Most browser utility calls used a custom credential header. | Browser requests now use standard Authorization bearer headers. Older clients' custom headers remain accepted for compatibility; the existing BotID guard still prevents custom-key requests entering its verification path. |
| Saved settings already removed keys, but serialization spread all state properties. | Preference serialization now uses an explicit field allowlist. Tests verify that old persisted keys, search access tokens and an unexpected future credential field do not enter stored preferences. |

Basic anti-framing, content-type and referrer headers were also added. The Content Security Policy only covers framing, object embeds and base URLs; it is not a comprehensive script/XSS policy.

## Data and billing boundaries

- **Settings keys:** a dedicated `localStorage` entry (`sauce.credentials.v1`, kept apart from the preferences record and removed when the user removes the key; keys from the earlier tab-only `sessionStorage` version migrate once) and server request-processing memory. Credentials are authentication headers, not URLs or prompt fields. Model-list validation does not generate an answer.
- **Billable requests:** website replies, one reply per mentor, mentor matching, automatic chat titles, optional web lookup and supported audio reviews use the corresponding connected key. Send starts the selected mentor round directly, without a cost-confirmation screen. Provider spending limits must be configured with the provider.
- **Saved content:** browser history includes text, app context, web findings and attachment names. Raw media and transcript fields are excluded, but generated text may repeat upload information. Deleting local history does not erase provider records.
- **Research search:** when enabled, at most 512 tokens derived from current/recent question text go to OpenAI using Sauce's embedding key. Uploads and saved profile fields are excluded. Query vectors and hashes can be reused in process memory. Keyword-only mode avoids that embedding request.
- **Abuse controls:** durable ledgers contain counters and keyed hashes derived from key/network identifiers. They are pseudonymous operational data, not raw API keys or chat content. Bot protection and infrastructure metadata still matter.
- **MCP/skill:** public research retrieval with no provider key, no model calls, and no automatic access to website chats, keys, profiles or media. The host sends a topic and its own usage/privacy policies apply.

## Verification

`npm run security:check` exercises 47 focused checks. The complete `npm test` suite passes 301 tests. TypeScript, lint, the production build and integration checks are also required for this change.

The added `tests/key-security.test.ts` verifies legacy-key removal, credentials saved in their own browser entry that survive a simulated reload and never enter the preferences record, one-time migration of tab-only keys, allowlisted preference persistence, destination restrictions for all five providers, rejection of endpoint environment overrides, disabled SDK logging even with debug environment flags, header/prompt separation, safe authentication errors, cross-origin rejection, bounded model-check input and no-store errors. Provider traffic is mocked; no real user key or paid API call is required.

Browser checks additionally cover connect/remove/reload, cancellation while checking a key, the password input and request shape. Use synthetic credentials with an intercepted model response for those checks. Never publish a HAR containing a real key.

## What remains outside the claim

This review did not independently inspect hosting log drains, account access, memory snapshots, provider retention settings, every dependency, or malicious changes to a future deployment. The private repository is not a publicly reproducible server audit. Client inspection establishes browser behavior, not the server's full behavior.

If stronger assurance is needed, commission an independent review of the deployed application and infrastructure, and publish its scope and findings. A paid website plan funded by Sauce could also remove the need for users to provide keys; that is a separate product and billing decision. Avoid badges such as “zero trust,” “zero retention,” “100% secure,” or “independently audited” without corresponding evidence.

## Official provider references

- [OpenAI API authentication](https://developers.openai.com/api/reference/overview): keys are secrets; revocation and authentication changes have propagation behavior.
- [OpenAI spend controls](https://developers.openai.com/api/docs/guides/spend-limits): alerts do not stop traffic; hard limits require enforcement and can have a small overrun during propagation.
- [Claude workspaces](https://platform.claude.com/docs/en/manage-claude/workspaces): workspace-scoped keys, access boundaries and configurable spend/rate limits.

Public explanation: `/trust`. No private repository URL, credential or deployment secret is published there.

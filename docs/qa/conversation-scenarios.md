# Sauce conversation scenarios

Ask **“run the Sauce scenarios”**. The runner executes the cases, investigates failures and reruns the affected checks after a fix. The GitHub Actions workflow **Sauce conversation scenarios** runs the batch on demand and once a day at 04:29 UTC against production. A scheduled run skips both suites when only content (knowledge, founders, blog), generated knowledge modules, blog covers, research images, avatars, docs or other workflows changed since the last checked revision; it runs in full every Monday and on every manual dispatch. It no longer runs after each blog edition, to save Actions minutes. For one browser scenario, enter part of its name in the optional workflow input. This runs the matching cases in both browsers and skips the offline job. An unmatched name fails the run. Each run records individual results and a downloadable JUnit browser report.

## What the batch exercises

| Area | Cases and observable result |
| --- | --- |
| Speaker selection | A direct first name, full name, exact handle, French address, mixed case, ordered list or exclusive request selects the intended speakers. Third-person references, quoted examples and pasted code stay out of routing. Excluded teammates receive no request. |
| Follow-ups | A short thank-you goes to the last completed speaker still in the chat. A fresh substantive group question includes the team. A stopped speaker never acquires the next turn by accident. Group chats and active calls show one follow-up per mentor. Selecting it fills the composer. If the user has edited their draft, switching questions lets them keep it or explicitly replace it. Only an explicit send delivers the edited text and the selected product context to that mentor. |
| Store media | A plain question sends the written product profile. Screenshots only, preview only and both have distinct outgoing payloads. Quoted commands, hypothetical questions and refusals leave the media off. A composer choice applies to one turn. |
| Preparation and recovery | A missing or ambiguous preview, text-only model, cancel or failed import preserves the draft. A selection change before retry resolves the original turn’s recorded assets. Manual uploads and prior store attachments are counted separately. |
| Failure and retry | A synthetic 503, interrupted stream and Stop exercise queue behavior. Retry after a later message and a reload uses the original speaker, product snapshot and selected media. Saved history retains URLs but contains no image pixels or provider keys. |
| Voice | An active call tests Whole team, a named question, a preview-only attachment and a subsequent plain turn. The offline call suite also exercises interruptions, mute, speech ordering, idle time, transcription, reconnect and closed calls. Mobile WebKit also exercises a rejected preferred microphone constraint and a fallback to basic audio capture. A permission denial stops the call without a second request. |
| Account and provider boundaries | Other offline suites cover private sharing, cross-tab writes, offline storage, account switches, search failure, quota fallback, unsupported input and credential handling. |
| Combinations | The generated speaker/media check varies host, two-speaker order, and four independent attachment choices. It asserts both text and voice routing for each combination. A second suite runs 24 reproducible eight-turn histories with mixed product switches, failures, reloads and retries. Each failure reports its seed and turn. |

## Additional browser scenarios

| Workflow filter | What the test verifies |
| --- | --- |
| `edited group drafts` | Switching away from an edited follow-up preserves it across reload. Replacing it requires an explicit choice. The active call scenario also exercises keeping an edited draft. |
| `double submission` | Enter and Send while Rahul is pending create one user message and one request to Rahul. |
| `switching chats` | A late chunk cannot cross into another thread. Both products, transcripts, teams and drafts retain their own state after reload. |
| `partially failed middle mentor` | An interrupted Rahul answer stays visible, Jake finishes, and retrying Rahul after a product switch uses the original screenshots without replaying his teammates. |
| `a tracked experiment` | Saving Rahul’s reply creates one experiment under the product for that turn. A result survives reload and opens the original reply in its thread. The active call scenario also verifies a save from the transcript. |

## How it runs

- `npm run scenarios:check` runs the repository’s complete TypeScript test suite and the Sauce Connect agent suite. No model credentials are needed.
- `npm ci --prefix scripts/qa` and `scripts/qa/node_modules/.bin/playwright install --with-deps chromium webkit` prepare the isolated browser runner. `npm run scenarios:browser` exercises real composer controls against production at desktop and mobile viewport sizes. `SAUCE_QA_ORIGIN` can point at a local server instead.
- Browser runs use fresh guest storage and synthetic response, voice, and store-media fixtures. They inspect the actual speaker order, attachment payload and UI state. They do not use or modify a customer’s profile. The mobile run uses WebKit on Linux.
- For real provider checks, use the saved DeepSeek connection and follow `docs/sauce-testing-master-prompt.txt`. Keep the original question for retries. Report which model delivered a completed answer, what it said, and any discrepancy. Keep live model quality and timing results separate from deterministic pass counts.

## Add a regression

Record the starting state, prompt or action, expected speaker(s), expected media, and expected result after interruption or reload. Reproduce the defect on the old behavior. Add the smallest assertion that catches it and check the adjacent inverse case. Run the complete batch. A skipped or failed case stays open in the report.

## ChatGPT subscription on a Mac

See [cases 6–10 and their live test log](subscription-scenarios.md). The five cases run in numerical order on each browser. Use the workflow filter `subscription` to rerun all five or `subscription 8` to rerun just the interrupted Rahul reply.

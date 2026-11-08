# Sauce conversation scenarios

Run `npm run scenarios:check` from the repository root. The batch uses local fixtures for provider and audio responses. It checks which mentor is called, which attachments are sent on the wire, and what survives interruptions. Each named case prints its own pass or failure. The new routing and product-media cases also run on every push to main.

## Replay on the site

Use a fresh Jesse chat with Rahul and Jake invited. Choose a saved product with ASO screenshots and an app preview. For this Mac regression use the paired Codex connection. For other runs follow `docs/sauce-testing-master-prompt.txt`. Repeat the relevant cases during an active voice call, including Whole team when checking explicit names.

| Message or action | Expected result |
| --- | --- |
| “People try the product but few pay. What should we check?” | The text chat queues the team. The product name and written context travel with the request. Neither saved asset is attached. |
| Stop a group round, then send “jesse thanks man” | One new reply from Jesse. No pending slots for Rahul or Jake. |
| “merci Rahul” or “Jake thanks” | Only the named mentor replies, including on a call with Whole team selected. |
| “Jesse and Rahul, what should we measure?” | Jesse and Rahul answer in that order. Jake stays out. |
| “My cofounder liked Jesse’s idea. What would you do?” | A reference to Jesse inside a question leaves normal team routing in effect. |
| “Jesse, use my ASO screenshots. What does the first one promise?” | The screenshot control turns on. The sent product-context disclosure shows the number attached. Jesse alone reviews them. |
| “Rahul, use my app preview without screenshots” | Only the saved preview is prepared. The transcript contains the video with sampled frames. |
| “Compare my ASO screenshots and the app preview” | Both controls turn on. Both assets reach the same turn. |
| “What should I test next?” immediately after that | Both controls return to off. Prior written answers stay available. Prior store pixels and video frames stay out of this request. |
| Select either control directly, then deselect it | The send uses the visible state for this message. Later turns start with both off. |
| A product has several previews | Select one by label. An ambiguous or link-only selection explains how to choose or upload before any mentor is called. |
| Switch to a text-only model and ask for a visual review | The draft survives and the composer asks for a vision-capable model. An ordinary text question still sends. |
| Retry one failed speaker after another turn or after a reload | Retry uses that speaker, original question, selected screenshots and original preview. |
| Ask the same media questions during a call | Spoken instructions and the attachment panel use the same per-turn choices. The next spoken follow-up carries zero saved media. |
| Upload an ordinary picture, then ask a follow-up | The manual attachment still follows the existing chat-history behavior. |

Record the revision, provider, case, actual speakers, attached screenshot count, preview presence, and any provider error. For latency comparisons, measure submit to first visible words separately from submit to the last mentor finishing. Retry an interrupted turn under the same conditions. An error or typing indicator alone cannot establish answer quality.

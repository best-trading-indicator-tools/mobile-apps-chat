---
title: "App Store Screenshot Rejection 2.3.3: Audit Each Set"
summary: "For a 2.3.3 rejection, count the images that show the app in use within each device and language set, because two useful screens out of four are not a majority."
date: '2026-11-09'
updated: '2026-12-14'
audience: App makers
topic: Screenshot review
section: app-review
guideNote: "Use this when a screenshot rejection leaves you unsure what to replace. Check the submitted set, the feature each image proves and the asset's placement."
imageAlt: "Two sets of four illustrated phone screens compare two orange app views with three; grey screens represent a login or poster."
imageCaption: "In this hypothetical four-image set, replacing the login screen with a working feature changes the app-in-use count from two to three. That clears the majority check, not the whole review."
related: [app-review-demo-account-rehearsal, app-store-conversion-traffic-mix]
mentors: [apple-reviewer]
cta: Audit the exact set Apple reviewed
prompt: "Help me diagnose my App Store screenshot rejection. I’ll paste the exact review message and guideline number, then describe each submitted image by device, language, visible feature and purchase requirement. Help me identify which assets need changing and write a concise response explaining the actual fixes. Do not infer a rejection reason that the message does not support."
---

If Apple cites screenshot guideline 2.3.3, inspect the submitted set before redesigning every image. Apple's current guidance requires **more than half** of the screenshots for each supported device to show the app in use; it also assesses each localization. Two app screens in a set of four do not meet that majority. Start with the exact rejection message: another guideline may require a different fix. [Apple's screenshot guidance](https://developer.apple.com/help/app-review/guideline-reference/2-3-3-screenshots)

## Inventory what was actually submitted

Open the version and language Apple reviewed. Write one row per image: its position, device set, visible task and any marketing claim. Use the uploaded files, not the latest design-board export. A corrected English phone set cannot tell you what remains in a French tablet set.

Here is an original hypothetical example for an expense app, with four images in one phone-and-language set:

| Image | What a reviewer sees | Our app-in-use count |
| --- | --- | --- |
| 1 | A full-page brand slogan with no interface | No |
| 2 | The generic sign-in form | No |
| 3 | A receipt being categorized in the app | Yes |
| 4 | A completed report in the export preview | Yes |

This inventory gives **2/4 = 50%**. Replace image 2 with the actual receipt-capture feature and the count becomes **3/4 = 75%**. For this example, one targeted replacement is enough to clear the numerical check. It does not establish that the claims, purchases or remaining assets comply.

## Count a visible task, not a phone-shaped decoration

A tiny interface behind a large slogan is not a reliable way to demonstrate functionality. Apple allows explanatory overlays, but says they must not obscure the main functionality. Keep the important action and result readable. A real categorization screen is more useful here than a decorative phone frame containing a logo. [Apple's examples and overlay guidance](https://developer.apple.com/help/app-review/guideline-reference/2-3-3-screenshots)

For each image you count, complete a practical check: “The user is doing ___, and I can reach this state in the submitted build by ___.” Have a teammate reproduce that state. If the paid export is unreachable with the review account, [rehearse the complete review path](/blog/app-review-demo-account-rehearsal) before polishing its screenshot.

Bring the inventory and exact message to [the Apple App Review AI mentor](/chat/apple-reviewer) to challenge your classification. Keep account credentials and customer data out of the conversation.

## Check the promise and the placement separately

Suppose image 4 says “Export every report” while exporting requires an additional subscription purchase. Make that requirement clear in the featured asset; Apple's 2.3.2 addresses purchase disclosure. Use fictional account information, as required by 2.3.9; synthetic receipts also keep customer data out of captures. A majority of interface images does not fix misleading copy or exposed customer information. [App Review Guidelines, section 2.3](https://developer.apple.com/app-store/review/guidelines/#accurate-metadata)

Also distinguish screenshots from **creative assets** for product-page headers and search placements. Apple's October 2026 announcement describes these as additions to screenshots and previews. A brand illustration designed for a header should not be assumed to serve the same purpose in a screenshot set. [Apple's asset announcement](https://developer.apple.com/news/?id=ljpl7kyn)

Before resubmitting, use App Store Connect's preview to inspect the relevant device, orientation and language. Check scaled variants too: Apple's asset-management guide notes that deleting an image also removes it from display sizes using that scaled version. Record the exact replacements so your review response can name what changed. [Manage App Store assets](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-your-app-store-assets) If App Store Connect refuses a replacement file before it even reaches review, [check the pixel sizes it accepts for each device class](/blog/app-store-screenshot-sizes).

After the review issue is resolved, test acquisition changes separately. If downloads move, [check the traffic mix before crediting the new screenshots](/blog/app-store-conversion-traffic-mix). Passing a screenshot check and improving conversion are different outcomes.

After the set passes review, you can test which eligible screenshot should come first. [Interpret the lift and confidence reported for a screenshot treatment](/blog/app-store-screenshot-test-relative-lift) before replacing the original. Passing the asset check and improving download conversion are different outcomes.

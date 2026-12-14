---
title: "App Store Screenshot Sizes: What to Upload in 2026"
summary: "Design one iPhone set at 1320 × 2868 pixels, export a 1206 × 2622 copy for the 6.3-inch slot Apple requires, and add 2064 × 2752 only if your app runs on iPad; App Store Connect scales every other size from those."
date: '2026-12-15'
keyword: app store screenshot sizes
audience: App makers
topic: App Store screenshot specifications
section: app-review
guideNote: "Use this before you export screenshots for a first submission or a redesign. It lists the pixel sizes App Store Connect accepts in December 2026, the two or three sets you actually need, and the export mistake that turns a correct design into a “wrong dimensions” error."
imageAlt: "Four rectangles drawn to scale: an iPhone 6.9-inch set at 1320 × 2868 marked master set, an iPhone 6.3-inch set at 1206 × 2622 marked required slot, an iPad 13-inch set at 2064 × 2752 marked if it runs on iPad, and a grey 1242 × 2208 export marked Home Button slots only."
imageCaption: "The three screenshot sets most apps need, next to the old 16:9 export that only fills the Home Button iPhone slots. Pixel sizes from Apple's screenshot specifications, opened December 14, 2026. Drawn by Sauce."
related: [app-store-screenshot-majority-check, app-store-screenshot-test-relative-lift]
mentors: [alex-vech, apple-reviewer]
cta: Plan your App Store screenshot set
prompt: "I'm preparing App Store screenshots for my iOS app. I'll describe what the app does, who it's for, whether it runs on iPad, and the screens I plan to show in order. Help me pick the sizes to export, write a short caption for each screenshot that sells the outcome, and check that most of the set shows the app in use."
faq:
  - question: "What size should App Store screenshots be?"
    answer: "For iPhone, design at 1320 × 2868 pixels (the 6.9-inch class) and also export 1206 × 2622 for the 6.3-inch class Apple lists as required. For iPad, the 13-inch size of 2064 × 2752 or 2048 × 2732 is required if the app runs on iPad. App Store Connect scales those sets down for older and smaller devices."
  - question: "How many screenshots can I upload to the App Store?"
    answer: "At least one and up to ten per device size, as JPEG or PNG. Apple's guideline 2.3.3 also expects more than half of each set to show the app in use, so ten slots filled with slogans can still be rejected."
  - question: "Why does App Store Connect say my screenshot has the wrong dimensions?"
    answer: "The file must match one of the listed pixel sizes exactly, in portrait or landscape. A common cause is scaling a 1320 × 2868 design to 1206 pixels wide, which gives 1206 × 2620, two pixels short. A PNG with an alpha channel is refused too, even at the right size."
---

Most apps need two iPhone sets and, if the app runs on iPad, one iPad set. Apple's screenshot specifications, opened on December 14, 2026, say an iPhone app must provide at least one screenshot for the **iPhone with Dynamic Island (medium display)** class, and an iPad app at least one for the **13-inch iPad**. Every smaller or older device can use scaled copies of those sets, as long as your interface looks the same across sizes. [Apple's screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)

| Set | Pixels (portrait) | Devices | Needed? |
| --- | --- | --- | --- |
| iPhone 6.9" (Dynamic Island, large) | 1320 × 2868 | the 6.9-inch Pro Max models (16 Pro Max and later) | Recommended master set |
| iPhone 6.3" (Dynamic Island, medium) | 1206 × 2622 or 1179 × 2556 | iPhone 14 Pro to 18 Pro, plus iPhone 15, 16 and 17 | **Required** |
| iPad 13" | 2064 × 2752 or 2048 × 2732 | iPad Pro (M4, M5), iPad Air 13" (M2–M4) | **Required if the app runs on iPad** |

Landscape screenshots use the same numbers swapped (2868 × 1320 and so on). Each set takes 1 to 10 images as `.jpeg`, `.jpg` or `.png`, and an image with an alpha channel or transparency is refused.

## Every size App Store Connect accepts

You don't need these unless you want a tailored set for a device class, but they are the only dimensions App Store Connect will take. Each row falls back to scaled screenshots from the class named in the last column when you leave it empty.

| iPhone class | Portrait pixels | Uses scaled screenshots from |
| --- | --- | --- |
| Dynamic Island, large (iPhone Air, 14 Pro Max to 18 Pro Max, 15 and 16 Plus) | 1260 × 2736, 1290 × 2796, 1320 × 2868 | Face ID, large |
| Face ID, large (iPhone XR to 14 Plus) | 1284 × 2778, 1242 × 2688 | Dynamic Island, large |
| Dynamic Island, medium (iPhone 14 Pro to 18 Pro) | 1179 × 2556, 1206 × 2622 | Face ID, large |
| Face ID, medium (iPhone X to 14, 16e, 17e) | 1170 × 2532, 1125 × 2436, 1080 × 2340 | Dynamic Island, medium |
| Home Button, large (iPhone 6 Plus to 8 Plus) | 1242 × 2208 | Face ID, medium |
| Home Button, medium (iPhone 6 to SE 3rd gen) | 750 × 1334 | Home Button, large |
| Home Button, 4" and 3.5" | 640 × 1136 and 640 × 960 (with status bar) | the next size up |

| iPad class | Portrait pixels | Uses scaled screenshots from |
| --- | --- | --- |
| 13" | 2064 × 2752, 2048 × 2732 | required, no fallback |
| 12.9" (iPad Pro 2nd gen) | 2048 × 2732 | 13" |
| 11" | 1488 × 2266, 1512 × 2316, 1668 × 2420, 1668 × 2388, 1640 × 2360 | 13" |
| 10.5" | 1668 × 2224 | 12.9" |
| 9.7" | 1536 × 2048, 768 × 1024 (with status bar) | 10.5" |

The page also lists a new **iPhone Duo** class (outer display 1398 × 2034, inner display 2007 × 2853). Apple says screenshots for it become required in April 2027 for apps built with the iOS 27.1 SDK or later, and that submitting them shows a "made for iPhone Duo" badge on your product page. Nothing to do yet unless you already support it.

## Read the fallback chain before you skip a set

The fallbacks flow down, not up. A large set can fill a smaller slot; an old size cannot fill a newer one. Two practical consequences:

- **A 1242 × 2208 set is not enough on its own.** That is the 16:9 size of the iPhone 8 Plus, and it is still the default frame in many design templates (the same shape as 1080 × 1920, which App Store Connect does not accept at all). It fills only the Home Button slots. Your app still has no screenshot for the required Dynamic Island class.
- **Your 6.9-inch set is the safest master.** Apple's notes say the medium Dynamic Island slot can use scaled screenshots from the large Face ID class, which in turn uses the large Dynamic Island class. Still, Apple names the medium class as the required one, so export it explicitly: it costs a minute and removes any doubt at submission.

Apple's [asset management guide](https://developer.apple.com/help/app-store-connect/manage-app-information/manage-your-app-store-assets) adds a warning for later: deleting an image also removes it from every display size that uses its scaled version. Check the smaller sizes in the media manager after any change.

## The two-pixel export trap

Here is where a correct design gets refused. You design at 1320 × 2868 and want the 1206 × 2622 copy. Scaling by width gives:

2868 × 1206 ÷ 1320 = **2,620.3 pixels** tall

So a plain "scale to 1206 wide" export comes out at 1206 × 2620, two pixels short of an accepted size, and App Store Connect rejects it. The two shapes are almost but not exactly the same (1320 ÷ 2868 = 0.4603, 1206 ÷ 2622 = 0.4600).

Scale by height instead: 2622 ÷ 2868 = 0.9142, and 1320 × 0.9142 = 1,206.8, so the image comes out 1207 × 2622. Crop one pixel from the side and you have exactly 1206 × 2622. Better still, give your design file a second frame at 1206 × 2622 and let the layout reflow, so captions don't sit a pixel off the edge.

The same check applies to the iPad: 2048 × 2732 and 2064 × 2752 are not the same shape either (0.7496 against 0.7500). Pick one and export it natively.

## A checklist before you upload

1. **Sizes:** an iPhone set at 1206 × 2622 (required) and 1320 × 2868; an iPad set at 2064 × 2752 if the app runs on iPad. Portrait or landscape, not a mix inside one set unless your app really switches.
2. **Files:** JPEG or PNG, flattened with no transparency. Export PNGs from Figma or Sketch with a solid background layer.
3. **Count:** 1 to 10 per size. Apple says the first one to three appear in search results when there's no app preview, depending on orientation, so put the outcome first ([Apple's product page guide](https://developer.apple.com/app-store/product-page/)); the course step on [store screenshots](/course/app-store/screenshots) covers what each one should say.
4. **Content:** more than half of each set must show the app in use, or the review can fail under guideline 2.3.3. If that already happened, [audit each set against the majority rule](/blog/app-store-screenshot-majority-check). The [App Review](/glossary/app-review) and [app review questions](/questions/topic/app-review) pages cover the other common rejections.
5. **Languages:** Apple's scaling covers you only when the interface is consistent across sizes and localizations. If captions or screens change by language, upload a set for each localization.

## After the sizes: make them convert

Getting the dimensions right only gets the screenshots accepted. What they do next shows up in your [App Store conversion rate](/glossary/app-store-conversion-rate), the share of product page visitors who download, and in the [impressions](/glossary/impressions) that search brings. To compare your numbers with other apps, see [the App Store conversion rate benchmarks](/blog/app-store-conversion-rate-benchmark). When you redesign, test the new first screenshot with [product page optimization](/glossary/product-page-optimization) and [read the lift with its confidence status](/blog/app-store-screenshot-test-relative-lift) before you replace the original. A [custom product page](/glossary/custom-product-page) can carry a different set for one ad or creator audience. The [SEO and ASO questions](/questions/topic/seo-and-aso) collect what founders ask about the rest of the listing.

Bring your app's promise and the screens you plan to show to [Alex Vech's AI mentor to turn them into a screenshot set that sells the outcome](/chat/alex-vech).

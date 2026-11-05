# GimmeTheSauce editorial desk

Publish one original guide per Paris calendar day. A second needs a separate reader problem and the same evidence standard. Aim to keep at least four future dates stocked. The website releases dated, deployed articles at midnight Europe/Paris without a nightly rebuild. The blog index, article route and registered sitemap use the same date check.

## Choose the work

Read recent and queued articles before choosing the next reader decision. Alternate app and SaaS coverage over the week. Draw leads from public primary sources, official product changes and the maintained mentor roster. Verify each factual claim against the source you link. Show a calculation, reproducible diagnostic, artifact, or decision a reader can use today. Mark invented examples as illustrative. Recheck the arithmetic, denominators, sample sizes and exceptions. Attribute only what the source actually says. Never expose chat histories, private developer analytics, credentials, or private founder research. Write in the editorial voice. A mentor CTA does not make that person the author.

## Search intent and illustrations

Apply [Tibo Maker’s buyer-question method](https://www.tmaker.io/blog/how-to-get-chatgpt-to-cite-your-website). Start from one question a maker would ask before taking action. Look at existing coverage, choose the format the question calls for, and put a usable answer in the opening summary. Use a comparison when the reader is choosing and a worked guide when they need a procedure. Check Search Console for real queries and impressions when available. Improve a relevant existing article before creating an overlapping page. Add up to two related slugs when they help the reader take the next step. Use original reporting, calculations and named primary sources to support the answer.

Create one original, topic-specific cover per article. Commission or generate an editorial still life in the existing visual style, or use an accurate original diagram when the mechanics matter more. Review the actual image. Describe the visible subject in `imageAlt` and explain its connection to the article in `imageCaption`. Save the final 16:9 WebP in `public/blog-art/<article-slug>.webp`, at least 1200 pixels wide and under 400 KB. The build generates the smaller thumbnail. The article template uses the same cover for the page, social cards, structured data and sitemap. Check the archive card and article on mobile at normal size. [Google Image SEO](https://developers.google.com/search/docs/appearance/google-images)

## Add an edition

Create one Markdown file per article in `content/blog/`. Use an existing article as the format reference. Its filename is the permanent public slug. Give it a unique title, summary, Paris publication date, audience, topic, `section` from `content/blog-topics.json`, a `guideNote` explaining which decision it helps make, one or two current mentor slugs, a task-specific CTA heading and an editable first-person discussion prompt. Link original sources next to claims. Match each mentor's actual expertise and tell readers what to bring into the conversation. The website renders the mentor invitation at the end.

Read the draft once as a skeptical maker. Remove generic advice, unsupported causal claims, invented proof, duplicate coverage and filler. Rewrite or choose a stronger topic if the draft fails. Check upcoming dates and the remote main branch again before committing. Preserve already assigned dates and slugs.

## Maintain the useful paths between articles

Apply all five practices on every edition, including when improving an existing article:

1. **Add contextual links.** Link at the sentence where another guide answers the reader's next question. Use a natural, descriptive anchor and a direct canonical root-relative path such as `/blog/<slug>`. Explain when a worked example uses a different platform or business model. Do not automatically link keywords, add reciprocal pairs without a reason, or meet a link-count quota.
2. **Revisit older articles.** Search published and queued posts for a useful path into the new answer. Review the exact source paragraph, destination and reader benefit before editing. Add a backlink when that paragraph has a genuine next step; leave unrelated articles alone. Existing `related` links and the archive do not replace this review. Keep original publication dates and slugs; set `updated` to the real Paris edit date for substantive changes to an already published post. Never put an update date before its release.
3. **Connect mentor introductions to guides.** Verify the one or two selected mentor slugs and their expertise. Public mentor introductions and `get_persona_context.fieldNotes` automatically show their released guides. Check the rendered mentor page; the article remains GimmeTheSauce editorial work, not a founder-authored post or endorsement.
4. **Offer help at the relevant decision.** Where useful, add one inline `/chat/<selected-mentor>` invitation after the reader has a concrete question or evidence to bring. Name the AI mentor and the task. The link prepares the article's editable, unsent draft and selected team. Keep the tailored final invitation. Check that ordinary navigation opens the right draft without sending, and that the link still has a real crawlable destination.
5. **Maintain problem-based topic guides.** Assign `section` and write a distinct `guideNote`. Review the topic's introduction and decision cards whenever coverage changes. A hub appears only after at least two distinct guides in that section are published. Do not create filler articles to unlock a hub or expose a thin category. The archive, article breadcrumbs and sitemap use the same active topics.

Run `npm run blog:links` for today's edition and `node scripts/audit-blog-links.mjs --date YYYY-MM-DD` for the new release date. The report separates incoming body links, related links and mentor routes; a zero contextual count is a review prompt, not proof of a globally orphaned page. Broken or noncanonical internal links fail the build. Review any weakly connected post and explicitly record why no appropriate backlink exists when leaving it alone.

The renderer withholds future article/topic hrefs, and the proxy protects their pages and covers until the Paris release date. A future inline link's words remain plain text, so the sentence must make sense on its own; do not announce an unpublished title, date or cover in it. Related cards, mentor introductions, topic cards, social metadata, public tool responses and the sitemap must contain released content only. Check both sides of a release boundary when changing these rules.

Use actual Search Console queries and downstream outcomes to prioritize improvements when data exists. A promising query can justify improving an existing answer, but a position or impression count alone cannot justify a new page. Useful internal links help navigation and discovery; neither links nor sitemap submission guarantee ranking or indexing. Inspiration: [Borja's internal-linking article](https://x.com/borjafat/status/2117962517016170502); technical requirements: [Google's link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable).

## Publish and confirm

Run `npm run blog:links` and `npm run build`, commit only reviewed changes and push directly to main. Dispatch `blog-edition.yml` on main and verify the production release and its search submission. If the knowledge release is deploying the same revision, let it finish and dispatch only the search check. Retry a superseded release from current main after checking intervening changes. The edition workflow uses the existing project-scoped deployment and search infrastructure, without running founder research or embeddings.

On publication day verify the article, canonical, mentor chat destination and its entry in the live sitemap. Submit the updated sitemap once per changed daily edition in the verified Google Search Console property and check the receipt. Google also periodically reads the registered sitemap. The search workflow sends changed URLs to Bing IndexNow every six hours and can be dispatched on demand. Check the returned status and that the submission checkpoint was saved. Search-engine receipt is distinct from eventual indexing.

## Reader questions to investigate

The November 3 maker-question batch is a private editorial lead list. The original post and the drafted promotional reply are different sources. Open the original before quoting or attributing anything. Reply counts can help find a conversation; they do not measure search demand or establish the cause of a product problem. Paraphrase the reader’s decision and verify the answer independently. Remove a lead once a published or queued guide covers it.

| Reader decision (paraphrased) | Useful angle and potential AI mentor | Lead to check |
| --- | --- | --- |
| Would someone pay for my vibe-coded app? | Design a small paid pilot that tests delivered value, reliability and support. Josh Mohrer. | [Maker discussion](https://x.com/samongaro_/status/2117319245075771434) |
| How do I get enough people in one place for a new social app to work? | Test local density and useful interactions before expanding the network. Nikita Bier. | [Maker discussion](https://x.com/solopribuilds/status/2116759801157824708) |
| My first customer came from Bing. What should I do next? | Trace the query, landing page and conversion; investigate whether the signal repeats. Ilias Ism or Tibo Maker. | [Maker discussion](https://x.com/Nick_333ch/status/2116990643310641184) |

The seven-trials-with-zero-revenue lead is already scheduled as `free-trials-no-paid-subscribers`. The guide uses illustrative outcomes and official billing documentation. A future writer should update it when there is new evidence instead of producing a second version.

The first-ten-users lead is scheduled for November 8 as `first-ten-users-no-marketing-budget`, with Jay Raavi's AI mentor. The original discussion could not be opened on November 4, so the article does not quote or attribute it. Its recruitment example and time budget are original, hypothetical work, informed by Paul Graham's essay and YC's published interview guidance. Check this guide before adding another first-user acquisition article.

## November 4 linking review

All four published articles now have a relevant incoming body link. The four queued guides have been reviewed too. The App Review rehearsal remains linked through its mentor introduction and the archive when released; the current articles do not naturally call for a review-account rehearsal, so no contextual backlink was forced. Revisit this when another release-operations article is added. The first topic hub is acquisition; activation and subscriptions unlock with their second published guides.

## November 5 edition review

The screenshot-rejection lead is covered by `app-store-screenshot-majority-check`, scheduled November 9 with the Apple App Review AI mentor. The original X post could not be opened, so it is not quoted or attributed. Apple’s current 2.3.3 help page explicitly describes a majority for each device set and localization. The article uses an original hypothetical four-image expense-app inventory, independently checked 2/4 and 3/4 arithmetic, and separate checks for purchase disclosure, fictional data and creative-asset placement. Official guideline, screenshot, asset-management and October 5 announcement pages were opened November 5. The obsolete upload-guide URL returned a not-found page; the article links the current asset-management guide.

The queued November 7 review-account guide now supplies a contextual incoming link after its reachability check; the November 9 article links back for an inaccessible featured function. Those two different reader decisions unlock the app-review topic guide on November 9. Its introduction and summary now cover both decisions. No forced link was added from unrelated live articles. The new cover is an original explanatory diagram: two of four app views versus three of four, with captioned limits. Upcoming dates remain November 6–9; no second article was added today.

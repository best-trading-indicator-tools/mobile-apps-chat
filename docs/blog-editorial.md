# GimmeTheSauce editorial desk

Publish one original guide per Paris calendar day. A second needs a separate reader problem and the same evidence standard. Aim to keep at least four future dates stocked. The website releases dated, deployed articles at midnight Europe/Paris without a nightly rebuild. The blog index, article route and registered sitemap use the same date check.

## Choose the work

Read recent and queued articles before choosing the next reader decision. Alternate app and SaaS coverage over the week. Draw leads from public primary sources, official product changes and the maintained mentor roster. Verify each factual claim against the source you link. Show a calculation, reproducible diagnostic, artifact, or decision a reader can use today. Mark invented examples as illustrative. Recheck the arithmetic, denominators, sample sizes and exceptions. Attribute only what the source actually says. Never expose chat histories, private developer analytics, credentials, or private founder research. Write in the editorial voice. A mentor CTA does not make that person the author.

## Search intent and illustrations

Apply [Tibo Maker’s buyer-question method](https://www.tmaker.io/blog/how-to-get-chatgpt-to-cite-your-website). Start from one question a maker would ask before taking action. Look at existing coverage, choose the format the question calls for, and put a usable answer in the opening summary. Use a comparison when the reader is choosing and a worked guide when they need a procedure. Check Search Console for real queries and impressions when available. Improve a relevant existing article before creating an overlapping page. Add up to two related slugs when they help the reader take the next step. Use original reporting, calculations and named primary sources to support the answer.

Create one original, topic-specific cover per article. Commission or generate an editorial still life in the existing visual style, or use an accurate original diagram when the mechanics matter more. Review the actual image. Describe the visible subject in `imageAlt` and explain its connection to the article in `imageCaption`. Save the final 16:9 WebP in `public/blog-art/<article-slug>.webp`, at least 1200 pixels wide and under 400 KB. The build generates the smaller thumbnail. The article template uses the same cover for the page, social cards, structured data and sitemap. Check the archive card and article on mobile at normal size. [Google Image SEO](https://developers.google.com/search/docs/appearance/google-images)

## Add an edition

Create one Markdown file per article in `content/blog/`. Use an existing article as the format reference. Its filename is the permanent public slug. Give it a unique title, summary, Paris publication date, audience, topic, one or two current mentor slugs, a task-specific CTA heading and an editable first-person discussion prompt. Link original sources next to claims. Match each mentor's actual expertise and tell readers what to bring into the conversation. The website renders the mentor invitation at the end.

Read the draft once as a skeptical maker. Remove generic advice, unsupported causal claims, invented proof, duplicate coverage and filler. Rewrite or choose a stronger topic if the draft fails. Check upcoming dates and the remote main branch again before committing. Preserve already assigned dates and slugs.

## Publish and confirm

Run `node scripts/build-blog.mjs` and `npm run build`, commit only reviewed blog changes and push directly to main. Dispatch `blog-edition.yml` on main and verify the production release and its search submission. If the knowledge release is deploying the same revision, let it finish and dispatch only the search check. Retry a superseded release from current main after checking intervening changes. The edition workflow uses the existing project-scoped deployment and search infrastructure, without running founder research or embeddings.

On publication day verify the article, canonical, mentor chat destination and its entry in the live sitemap. Submit the updated sitemap once per changed daily edition in the verified Google Search Console property and check the receipt. Google also periodically reads the registered sitemap. The search workflow sends changed URLs to Bing IndexNow every six hours and can be dispatched on demand. Check the returned status and that the submission checkpoint was saved. Search-engine receipt is distinct from eventual indexing.

## Reader questions to investigate

The November 3 maker-question batch is a private editorial lead list. The original post and the drafted promotional reply are different sources. Open the original before quoting or attributing anything. Reply counts can help find a conversation; they do not measure search demand or establish the cause of a product problem. Paraphrase the reader’s decision and verify the answer independently. Remove a lead once a published or queued guide covers it.

| Reader decision (paraphrased) | Useful angle and potential AI mentor | Lead to check |
| --- | --- | --- |
| Would someone pay for my vibe-coded app? | Design a small paid pilot that tests delivered value, reliability and support. Josh Mohrer. | [Maker discussion](https://x.com/samongaro_/status/2117319245075771434) |
| How do I get enough people in one place for a new social app to work? | Test local density and useful interactions before expanding the network. Nikita Bier. | [Maker discussion](https://x.com/solopribuilds/status/2116759801157824708) |
| Apple rejected my screenshots. What should I change? | Compare the actual rejection and assets against the relevant guideline; separate this from account-access issues. Apple Reviewer. | [Maker discussion](https://x.com/nuevo_tokyo/status/2116778150734815486) |
| My first customer came from Bing. What should I do next? | Trace the query, landing page and conversion; investigate whether the signal repeats. Ilias Ism or Tibo Maker. | [Maker discussion](https://x.com/Nick_333ch/status/2116990643310641184) |

The seven-trials-with-zero-revenue lead is already scheduled as `free-trials-no-paid-subscribers`. The guide uses illustrative outcomes and official billing documentation. A future writer should update it when there is new evidence instead of producing a second version.

The first-ten-users lead is scheduled for November 8 as `first-ten-users-no-marketing-budget`, with Jay Raavi's AI mentor. The original discussion could not be opened on November 4, so the article does not quote or attribute it. Its recruitment example and time budget are original, hypothetical work, informed by Paul Graham's essay and YC's published interview guidance. Check this guide before adding another first-user acquisition article.

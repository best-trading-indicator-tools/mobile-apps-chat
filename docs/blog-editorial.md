# GimmeTheSauce editorial desk

Publish one original guide per Paris calendar day. A second needs a separate reader problem and the same evidence standard. Aim to keep at least four future dates stocked. The website releases dated, deployed articles at midnight Europe/Paris without a nightly rebuild. The blog index, article route and registered sitemap use the same date check.

## Choose the work

Read recent and queued articles before choosing the next reader decision. Alternate app and SaaS coverage over the week. Draw leads from public primary sources, official product changes and the maintained mentor roster. Verify each factual claim against the source you link. Show a calculation, reproducible diagnostic, artifact, or decision a reader can use today. Mark invented examples as illustrative. Recheck the arithmetic, denominators, sample sizes and exceptions. Attribute only what the source actually says. Never expose chat histories, private developer analytics, credentials, or private founder research. Write in the editorial voice. A mentor CTA does not make that person the author.

## Add an edition

Create one Markdown file per article in `content/blog/`. Use an existing article as the format reference. Its filename is the permanent public slug. Give it a unique title, summary, Paris publication date, audience, topic, one or two current mentor slugs, a task-specific CTA heading and an editable first-person discussion prompt. Link original sources next to claims. Match each mentor's actual expertise and tell readers what to bring into the conversation. The website renders the mentor invitation at the end.

Read the draft once as a skeptical maker. Remove generic advice, unsupported causal claims, invented proof, duplicate coverage and filler. Rewrite or choose a stronger topic if the draft fails. Check upcoming dates and the remote main branch again before committing. Preserve already assigned dates and slugs.

## Publish and confirm

Run `node scripts/build-blog.mjs` and `npm run build`, commit only reviewed blog changes and push directly to main. Dispatch `blog-edition.yml` on main and verify the production release and its search submission. If the knowledge release is deploying the same revision, let it finish and dispatch only the search check. Retry a superseded release from current main after checking intervening changes. The edition workflow uses the existing project-scoped deployment and search infrastructure, without running founder research or embeddings.

On publication day verify the article, canonical, mentor chat destination and its entry in the live sitemap. Submit the updated sitemap once per changed daily edition in the verified Google Search Console property and check the receipt. Google also periodically reads the registered sitemap. The search workflow sends changed URLs to Bing IndexNow every six hours and can be dispatched on demand. Check the returned status and that the submission checkpoint was saved. Search-engine receipt is distinct from eventual indexing.

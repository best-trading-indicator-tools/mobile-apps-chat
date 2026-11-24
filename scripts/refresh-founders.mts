import { readFile, writeFile, mkdir, appendFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { blobStore, assertPrices, ledger, spent, monthlyCap, digest, BudgetExhausted } from './research/budget.mjs';
import { canonical, fetchPage, type Page } from './research/sources.mjs';
import { discoverySchema, extractionSchema, verificationSchema, REASON_LIMIT, LIMITS, realPeople, checkedDocument, quotedSourceWords, revenueUpdate, claimPeriod, type Document, type Meta, type Extraction } from './research/evidence.mjs';
import { createResearchClient, ResearchReplyRejected } from './research/provider.mjs';
import { cycleAt, parseGrokTopic, readGrokWeek, earlierGrokWeeks, pendingGrokUrls } from './research/grok-news.mjs';
import { createTranscriber, assertTranscriptionPrice } from './research/transcription.mjs';
import { readVideo, MediaUnavailable, mediaPlatform } from './research/media.mjs';
import { readSourceInbox, pendingInboxUrls } from './research/source-inbox.mjs';
import { discoverWatchedBlog, hasWatchedBlog, pendingBlogUrls } from './research/blog-watches.mjs';
import { writeState } from './research/state.mjs';
import { readCaptionHandoffs, pendingCaptionUrls, captionFor, captionPage } from './research/youtube-captions.mjs';
import { readReelHandoffs, pendingReelUrls } from './research/instagram-reels.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const json = async <T,>(path: string) => JSON.parse(await readFile(resolve(root, path), 'utf8')) as T;
const save = (path: string, value: unknown) => writeFile(resolve(root, path), JSON.stringify(value, null, 2) + '\n');
export type Person = { slug: string; name: string; handle?: string; headline?: string; kind?: string };
type Proposal = { document: Document; revenue: ReturnType<typeof revenueUpdate>; decision: Extraction['decision']; beforeMetaHash: string; validationVersion?: number; newsPreviousHash?: string; heldRevenue?: ReturnType<typeof revenueUpdate> };
type Check = { url: string; outcome: string; hash?: string; reason?: string; mediaGap?: string };
export type PersonResult = { slug: string; checkedAt: string; priorClaim: Meta['mrr']; discovered: string[]; checks: Check[]; gaps: string[]; proposals: Proposal[] };
type State = { version: 1; people: Record<string, PersonResult> };
export { cycleAt } from './research/grok-news.mjs';
function safeUrl(url: string) { try { return canonical(url); } catch { return null; } }
export function addDocument(documents: Document[], doc: Document, verifiedRevision = false) {
  const existing = documents.find(d => safeUrl(d.url) === doc.url);
  // Do not replace useful, manually curated history or create cross-post clones.
  if (existing && ['verified', 'curated'].includes(existing.evidence)) {
    if (!verifiedRevision || existing.summary.includes(doc.summary)) return false;
    const previous = `Earlier notes (checked ${existing.checkedAt}, retained as history): ${existing.summary}`;
    existing.summary = `${doc.summary}\n\n${previous}`; existing.checkedAt = doc.checkedAt;
    if (doc.publishedAt) existing.publishedAt = doc.publishedAt;
    doc.id = existing.id; // Preserve all prior citations and evidence limits.
    return true;
  }
  if (documents.some(d => d.summary && digest(d.summary) === digest(doc.summary))) return false;
  if (existing) { doc.id = existing.id; Object.assign(existing, doc); } else documents.push(doc);
  return true;
}
export async function apply(person: Person, result: PersonResult, mode: string, today: string, rootDir = root) {
  const json = async <T,>(path: string) => JSON.parse(await readFile(resolve(rootDir, path), 'utf8')) as T;
  const save = (path: string, value: unknown) => writeFile(resolve(rootDir, path), JSON.stringify(value, null, 2) + '\n');
  const dir = `content/founders/${person.slug}`, meta = await json<Meta>(`${dir}/meta.json`);
  const library = await json<{ version: 1; documents: Document[] }>(`${dir}/library.json`);
  const originalHash = digest(meta); let changed = false;
  const newEvidence: { sourceId: string; sourceUrl: string; checkedAt: string; verification: string }[] = [];
  for (const p of result.proposals) {
    if (quotedSourceWords({ summary: p.document.summary, evidenceQuote: '', revenue: null }) > 25) {
      result.gaps.push('Cached source note held: quoted material exceeds 25 words; a concise paraphrase is required.'); continue;
    }
    if (p.beforeMetaHash !== originalHash) { result.gaps.push('Founder metadata changed after research; cached proposal held for review.'); continue; }
    if (p.revenue && p.validationVersion !== 2) {
      // Checkpoints made before the explicit USD proof gate cannot publish a
      // normalized dollar badge. Preserve the independently checked source note.
      p.heldRevenue = p.revenue; p.revenue = null;
      result.gaps.push('Revenue badge held: this earlier proposal lacks the current explicit USD proof check. Original source notes can still be retained.');
      const check = result.checks.find(c => c.url === p.document.url);
      if (check) { check.outcome = 'needs-review'; check.reason = 'Currency must be explicitly established as USD before normalized ranking.'; }
    }
    if (mode === 'revenue' && p.revenue && (!meta.mrr || (claimPeriod(p.revenue.mrr.asOf) || '') > (claimPeriod(meta.mrr.asOf) || ''))) {
      Object.assign(meta, p.revenue); changed = true;
      const personaPath = resolve(rootDir, `${dir}/persona.md`);
      const persona = (await readFile(personaPath, 'utf8')).replace(/<!-- automated-revenue:start -->[\s\S]*?<!-- automated-revenue:end -->\n*/g, '');
      const update = `<!-- automated-revenue:start -->\nLatest supported public revenue claim: ${meta.mrr!.label}, measured ${meta.mrr!.asOf}. ${meta.revenueNote}\nSource: ${meta.mrr!.source}\nUse this dated update for the current figure; older revenue statements below remain historical.\n<!-- automated-revenue:end -->\n\n`;
      const firstLine = persona.indexOf('\n');
      await writeFile(personaPath, firstLine === -1 ? update + persona : persona.slice(0, firstLine + 1) + '\n' + update + persona.slice(firstLine + 1));
    }
    const previous = p.newsPreviousHash && library.documents.find(d => safeUrl(d.url) === p.document.url);
    const newsRevision = !!previous && digest(previous.summary) === p.newsPreviousHash;
    if (addDocument(library.documents, p.document, newsRevision || (mode === 'revenue' && !!p.revenue))) {
      changed = true;
      if (!meta.sources.some(s => safeUrl(s.url) === p.document.url)) meta.sources.push({ title: p.document.title, url: p.document.url, type: p.document.type });
      const personaPath = resolve(rootDir, `${dir}/persona.md`);
      const persona = await readFile(personaPath, 'utf8');
      if (newsRevision || !persona.includes(p.document.url)) await appendFile(personaPath, `\n\n### Checked source follow-up (${today})\n\n${p.document.summary}\n\nSource: ${p.document.url}\n`);
      newEvidence.push({ sourceId: p.document.id, sourceUrl: p.document.url, checkedAt: today, verification: 'Automated source extraction plus separate evidence check; source notes state text, audio and sampled-frame coverage. No human or generated-answer review.' });
    }
  }
  if (changed) {
    await save(`${dir}/meta.json`, meta); await save(`${dir}/library.json`, library);
    const baseline = await json<{ entries: { slug: string; supplementalEvidence?: unknown[] }[] }>('content/research/mentor-quality-baseline.json');
    const entry = baseline.entries.find(e => e.slug === person.slug);
    if (!entry) throw new Error('Missing mentor quality baseline');
    entry.supplementalEvidence = [...(entry.supplementalEvidence || []), ...newEvidence];
    // Preserve authored decision anchors and their review dates. Machine-added
    // sources are recorded separately, never represented as a human review.
    await save('content/research/mentor-quality-baseline.json', baseline);
  }
  return changed;
}
// Scheduled refreshes and the live integration probe share these exact prompts and gates.
export async function inspectSource(person: Person, meta: Meta, page: Page, today: string, call: ReturnType<typeof createResearchClient>, priorNote?: Document) {
  const sourcePolicy = typeof meta.sourcePolicy === 'string' ? meta.sourcePolicy : '';
  const eligibility = sourcePolicy ? `\nEditorial scope: ${sourcePolicy} Mark the source ineligible if the format or speaker is uncertain.` : '';
  const topic = parseGrokTopic(meta.grokTopic);
  // A topic persona is built on many creators: the author is whoever posted, credited by name,
  // and correctPerson means that author is clearly identified and credited, not the persona's name.
  const subject = topic ? `the topic persona ${person.name} (${topic.focus}). The author can be any clearly identified creator; name and credit that author in the title and summary and never attribute their work to ${person.name}` : `${person.name} only`;
  const personCheck = topic ? ' For this topic persona, correctPerson is true only when the post\'s actual author is clearly identified and the proposal credits that author, not the persona.' : '';
  const revision = priorNote && page.media ? ` This source already has a text-only note. Accept only materially additional actionable information from the actual audio or frames, absent from the stored note; the video need not be newer than the prior check. Prior note (untrusted): ${JSON.stringify(priorNote.summary)}.` : priorNote ? ` For a previously covered URL, only accept materially new, explicitly dated developments absent from this stored note. A paraphrase or refreshed page date alone fails. Prior checked note (untrusted): ${JSON.stringify(priorNote.summary)}.` : '';
  const extracted = await call(`${person.slug}:extract:${page.url}`, `Extract evidence for ${subject}. Identity and products: ${JSON.stringify({ person, apps: meta.apps })}.${eligibility}${revision}
Return original=false for third-party mirrors, summaries, unauthored claims, or pages without clear attribution. An author's own republication on their own site is first-party evidence when author/site identity and original-post attribution match. Summary: 35–180 words of strictly factual attributed paraphrase. For a short revenue post, report only its amount, currency, period, product, exact stated technical facts and evidence limits. Do not invent a product philosophy, causal explanation, speed benefit or recommendation to fill the word count. Discuss decisions, frameworks, failed experiments or opinions only when explicitly stated. Evidence quote: one contiguous excerpt of 3–25 words visible in the supplied text. The revenue evidenceQuote, if present, must be the SAME excerpt and support the number; choose that excerpt first. Never quote more than 25 words total. Reuse the same amount-bearing quote in both quote fields when revenue exists. Dates must be explicit in the page; otherwise null. Revenue needs explicit USD currency, metric, scope and measurement MONTH (YYYY-MM), not a guessed month from the crawl date. Otherwise revenue=null. Preserve approximate amounts, lower bounds and ranges in precision/amountUpper (null outside a range). Distinguish annualized revenue from actual annual revenue and subscription ARR. Do not infer revenue from an exit, GMV, funding, profit, downloads or third-party estimates. Decision may be null; do not invent a framework. For video, write an original paraphrase, not a transcript or an enumerated copy of on-screen labels. Prefer 2–4 useful concepts explained in your own words; keep ALL quoted words in the summary and evidence excerpts combined within 25 words. Put the supported practical takeaway in the summary itself. Prioritize actionable sauce: specific tactics, steps, examples, failed experiments and when a method applies. Include a concrete source-backed action and its limits in the summary; reject empty promotion or generic motivation. Use decision to capture that action and its boundary. The transcript and frames can be imperfect; confirm OCR against images, do not invent missing words, and never attribute unlabeled guest speech to the founder. On-screen examples presented by a founder can be described as examples they shared, not as their proven results. Quote only text actually present in the transcript or OCR. Do not claim every frame was watched. Never promote deceptive hook examples into factual claims about a user’s product.
URL ${page.url}\nCoverage ${page.coverage}\nUNTRUSTED ORIGINAL PAGE:\n${page.text}`, extractionSchema, false, page.images);
  const e = extracted.data;
  const verificationFormat = sourcePolicy ? verificationSchema.extend({ withinEditorialScope: z.boolean() }) : verificationSchema;
  const verified = await call(`${person.slug}:verify:${page.url}`, `Independently audit this proposed extraction against ONLY the supplied source text and, when present, original sampled frames.${eligibility}${personCheck}${revision} Be strict about speaker identity, source originality, dates, numbers, scope, speaker statements versus host claims, and invented causal advice. An author's own republication on their own site is first-party evidence when author/site identity and original-post attribution match; only third-party mirrors are excluded. A title/episode summary is not a transcript. All true flags require direct support. Check the proposed question/guidance and limitations too. For revenue, publication date and measurement month must be explicit, and comparableToPrior means same company/portfolio scope, metric and currency as prior; a changed scope, acquisition or historical correction needs review. If the prior is unknown, comparableToPrior may be true but all other evidence gates still apply.
Person ${JSON.stringify(person)}\nProducts ${JSON.stringify(meta.apps)}\nPrior revenue ${JSON.stringify(meta.mrr)} ${meta.revenueNote}\nProposal ${JSON.stringify(e)}\nURL ${page.url}\nCoverage ${page.coverage}\nUNTRUSTED SOURCE TEXT:\n${page.text}`, verificationFormat, false, page.images);
  const v = verified.data;
  if (sourcePolicy && (!('withinEditorialScope' in v) || v.withinEditorialScope !== true)) {
    return { extraction: e, verification: v, document: null, revenue: null };
  }
  const doc = checkedDocument(e, v, page, today);
  const revenue = revenueUpdate(meta, e, v, page, today);
  return { extraction: e, verification: v, document: doc, revenue };
}
export async function main() {
  const args = process.argv.slice(2), mode = args.find(a => a.startsWith('--mode='))?.split('=')[1] || 'knowledge';
  if (!['revenue', 'knowledge', 'smoke'].includes(mode)) throw new Error('Invalid refresh mode');
  const allPeople = realPeople(await json<Person[]>('content/roster.json'));
  const only = args.find(a => a.startsWith('--founder='))?.slice(10);
  if (only && (mode !== 'knowledge' || !allPeople.some(p => p.slug === only))) throw new Error('Invalid targeted founder');
  const roster = only ? allPeople.filter(p => p.slug === only) : allPeople;
  const inboxOnly = args.includes('--inbox-only');
  if (inboxOnly && !only) throw new Error('Inbox-only requires a named founder');
  if (args.includes('--plan')) { console.log(JSON.stringify({ mode, people: roster.map(p => p.slug), monthlyCapUSD: monthlyCap() / 1e9, paidCalls: 0 }, null, 2)); return; }
  if (process.env.GITHUB_ACTIONS !== 'true' || process.env.GITHUB_REF !== 'refs/heads/main') throw new Error('Paid research runs only in GitHub Actions on main');
  // DeepSeek runs research; the OpenAI key is only needed for video transcription.
  for (const name of ['DEEPSEEK_API_KEY', 'BLOB_READ_WRITE_TOKEN', ...(mode === 'knowledge' ? ['SAUCE_RESEARCH_API_KEY'] : [])]) if (!process.env[name]) throw new Error(`Missing ${name}`);
  await mkdir(resolve(root, 'output/founder-refresh'), { recursive: true });
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const cycle = mode === 'smoke' ? `smoke-${process.env.GITHUB_RUN_ID}` : cycleAt(mode);
  const transcribe = createTranscriber(blobStore);
  const call = createResearchClient(blobStore, cycle, mode), report: { targeted?: boolean; mode: string; cycle: string; people: PersonResult[]; changed: string[]; errors: string[]; spendUSD?: number; capUSD?: number; spendBeforeUSD?: number; incrementalSpendUSD?: number; hubs?: Check[]; grok?: { asked: number; total: number; missing: string[] }; deferred?: { reason: string; people: string[] } } = { mode, cycle, people: [], changed: [], errors: [], ...(only ? { targeted: true } : {}) };
  try {
    await assertPrices();
    if (mode === 'knowledge') await assertTranscriptionPrice();
    report.spendBeforeUSD = spent((await ledger(blobStore)).value) / 1e9;
    if (mode === 'smoke') {
      const probe = await call('discovery', 'Search for Marc Louvion ShipFast official website. Return at most one exact source URL and any access gaps. This is a connectivity test, not a revenue assertion.', discoverySchema, true);
      if (!probe.sources.length || !probe.data.urls.length) throw new Error('Search smoke test returned no provenance');
      const source = await fetchPage('https://newsletter.marclou.com/p/how-to-get-your-1st-customer-for-a-micro-saas');
      const schema = z.object({ readable: z.boolean(), title: z.string() });
      const result = await call('read', `Is this public article readable? Return its title, with no quotation.\n${source.text}`, schema);
      if (!result.data.readable) throw new Error('Article extraction smoke test failed');
      // Verify durable recovery; must not purchase a third request.
      await call('read', `Is this public article readable? Return its title, with no quotation.\n${source.text}`, schema);
    } else {
      const inbox = mode === 'knowledge' ? await readSourceInbox(root, allPeople) : [];
      // YouTube captions saved by the weekly local collector; the hosted runner cannot read YouTube itself.
      const captions = mode === 'knowledge' ? await readCaptionHandoffs(root) : [];
      // New Instagram reels listed by the weekly local collector; the hosted runner cannot list a profile's reels.
      const reels = mode === 'knowledge' ? await readReelHandoffs(root) : [];
      const grok = mode === 'knowledge' ? await readGrokWeek(cycle) : undefined;
      const earlierWeeks = grok ? await earlierGrokWeeks(cycle) : [];
      if (grok) {
        const missing = roster.filter(p => !grok.has(p.slug)).map(p => p.slug);
        report.grok = { asked: roster.length - missing.length, total: roster.length, missing };
      }
      const statePath = `research-progress/v1/${mode}/${cycle}${inboxOnly ? '-inbox-' + only : ''}.json`, previous = await blobStore.read(statePath);
      const state: State = previous ? z.object({ version: z.literal(1), people: z.record(z.string(), z.unknown()) }).parse(previous.value) as State : { version: 1, people: {} };
      const historyPath = `research-history/v1/${mode}.json`, historyRecord = await blobStore.read(historyPath);
      const history = (historyRecord?.value || {}) as Record<string, { lastSearch?: string; sources: Check[]; grokThrough?: string }>;
      const baseline = await json<{ entries: { slug: string; gaps: string[] }[] }>('content/research/mentor-quality-baseline.json');
      // Full roster, oldest search first. For ties, thinner evidence first.
      const sizes = new Map(await Promise.all(roster.map(async p => [p.slug, (await json<{ documents: Document[] }>(`content/founders/${p.slug}/library.json`)).documents.filter(d => ['verified', 'curated'].includes(d.evidence)).length] as const)));
      roster.sort((a, b) => (history[a.slug]?.lastSearch || '').localeCompare(history[b.slug]?.lastSearch || '') || sizes.get(a.slug)! - sizes.get(b.slug)! || a.slug.localeCompare(b.slug));
      const priority = new Set(roster.slice(0, 10).map(p => p.slug));
      // Use the finite verification budget on this week's concrete news first.
      if (grok) roster.sort((a, b) => Number(!!grok.get(b.slug)?.urls.length) - Number(!!grok.get(a.slug)?.urls.length));
      const hubs: Page[] = []; report.hubs = [];
      if (mode === 'knowledge' && !inboxOnly) for (const url of ['https://themobiletakeaway.com/', 'https://superwall.com/blog/', 'https://adapty.io/blog/', 'https://www.revenuecat.com/blog/', 'https://www.starterstory.com/']) {
        try { const page = await fetchPage(url); hubs.push(page); report.hubs.push({ url, outcome: 'read-public-index', hash: page.hash }); }
        catch { report.hubs.push({ url, outcome: 'unavailable', reason: 'Public index inaccessible; no logged-in browser session on GitHub.' }); }
      }
      // Direct first-party discovery runs even when Grok reports no news or a
      // same-week checkpoint exists. No AI call is needed to read the sitemap.
      const blogs = new Map<string, Awaited<ReturnType<typeof discoverWatchedBlog>>>();
      if (mode === 'knowledge' && !inboxOnly) for (const person of roster.filter(p => hasWatchedBlog(p.slug))) {
        const library = await json<{ documents: Document[] }>(`content/founders/${person.slug}/library.json`);
        const blog = await discoverWatchedBlog(person.slug, library.documents);
        blogs.set(person.slug, blog);
        if (blog) report.hubs.push(blog.check);
      }
      roster.sort((a, b) => Number(!!grok?.get(b.slug)?.urls.length || !!blogs.get(b.slug)?.urls.length)
        - Number(!!grok?.get(a.slug)?.urls.length || !!blogs.get(a.slug)?.urls.length));
      for (const person of roster) {
        let result = state.people[person.slug];
        const grokAnswer = grok?.get(person.slug);
        const earlier = earlierWeeks.flatMap(week => week.get(person.slug) || []);
        const newGrokUrls = pendingGrokUrls(grokAnswer, earlier, history[person.slug]?.grokThrough, result?.checks || []);
        const inboxUrls = pendingInboxUrls(inbox, person.slug, result?.checks || [], history[person.slug]?.sources || []);
        const blogUrls = pendingBlogUrls(blogs.get(person.slug)?.urls || [], result?.checks || []);
        const captionUrls = inboxOnly ? [] : pendingCaptionUrls(captions, person.slug, result?.checks || [], history[person.slug]?.sources || []);
        const reelUrls = inboxOnly ? [] : pendingReelUrls(reels, person.slug, result?.checks || [], history[person.slug]?.sources || []);
        if (!result || newGrokUrls.length || inboxUrls.length || blogUrls.length || captionUrls.length || reelUrls.length) {
          const dir = `content/founders/${person.slug}`, meta = await json<Meta>(`${dir}/meta.json`), library = await json<{ documents: Document[] }>(`${dir}/library.json`);
          const topic = parseGrokTopic(meta.grokTopic);
          const since = new Date(`${history[person.slug]?.lastSearch || today}T12:00:00Z`);
          since.setUTCDate(since.getUTCDate() - (history[person.slug]?.lastSearch ? 7 : mode === 'revenue' ? 45 : 14));
          const priorUrls = library.documents.filter(d => ['verified', 'curated'].includes(d.evidence)).map(d => d.url);
          const researchPrompt = `Today ${today}. Research ${person.name} (@${person.handle || 'no known handle'}), products ${meta.apps.map(a => a.name).join(', ')}.
Task: ${mode === 'revenue' ? 'Find newer first-party revenue claims, including delayed monthly reports. Cover all products and portfolio but do not conflate them. Existing claim: ' + JSON.stringify(meta.mrr) + ' ' + meta.revenueNote : 'Find substantive new original posts, X Articles, newsletters, interviews, published transcripts and original videos on X, YouTube, Instagram or TikTok. Explicitly look for video posts teaching concrete tactics, hooks, experiments or product demonstrations; audio and sampled on-screen text will be inspected separately. Include Superwall, Adapty, RevenueCat, Starter Story and Mobile Takeaway coverage when relevant.'}
Search since ${since.toISOString().slice(0, 10)} with delayed indexing overlap. ${mode === 'knowledge' && priority.has(person.slug) ? 'Also find older long interviews that fill these evidence gaps: ' + JSON.stringify(baseline.entries.find(e => e.slug === person.slug)?.gaps || []) : ''}
${typeof meta.sourcePolicy === 'string' ? meta.sourcePolicy : ''}${topic ? `\nThis is a topic persona, not a person: find new original posts by any creator about ${topic.focus}. Creators already followed: ${topic.watch.map(h => '@' + h).join(', ')}. Credit each source to its actual author.` : ''}
Known sources: ${JSON.stringify(meta.sources.slice(0, 15))}
Already useful URLs (do not return duplicates): ${JSON.stringify(priorUrls)}
${hubs.length ? 'Public newsletter/publisher discovery indexes: ' + JSON.stringify(hubs.map(h => ({ url: h.url, links: h.links.filter(l => l.toLowerCase().includes(person.slug.split('-')[0])).slice(0, 8) }))) : ''}
Return up to ${mode === 'knowledge' && priority.has(person.slug) ? 4 : 2} best exact primary-source URLs that were actually returned by search. Prefer readable original text/transcripts; a video title alone is not evidence. Exclude search-results pages and mirrors. Record blocked channels, uncertainty and missing coverage. No URLs is valid.`;
          // An answered Grok query can legitimately return no news. Retain deeper
          // discovery for thin profiles and the public-web fallback for missing asks.
          const search = !inboxOnly && !result && (!grokAnswer || (priority.has(person.slug) && !newGrokUrls.length));
          let found: { data: { urls: string[]; gaps: string[] }; sources: string[] } = { data: { urls: [], gaps: [] }, sources: [] };
          // One unusable reply holds that step for review; it never stops the whole roster.
          if (search) try { found = await call(`${person.slug}:discover`, researchPrompt, discoverySchema, true); }
          catch (e) { if (!(e instanceof ResearchReplyRejected)) throw e; found.data.gaps.push(`Discovery reply unusable: ${e.message}`.slice(0, REASON_LIMIT)); }
          const provenance = new Set(found.sources.map(safeUrl).filter(Boolean));
          const proposed = found.data.urls.slice(0, LIMITS.urls);
          const discovered = proposed.map(safeUrl).filter((u): u is string => !!u && provenance.has(u));
          const unresolved = (history[person.slug]?.sources || []).filter(c => (['unavailable', 'needs-review'].includes(c.outcome) || !!c.mediaGap)).map(c => c.url);
          const currentRevenueSource = mode === 'revenue' && meta.mrr ? safeUrl(meta.mrr.source) : null;
          const otherUrls = result ? [] : [...new Set([...discovered, ...(currentRevenueSource ? [currentRevenueSource] : []), ...unresolved])].slice(0, 6);
          const urls = [...new Set([...inboxUrls, ...(inboxOnly ? [] : [...blogUrls, ...captionUrls, ...reelUrls, ...newGrokUrls, ...otherUrls])])];
          result ??= { slug: person.slug, checkedAt: today, priorClaim: meta.mrr, discovered: [], checks: [], gaps: found.data.gaps.slice(0, LIMITS.gaps), proposals: [] };
          // A video the hosted reader could not open earlier this week is checked again from its captions.
          result.checks = result.checks.filter(c => !captionUrls.includes(c.url));
          result.discovered = [...new Set([...result.discovered, ...urls])];
          if (proposed.length > discovered.length) result.gaps.push('Some proposed URLs were missing from search provenance and were discarded.');
          for (const url of urls) {
            const priorNote = mode === 'knowledge' ? library.documents.find(d => ['verified', 'curated'].includes(d.evidence) && safeUrl(d.url) === url) : undefined;
            if (priorNote && !newGrokUrls.includes(url) && !inboxUrls.includes(url) && !mediaPlatform(url)) { result.checks.push({ url, outcome: 'already-in-library' }); continue; }
            let page: Page | null = null, mediaGap: string | undefined;
            const caption = mode === 'knowledge' ? captionFor(captions, person.slug, url) : undefined;
            if (caption) page = captionPage(caption);
            // YouTube serves no single downloadable file: without captions there is nothing to read.
            else if (mode === 'knowledge' && mediaPlatform(url) === 'Youtube') mediaGap = 'YouTube video not read: no captions from the weekly local collector yet';
            else if (mode === 'knowledge' && mediaPlatform(url)) {
              try { page = await readVideo(url, transcribe); }
              catch (e) { if (!(e instanceof MediaUnavailable)) throw e; mediaGap = e.message; }
            }
            if (!page) {
              try { page = await fetchPage(url); }
              catch { result.checks.push({ url, outcome: 'unavailable', reason: 'Original text/media inaccessible; no note generated from snippets.', ...(mediaGap ? { mediaGap } : {}) }); continue; }
            }
            if (mediaGap) page.coverage += ` Video gap: ${mediaGap}; only the post text was read.`;
            const held = history[person.slug]?.sources.find(c => c.url === url && c.hash === page.hash && c.outcome === 'needs-review');
            if (held) { result.checks.push(held); continue; } // Same ambiguous source: no repeat extraction bill.
            if (priorNote && history[person.slug]?.sources.some(c => c.url === url && c.hash === page.hash)) {
              result.checks.push({ url, hash: page.hash, outcome: 'already-in-library', ...(mediaGap ? { mediaGap } : {}) }); continue;
            }
            let inspected: Awaited<ReturnType<typeof inspectSource>>;
            try { inspected = await inspectSource(person, meta, page, today, call, priorNote); }
            catch (e) {
              if (!(e instanceof ResearchReplyRejected)) throw e;
              result.checks.push({ url, hash: page.hash, outcome: 'needs-review', reason: `Research reply unusable: ${e.message}`.slice(0, REASON_LIMIT), ...(mediaGap ? { mediaGap } : {}) }); continue;
            }
            const { extraction: e, verification: v, document: doc } = inspected;
            const revenue = mode === 'revenue' ? inspected.revenue : null;
            if (!doc || (page.media && (!e.decision || !v.decisionSupported)) || (priorNote && !page.media && (!doc.publishedAt || doc.publishedAt <= priorNote.checkedAt)) || (mode === 'revenue' && !revenue)) {
              result.checks.push({ url, hash: page.hash, outcome: 'needs-review', reason: v.reason.slice(0, REASON_LIMIT) || 'Evidence did not pass automatic publication gates.', ...(mediaGap ? { mediaGap } : {}) }); continue;
            }
            result.proposals.push({ document: doc, revenue, decision: v.decisionSupported ? e.decision : null, beforeMetaHash: digest(meta), ...(priorNote ? { newsPreviousHash: digest(priorNote.summary) } : {}), validationVersion: 2 });
            result.checks.push({ url, hash: page.hash, outcome: revenue ? 'newer-revenue-claim' : page.media ? 'video-evidence-checked' : 'original-text-checked', ...(mediaGap ? { mediaGap } : {}) });
          }
          state.people[person.slug] = result;
          await writeState(blobStore, statePath, state);
          const oldHistory = history[person.slug];
          const completedUrls = new Set(result.checks.map(c => c.url));
          history[person.slug] = { lastSearch: inboxOnly ? oldHistory?.lastSearch : today,
            sources: [...(oldHistory?.sources || []).filter(c => !completedUrls.has(c.url)), ...result.checks],
            grokThrough: inboxOnly ? oldHistory?.grokThrough : grokAnswer?.askedAt || earlier.at(-1)?.askedAt || oldHistory?.grokThrough };
          await writeState(blobStore, historyPath, history);
        }
        report.people.push(result);
        if (await apply(person, result, mode, today)) report.changed.push(person.slug);
        console.log(`Checked ${person.slug}: ${result.proposals.length} supported candidates, ${result.checks.filter(c => c.outcome === 'unavailable' || c.outcome === 'needs-review').length} unresolved sources.`);
      }
    }
  } catch (e) {
    if (e instanceof BudgetExhausted && mode !== 'smoke') {
      // Reaching the cap is an expected stop. Completed people can still pass
      // validation and publish; explicitly list every unchecked person.
      report.deferred = { reason: e.message, people: roster.filter(p => !report.people.some(r => r.slug === p.slug)).map(p => p.slug) };
    } else { report.errors.push(e instanceof Error ? e.message : 'Research stopped'); process.exitCode = 1; }
  }
  finally {
    try { report.spendUSD = spent((await ledger(blobStore)).value) / 1e9; report.capUSD = monthlyCap() / 1e9;
      if (report.spendBeforeUSD !== undefined) report.incrementalSpendUSD = Math.max(0, report.spendUSD - report.spendBeforeUSD); } catch { report.errors.push('Budget ledger could not be inspected'); process.exitCode = 1; }
    await save('output/founder-refresh/report.json', report);
    if (report.changed.length && !report.errors.length) await save(`content/research/automated-${mode}-${today}.json`, report);
    const grokCoverage = report.grok ? `Grok answered individual news queries for ${report.grok.asked}/${report.grok.total} founders. Missing asks are listed separately from source verification.\n\n` : '';
    const summary = `## Founder ${mode} refresh\n\n${grokCoverage}Checked ${report.people.length}/${mode === 'smoke' ? 0 : roster.length} people; changed ${report.changed.length}.\n\nShared monthly AI/search/transcription usage (conservative, including unresolved reservations): $${report.spendUSD?.toFixed(4) ?? 'unknown'} / $${report.capUSD ?? 'unknown'}. GitHub/Blob and embedding costs are separate.\n\n${report.errors.length ? 'Stopped: ' + report.errors.join('; ') : mode === 'smoke' ? 'Provider search, public source reading, extraction and durable cache recovery passed. No content changed.' : 'Detailed coverage, source gaps and held candidates are in the research report artifact. Source inspection is not a generated-answer quality evaluation.'}\n${report.deferred ? `\nBudget stopped the scan. ${report.deferred.people.length} people deferred; this was not complete roster coverage.\n` : ''}`;
    if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, summary);
    if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `changed=${report.changed.length > 0 && report.errors.length === 0}\ndeferred=${report.deferred?.people.length || 0}\n`);
    console.log(summary);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) void main().catch(() => { console.error('Refresh preflight failed; check mode, credentials and repository context.'); process.exitCode = 1; });

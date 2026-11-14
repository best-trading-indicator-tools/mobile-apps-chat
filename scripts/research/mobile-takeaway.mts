// Parses The Mobile Takeaway daily issues (themobiletakeaway.com/i/<date>-the-mobile-takeaway)
// into shared knowledge notes. Deterministic: no model, search or paid call.
// Issue text is a third-party newsletter summary, so every note is `curated`
// and states that the linked video, episode or article was not reviewed.
import * as cheerio from 'cheerio';
import type { AnyNode } from 'domhandler';

export const PUBLISHER = 'The Mobile Takeaway';
export const SITE = 'https://themobiletakeaway.com';
export const ARCHIVE_URL = `${SITE}/archive`;
export const ISSUE_PATTERN = /^https:\/\/themobiletakeaway\.com\/i\/(\d{4}-\d{2}-\d{2})-the-mobile-takeaway$/;
/** activationScope for dated platform/business news: only offered for news-style questions. */
export const NEWS_SCOPE = 'app-platform-news';

export type NewsItem = { section: string; headline: string; source: string; url?: string; summary: string };
export type MediaItem = { kind: 'video' | 'podcast'; platform: string; duration?: string; channel: string; title: string; url: string;
  keyTakeaway?: string; bullets: string[]; whyItMatters?: string; worthIt?: string; description?: string };
export type ParsedIssue = { date: string; url: string; subject: string; intro: string; news: NewsItem[]; media: MediaItem[] };

export type DailyNote = {
  id: string; title: string; author: string; url: string; type: 'x' | 'youtube' | 'article'; evidence: 'curated';
  publishedAt: string; checkedAt: string; topics: string[]; activationTopics: string[]; activationScope?: typeof NEWS_SCOPE;
  summary: string; coverage: string; application: string; limits: string; visuals: never[];
  issueUrl: string; section: string;
};

const clean = (text: string) => text.replace(/\s+/g, ' ').trim();

export function issueLinks(archiveHtml: string): string[] {
  const $ = cheerio.load(archiveHtml);
  const links = new Set<string>();
  $('a[href]').each((_, a) => {
    const href = new URL($(a).attr('href')!, SITE).href.replace(/\/$/, '');
    if (ISSUE_PATTERN.test(href)) links.add(href);
  });
  return [...links].sort();
}

/** Drop tracking parameters so the same original article keeps one URL. */
export function canonicalUrl(href: string): string {
  const url = new URL(href);
  for (const key of [...url.searchParams.keys()]) if (/^(utm_|ref$|ref_src$|source$|fbclid$|gclid$)/i.test(key)) url.searchParams.delete(key);
  url.hash = '';
  return url.href;
}

const ownText = ($: cheerio.CheerioAPI, element: cheerio.Cheerio<AnyNode>) => clean(element.clone().children('div, table').remove().end().text());

function mediaUrl($: cheerio.CheerioAPI, card: cheerio.Cheerio<AnyNode>, titleLink?: string) {
  if (titleLink) return titleLink;
  const action = card.find('a[href^="http"]').filter((_, a) => /watch|listen|episode/i.test($(a).text())).first().attr('href');
  if (action) return action;
  const any = card.find('a[href^="http"]').filter((_, a) => !/themobiletakeaway\.com/.test($(a).attr('href')!)).first().attr('href');
  if (any) return any;
  const id = /img\.youtube\.com\/vi\/([\w-]{6,})\//.exec(card.find('img[src]').first().attr('src') || '')?.[1];
  return id ? `https://www.youtube.com/watch?v=${id}` : undefined;
}

/** Video and podcast cards: three layouts since August 2026, all with a bordered card. */
function parseMediaCard($: cheerio.CheerioAPI, card: cheerio.Cheerio<AnyNode>): MediaItem | undefined {
  const header = card.children('table').first();
  const titleDiv = header.find('div[style*="font-weight:700"]').last();
  const title = clean(titleDiv.text());
  const url = mediaUrl($, card, titleDiv.find('a[href^="http"]').first().attr('href'));
  if (!title || !url) return undefined;
  const spans = header.find('span').map((_, span) => clean($(span).text())).get().filter(Boolean);
  const badge = spans[0] || '';
  const duration = spans.find(text => /^·?\s*\d+\s*(?:min|h)/i.test(text))?.replace(/^·\s*/, '');
  const channel = clean(header.find('div[style*="margin-top:5px"]').first().text())
    || spans.slice(1).find(text => text !== duration && !/^·/.test(text)) || '';
  const item: MediaItem = { kind: /podcast/i.test(badge) ? 'podcast' : 'video', platform: clean(badge.replace(/^[^\p{L}]+/u, '')) || 'Video',
    ...(duration ? { duration } : {}), channel, title, url: canonicalUrl(url), bullets: [] };
  const extra: string[] = [];
  const body = card.clone();
  body.children('table').first().remove();
  body.find('div').each((_, div) => {
    const text = ownText($, $(div));
    if (!text || /→\s*$/.test(text) || text === 'themobiletakeaway.com') return;
    if (/^Key takeaway:/i.test(text)) item.keyTakeaway = clean(text.replace(/^Key takeaway:/i, ''));
    else if (/^Why it matters:/i.test(text)) item.whyItMatters = clean(text.replace(/^Why it matters:/i, ''));
    else if (/^Worth it:/i.test(text)) item.worthIt = clean(text.replace(/^Worth it:/i, ''));
    else if (/^•/.test(text)) item.bullets.push(clean(text.replace(/^•/, '')));
    else extra.push(text);
  });
  if (extra.length) item.description = extra.join(' ');
  return item;
}

export function parseIssue(html: string, issueUrl: string): ParsedIssue {
  const match = ISSUE_PATTERN.exec(issueUrl);
  if (!match) throw new Error(`Not a Mobile Takeaway issue URL: ${issueUrl}`);
  const $ = cheerio.load(html);
  const subject = clean($('title').first().text()).replace(/\s*[—-]\s*The Mobile Takeaway\s*$/, '');
  const news: NewsItem[] = [], media: MediaItem[] = [];
  let section = '', intro = '';
  // cheerio returns a multi-selector in document order, so a heading precedes its items.
  // Two news layouts exist: bullet tables (mid-September onward) and <ul><li> (August).
  $('h2, td[width="16"] + td, li, div[style*="border-left:3px solid"]').each((_, element) => {
    const node = $(element);
    if (element.tagName === 'h2') { section = clean(node.text()); return; }
    if (/next issue|inbox/i.test(section)) return;
    if (element.tagName === 'td' || element.tagName === 'li') {
      if (node.closest('div[style*="border-left:3px solid"]').length) return;
      const strong = node.children('strong').first();
      const headline = clean(strong.text());
      if (!headline) return;
      const link = node.children('a[href^="http"]').first();
      // Nested charts and tables are promotional widgets, not the item's summary.
      const summary = clean(node.clone().children('strong, a, div, table').remove().end().text().replace(/^•\s*/, ''));
      const href = link.attr('href');
      news.push({ section, headline, source: clean(link.text()) || PUBLISHER, ...(href ? { url: canonicalUrl(href) } : {}), summary });
      return;
    }
    const item = parseMediaCard($, node);
    if (item) media.push(item);
  });
  const introParagraph = $('h2').first().prevAll('p').first();
  intro = clean(introParagraph.text());
  return { date: match[1], url: issueUrl, subject, intro, news, media };
}

// Specific, searchable topics. `words` activate a note for a question; `label` ranks it.
const TOPIC_RULES: { pattern: RegExp; label: string; words: string[] }[] = [
  { pattern: /\bsubscriptions?\b|\brenewals?\b/i, label: 'subscriptions', words: ['subscription', 'subscriptions'] },
  { pattern: /\bpaywalls?\b/i, label: 'paywall', words: ['paywall', 'paywalls'] },
  { pattern: /\bpric(?:e|es|ing)\b/i, label: 'pricing', words: ['pricing', 'price'] },
  { pattern: /\bfree trials?\b|\btrials?\b/i, label: 'free trial', words: ['trial', 'trials'] },
  { pattern: /\bonboarding\b/i, label: 'onboarding', words: ['onboarding'] },
  { pattern: /\bretention\b|\bchurn\b/i, label: 'retention', words: ['retention', 'churn'] },
  { pattern: /\bASO\b|app store optimi[sz]ation|\bkeywords?\b/i, label: 'app store optimization', words: ['aso', 'keywords'] },
  { pattern: /apple search ads|\bapple ads\b|\bASA\b/i, label: 'Apple Search Ads', words: ['asa'] },
  { pattern: /\bmeta ads?\b|\bfacebook ads?\b|\bmeta\b/i, label: 'Meta ads', words: ['meta', 'facebook'] },
  { pattern: /\bgoogle ads\b/i, label: 'Google Ads', words: ['adwords'] },
  { pattern: /\btiktok\b/i, label: 'TikTok', words: ['tiktok'] },
  { pattern: /\binstagram\b|\breels\b/i, label: 'Instagram', words: ['instagram', 'reels'] },
  { pattern: /\bUGC\b|\bcreators?\b|\binfluencers?\b/i, label: 'UGC and creators', words: ['ugc', 'creator', 'creators', 'influencer', 'influencers'] },
  { pattern: /\bviral\b|\bvirality\b/i, label: 'viral content', words: ['viral', 'virality'] },
  { pattern: /\bAI\b|\bLLMs?\b|\bagents?\b|chatgpt|openai|claude|anthropic|gemini/i, label: 'AI', words: ['ai', 'llm', 'chatgpt', 'openai', 'claude', 'anthropic', 'gemini', 'agent', 'agents'] },
  { pattern: /vibe[- ]cod|no[- ]code|cursor\b|replit|lovable/i, label: 'AI app building', words: ['vibe', 'nocode', 'cursor', 'replit', 'lovable'] },
  { pattern: /app review|review guidelines|guideline|rejected|rejection/i, label: 'App Store review', words: ['guideline', 'guidelines', 'rejected', 'rejection'] },
  { pattern: /\bapple\b|\bios\b|\biphone\b|\bipad\b|app store|\bxcode\b|\bswift\b|visionos|watchos/i, label: 'Apple and iOS', words: ['apple', 'ios', 'iphone', 'ipad', 'xcode', 'swift', 'visionos'] },
  { pattern: /\bgoogle\b|\bandroid\b|google play|play store|pixel/i, label: 'Google and Android', words: ['google', 'android', 'play', 'pixel'] },
  { pattern: /external (?:payments?|purchases?|links?)|web (?:checkout|payments?)|alternative payments?|anti-steering|\bDMA\b|epic/i, label: 'external payments and store rules', words: ['dma', 'steering', 'epic', 'checkout'] },
  { pattern: /\bATT\b|privacy|tracking|\bSKAN\b|skadnetwork|attribution/i, label: 'privacy and attribution', words: ['att', 'privacy', 'skan', 'skadnetwork', 'attribution'] },
  { pattern: /revenuecat/i, label: 'RevenueCat', words: ['revenuecat'] },
  { pattern: /superwall/i, label: 'Superwall', words: ['superwall'] },
  { pattern: /adapty/i, label: 'Adapty', words: ['adapty'] },
  { pattern: /\bMRR\b|\bARR\b|revenue|\$\d/i, label: 'app revenue', words: ['mrr', 'arr', 'revenue'] },
  { pattern: /\bin-app ads?\b|ad revenue|admob|applovin|unity ads|monetiz/i, label: 'monetization', words: ['monetization', 'monetize', 'admob', 'applovin'] },
  { pattern: /rais(?:e|ed|ing)|funding|seed round|series [a-d]\b|venture|\bVCs?\b|investors?/i, label: 'fundraising', words: ['funding', 'fundraising', 'investors', 'vc'] },
  { pattern: /acqui(?:re|red|res|sition)|\bexit\b|\bsold\b/i, label: 'acquisitions and exits', words: ['acquisition', 'acquired', 'exit'] },
  { pattern: /\bhir(?:e|ing|ed)\b|\bteam\b|layoffs?/i, label: 'hiring and teams', words: ['hiring', 'hire', 'layoffs'] },
  { pattern: /\bgames?\b|\bgaming\b/i, label: 'mobile games', words: ['game', 'games', 'gaming'] },
  { pattern: /\bdownloads?\b|\binstalls?\b|\bcharts?\b|top grossing/i, label: 'downloads and charts', words: ['downloads', 'installs', 'charts'] },
  { pattern: /a\/b test|experiment|split test/i, label: 'experiments', words: ['experiment', 'experiments'] },
  { pattern: /\bSEO\b|search engine/i, label: 'SEO', words: ['seo'] },
  { pattern: /\bB2B\b|\bSaaS\b/i, label: 'SaaS', words: ['saas', 'b2b'] },
  { pattern: /\bfounders?\b|\bindie\b|solo developer|bootstrap/i, label: 'founders and indie developers', words: ['indie', 'bootstrapped', 'bootstrap'] },
  { pattern: /\bdistribution\b|\bmarketing\b|\bgrowth\b|\bacquisition\b/i, label: 'growth and distribution', words: ['distribution'] },
];

// Capitalized title words worth matching (people, companies, products), minus filler.
const NAME_STOP = new Set(('the a an and or of for in on to with how why what when who is are was were your you my our their his her its this that from at by as be it '
  + 'new more most why inside apple google app apps ai ios android store play founder founders ceo cto team year years month months day days week weeks '
  + 'million billion revenue growth guide playbook interview episode podcast video building build built making make made using use uses get gets got '
  + 'into over under after before about vs versus first last big small top best worst real full part one two three four five ten hundred').split(' '));
/** Names of people, companies and products: capitalized words inside sentence-case text.
 * Sentence-initial words and Title Case headlines are skipped (every word is capitalized there). */
function properNouns(...texts: string[]): string[] {
  const out = new Set<string>();
  for (const text of texts) for (const sentence of text.split(/(?<=[.!?:;])\s+|\n+/)) {
    const words = sentence.split(/\s+/).map(word => word.replace(/^[(“"'‘]+|[)”"'’,.!?:;]+$/g, '')).filter(Boolean);
    const long = words.filter(word => word.length > 3 && /^\p{L}/u.test(word));
    if (long.length >= 3 && long.filter(word => /^\p{Lu}/u.test(word)).length / long.length > 0.6) continue;
    for (const raw of words.slice(1)) {
      if (!/^\p{Lu}[\p{L}\p{N}]+/u.test(raw)) continue;
      const word = raw.replace(/['’]s$/, '').toLowerCase();
      if (word.length >= 3 && !NAME_STOP.has(word) && /^[\p{L}][\p{L}\p{N}-]*$/u.test(word)) out.add(word);
    }
  }
  return [...out];
}

/** Labels rank a note; only activation words actually present in the text gate it. */
export function deriveTopics(text: string, gateText = text) {
  const rules = TOPIC_RULES.filter(rule => rule.pattern.test(text));
  const present = new Set(gateText.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
  return { labels: rules.map(rule => rule.label),
    words: [...new Set(TOPIC_RULES.filter(rule => rule.pattern.test(gateText)).flatMap(rule => rule.words.filter(word => present.has(word))))] };
}

// Longer write-ups (App Review advice, featuring case studies, fee explainers) are
// evergreen tips, not one-line dated news, so they are not limited to news questions.
export const EVERGREEN_SUMMARY_CHARS = 350;

const slug = (text: string, max = 60) => text.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, max).replace(/-$/, '');
const typeFor = (url: string): DailyNote['type'] => /(?:^|\.)youtube\.com|youtu\.be/.test(new URL(url).hostname) ? 'youtube'
  : /(?:^|\.)(?:x|twitter)\.com$/.test(new URL(url).hostname) ? 'x' : 'article';
const longDate = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export function issueNotes(issue: ParsedIssue, checkedAt: string): DailyNote[] {
  const notes: DailyNote[] = [];
  const when = longDate(issue.date);
  // Kept short on purpose: shared notes compete for one 8,000-character context budget.
  for (const item of issue.media) {
    const what = item.kind === 'podcast' ? 'podcast' : `${item.platform} video`;
    const body = [item.keyTakeaway && `Key takeaway: ${item.keyTakeaway}`, ...item.bullets.map(bullet => `- ${bullet}`), item.description,
      item.whyItMatters && `Newsletter's view: ${item.whyItMatters}`].filter(Boolean).join('\n');
    if (!body) continue;
    const names = [...new Set([...properNouns(item.title, item.keyTakeaway || ''), ...(item.channel ? properNouns(`by ${item.channel}`) : [])])];
    const topics = deriveTopics(`${item.title} ${body}`, `${item.title} ${item.keyTakeaway || ''}`);
    notes.push({
      id: `mobile-takeaway-${issue.date}-${slug(item.title)}`,
      title: `${item.channel ? item.channel + ': ' : ''}${item.title} (${what}, via The Mobile Takeaway ${issue.date})`,
      author: `${item.channel || 'Unnamed channel'}; summarized by The Mobile Takeaway`,
      url: item.url, type: typeFor(item.url), evidence: 'curated', publishedAt: issue.date, checkedAt,
      topics: [...new Set(['the mobile takeaway', item.kind === 'podcast' ? 'podcast' : 'video interview', ...(item.channel ? [item.channel] : []), ...names, ...topics.labels])],
      activationTopics: [...new Set(['takeaway', ...topics.words, ...names])],
      summary: `${item.duration ? item.duration + ' ' : ''}${what}${item.channel ? ` by ${item.channel}` : ''}, summarized ${when}.\n${body}`,
      coverage: `Newsletter summary from ${issue.url}; Sauce did not watch or hear the ${what}. publishedAt is the newsletter date.`,
      application: 'Attributed lead: name the speaker, link the original, adapt only what fits the user; open the original before quoting a number.',
      limits: 'Speakers’ unaudited claims, condensed by a newsletter; may omit context or promote their product.',
      visuals: [], issueUrl: issue.url, section: 'Watch and listen',
    });
  }
  for (const item of issue.news) {
    if (!item.summary && !item.headline) continue;
    const text = `${item.headline} ${item.summary}`;
    const evergreen = item.summary.length >= EVERGREEN_SUMMARY_CHARS;
    const topics = deriveTopics(text, evergreen ? item.headline : text);
    const names = properNouns(item.headline, item.summary);
    const url = item.url || `${issue.url}#${slug(item.headline, 80)}`;
    notes.push({
      id: `mobile-takeaway-${issue.date}-news-${slug(item.headline)}`,
      title: `${item.headline} (${item.section || 'News'}, ${when})`,
      author: `${item.source} via The Mobile Takeaway`,
      url, type: typeFor(url), evidence: 'curated', publishedAt: issue.date, checkedAt,
      topics: [...new Set(['the mobile takeaway', evergreen ? 'builder tips' : 'app industry news', ...(item.section ? [`${item.section.toLowerCase()} news`] : []), item.source, ...names, ...topics.labels])],
      activationTopics: [...new Set(['takeaway', ...topics.words, ...names])],
      ...(evergreen ? {} : { activationScope: NEWS_SCOPE }),
      summary: `${when} (${item.source}): ${item.headline}. ${item.summary}`.trim(),
      coverage: `${item.section || 'News'} item in ${issue.url}. ${item.url ? `Sauce did not read the linked ${item.source} page.` : 'No original link was given.'}`,
      application: evergreen ? 'Attributed tip: credit the source, check the original before relying on it.' : 'Dated development: give its date and source; check current Apple/Google documentation before advising on it.',
      limits: `Short newsletter summary as of ${issue.date}; details may have changed since and figures are unverified.`,
      visuals: [], issueUrl: issue.url, section: item.section || 'News',
    });
  }
  // Two items can share a headline slug on one day; keep ids unique.
  const seen = new Map<string, number>();
  for (const note of notes) {
    const count = seen.get(note.id) || 0;
    seen.set(note.id, count + 1);
    if (count) note.id = `${note.id}-${count + 1}`;
  }
  return notes;
}

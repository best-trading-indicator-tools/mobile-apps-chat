export const PROMPT_CATEGORIES = [
  { id: 'validate', label: 'Ideas & validation' },
  { id: 'launch', label: 'Launch & content' },
  { id: 'growth', label: 'Growth & creators' },
  { id: 'product', label: 'Onboarding & pricing' },
  { id: 'retention', label: 'Retention & focus' },
  { id: 'acquisitions', label: 'Buy & sell apps' },
  { id: 'data', label: 'With your data' },
] as const;

export type PromptCategory = typeof PROMPT_CATEGORIES[number]['id'];
export type PromptExample = {
  id: string;
  label: string;
  category: PromptCategory;
  mentors: string[];
  text: string;
  /** Website draft uses the same team, with direct assignments and no connector instructions. */
  chat?: {
    label: string;
    question: string;
    roles: string[];
    outcome: string;
    context: string;
  };
  icon?: string;
  /** Data tools the user connects in their own assistant, by DATA_SOURCES id. */
  sources?: DataSourceId[];
};

// Third-party connections live in the user's assistant. Sauce never receives their data, only a short topic.
export const DATA_SOURCES = [
  { id: 'subscriptions', label: 'Subscriptions', gives: 'Trials, trial-to-paid conversion, churn and revenue by offering.', status: 'Official MCP',
    links: [{ name: 'RevenueCat', url: 'https://www.revenuecat.com/docs/tools/mcp' }] },
  { id: 'analytics', label: 'Product analytics', gives: 'Onboarding funnels, activation and retention cohorts.', status: 'Official MCPs',
    links: [{ name: 'PostHog', url: 'https://posthog.com/docs/model-context-protocol' }, { name: 'Mixpanel', url: 'https://docs.mixpanel.com/docs/mcp' }, { name: 'Amplitude', url: 'https://amplitude.com/docs/amplitude-ai/amplitude-mcp' }] },
  { id: 'payments', label: 'Payments', gives: 'MRR, failed payments and refunds for web apps.', status: 'Official MCP',
    links: [{ name: 'Stripe', url: 'https://docs.stripe.com/mcp' }] },
  { id: 'app-store', label: 'App Store Connect', gives: 'Impressions, product page conversion, downloads and ratings.', status: 'Community servers only',
    links: [], caution: 'Apple has no official MCP server. Review a community server’s code before giving it an App Store Connect API key.' },
  { id: 'app-intel', label: 'Competitor apps', gives: 'Estimated downloads and revenue, keyword rankings and ratings for any app on the App Store and Google Play.', status: 'Official MCP',
    links: [{ name: 'Appfigures', url: 'https://help.appfigures.com/en/article/appfigures-for-ai-agents-1chf6wf/' }], caution: 'Competitor estimates need an Appfigures plan with public data access.' },
  { id: 'creators', label: 'Creators & viral posts', gives: 'Creators by niche, audience and average views, viral TikTok posts with their hooks, and any public account’s recent posts.', status: 'Official MCPs',
    links: [{ name: 'TopYappers', url: 'https://www.topyappers.com/tools/mcp' }, { name: 'Influencers Club', url: 'https://influencers.club/find-influencers-with-claude/' }] },
  { id: 'ugc-examples', label: 'Real brand UGC', gives: 'About 17,000 real brand UGC posts from TikTok and Instagram with views, saves, hooks and transcripts, searchable by brand, hook type, style and creator size.', status: 'Official MCP',
    links: [{ name: 'UGC Formats', url: 'https://www.ugcformats.com/mcp' }, { name: 'Setup steps', url: 'https://www.ugcformats.com/mcp/setup.md' }], caution: 'Each person connects their own free UGC Formats account (OAuth sign-in, no API key; about 100 posts a day per account). Sauce has no shared access. View counts are dated public counts, not downloads or sales.' },
  { id: 'youtube', label: 'YouTube', gives: 'Video search, views and public comments, plus retention and traffic sources for your own channel.', status: 'Official APIs',
    links: [{ name: 'Data API', url: 'https://developers.google.com/youtube/v3' }, { name: 'Analytics API', url: 'https://developers.google.com/youtube/analytics' }], caution: 'Google has no official YouTube MCP server. Community servers wrap these APIs with your own key, so review the code first.' },
  { id: 'meta-ads', label: 'Meta Ads', gives: 'Spend, installs, cost per result and ad-level results across Facebook and Instagram.', status: 'Official MCP',
    links: [{ name: 'Meta Ads MCP', url: 'https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview' }], caution: 'It can also change campaigns and budgets. These prompts only read reports.' },
  { id: 'tiktok-ads', label: 'TikTok Ads', gives: 'Spend, cost per install, view rates and Spark Ads results by ad.', status: 'Official MCP',
    links: [{ name: 'TikTok for Business', url: 'https://ads.tiktok.com/resources/help/article/about-tiktok-for-business-mcp-server' }], caution: 'It can also create and change campaigns. These prompts only read reports.' },
] as const;
export type DataSourceId = typeof DATA_SOURCES[number]['id'];

// Saved once in the host's project or custom instructions so every mentor starts from the user's app.
export const APP_CONTEXT_TEMPLATE = `My product context for Sauce mentors
Product: [name; mobile app, SaaS / web or both; what it does]
Website or store links: [optional URLs; a link alone is not evidence its contents were read]
Audience: [who pays and where they find the product]
Business model: [price, trial length, plans]
Current numbers: [dated MRR, activation, trial-to-paid, churn and relevant web or store conversion]
Goal this month: [one metric and its target]
Already tried: [tests and what happened]
Data tools connected here: [for example Stripe, RevenueCat, PostHog, Meta Ads]
How to use them: when my question depends on numbers, read fresh figures from these tools for a stated period, keep them in this conversation, and send Sauce only a short topic.`;

// One library for the website, MCP and the portable skill. These are user prompts,
// not quotations or endorsements from the people whose AI personas are named.
export const PROMPT_EXAMPLES: PromptExample[] = [
  {
    id: 'find-your-mentors', label: 'Find your mentors', category: 'validate', mentors: [], icon: '✦',
    text: 'Use Sauce to find three relevant mentors for my app or SaaS idea. Explain what each perspective adds, then help me decide whose advice I need first. My product, audience and biggest uncertainty: [add context].',
  },
  {
    id: 'similar-products', label: 'What have similar products tried?', category: 'growth', mentors: [], icon: '↗',
    text: 'What have apps or SaaS products like mine tried? Find comparable products in the Sauce case library. Explain what each team did, who it served and which outcomes were reported. Cite the original sources. My niche, audience and decision: [add context].',
  },
  {
    id: 'acquisition-review', label: 'Should I buy this app?', category: 'acquisitions', mentors: ['andrew-gazdecki', 'david-attias'],
    text: 'Use Sauce with Andrew Gazdecki and David Attias to assess an app or SaaS acquisition. Andrew Gazdecki: normalized earnings, valuation and cash versus conditional payments. David Attias: mobile-app diligence, store transfers and the handover. Separate seller claims from verified evidence, flag the deal-breakers and give me the five questions to resolve before an offer. If I am selling, apply the same checks to my asking price and sale preparation. My business, buyer or seller role, financials and proposed terms: [add context].',
    chat: { label: 'Buy or sell an app', question: 'Is this app worth the asking price?', roles: ['Test the valuation and deal terms.', 'Check diligence, transfers and handover.'], outcome: 'Separate verified facts from claims. Give me the deal-breakers and five questions to resolve before an offer. If I am selling, use the same checks to prepare my exit.', context: 'My app or SaaS, whether I am buying or selling, financials and proposed terms' },
  },
  {
    id: 'creator-strategy', label: 'Creator strategy', category: 'launch', mentors: ['julia-pintar', 'marc-louvion'],
    text: 'Use Sauce to review my creator strategy with Julia Pintar and Marc Louvion. Julia: improve the creator brief and measurement. Marc: challenge whether the offer is clear enough to sell. Give me distinct perspectives, sourced examples and a first test. My product and current plan: [add context].',
  },
  {
    id: 'indie-shark-tank', label: 'Indie Shark Tank', category: 'validate', mentors: ['pieter-levels', 'marc-louvion', 'jacob-rodri'],
    chat: { label: 'Validate an idea', question: 'Is this idea worth a weekend of my life?', roles: ['Cut it to the smallest useful product.', 'Challenge the reason someone would pay.', 'Check demand and competing apps.'], outcome: 'Give me distinct verdicts, then one cheap test to run before I build. Say what evidence would change your mind.', context: 'My idea, audience, skills and constraints' },
    text: 'Build my three-mentor Shark Tank with Sauce. Pieter Levels: cut the idea to a small MVP. Marc Louvion: challenge the path to my first paying customers. Jacob Rodri: inspect the demand and competing apps. Give each a separate verdict, then help me choose what to test first. My pitch: [add context].',
  },
  {
    id: 'onboarding-roast', label: 'Onboarding roast', category: 'product', mentors: [], icon: '🌶️',
    text: 'Review these onboarding screenshots with Sauce in Roast mode. Pick mentors whose expertise fits the flow. Tell me what to keep, where the value gets lost and which changes the evidence supports. Prioritize the three most useful fixes. My audience, activation goal and screenshots: [add context].',
  },
  {
    id: 'ugc-growth-team', label: 'Your UGC growth team', category: 'growth', mentors: ['julia-pintar', 'matt-gittleson', 'david-park'],
    chat: { label: 'Grow with creators', question: 'How do I turn creator views into paying users?', roles: ['Choose creators and sharpen the brief.', 'Build a repeatable demo and coaching plan.', 'Connect the content to the right buyer.'], outcome: 'Build one coordinated two-week test: the brief, the format, the budget and the result that earns another round.', context: 'My product, audience, current results and budget' },
    text: 'Use Sauce with three mentors to build my UGC plan. Julia Pintar: creator selection and a clear brief. Matt Gittleson: repeatable demo formats and creator coaching. David Park: positioning and the path from views to paying users. Finish with one coordinated two-week test. My product, audience and budget: [add context].',
  },
  {
    id: 'retention-rescue', label: 'Retention rescue', category: 'retention', mentors: ['jesse-venticinque', 'guillem-ros', 'matt-moss'],
    chat: { label: 'Keep users coming back', question: 'People try my app. Why don’t they come back?', roles: ['Find where users miss the first value.', 'Test whether the product stays useful.', 'Examine the reason to return and share.'], outcome: 'Separate evidence from hypotheses. Choose one retention test and explain what to measure before adding more features.', context: 'My product, activation funnel, cohorts and customer feedback' },
    text: 'Use Sauce in Deep dive mode to understand why users leave. Jesse Venticinque: activation and product research. Guillem Ros: recurring utility and community. Matt Moss: the reason to come back and share. Separate what my data shows from hypotheses, then propose a focused retention test. My cohorts and feedback: [add context].',
  },
  {
    id: 'weekend-mvp', label: 'Ship it this weekend', category: 'validate', mentors: ['pieter-levels', 'marc-louvion', 'josh-mohrer'],
    text: 'Plan a weekend MVP with three Sauce mentors. Pieter Levels: the smallest useful product. Marc Louvion: the offer and first-customer test. Josh Mohrer: a simple build plan and essential reliability checks. Give me a two-day sequence and an explicit cut list. My idea, skills and constraints: [add context].',
  },
  {
    id: 'launch-team', label: 'Your launch team', category: 'launch', mentors: ['matt-epstein', 'david-attias', 'sarah-perl'],
    chat: { label: 'Plan a launch', question: 'What would make someone stop and watch my launch?', roles: ['Shape the story and video structure.', 'Find the demo that works with sound off.', 'Connect the promise to the audience.'], outcome: 'Turn the three perspectives into one launch concept, three hooks and a practical shot list. Use only claims my product can support.', context: 'My app or SaaS, audience, launch goal and available footage' },
    text: 'Build my launch with three Sauce mentors. Matt Epstein: the story and video structure. David Attias: a product demo people understand with the sound off. Sarah Perl: the audience need and emotional value. Turn their distinct perspectives into a launch concept, three hooks and a shot list. My app or SaaS: [add context].',
  },
  {
    id: 'idea-face-off', label: 'Which idea earns a build?', category: 'validate', mentors: ['jacob-rodri', 'blake-anderson'],
    text: 'Use Sauce to compare my three app ideas. Jacob Rodri: assess demand, competitors and a clear demo. Blake Anderson: challenge the AI value and distribution path. Rank them using my actual constraints, explain what evidence is missing and propose a cheap validation test for the strongest one. My ideas: [add context].',
  },
  {
    id: 'first-ten-customers', label: 'Your first ten customers', category: 'validate', mentors: ['marc-louvion'],
    text: 'Use Sauce with Marc Louvion to help me find my first ten paying customers. Challenge my audience and offer, choose one reachable channel, and draft a specific outreach message. Give me a one-week plan and a signal that would make us change direction. My product and current traction: [add context].',
  },
  {
    id: 'founder-content', label: 'Founder content that connects', category: 'launch', mentors: ['rob-hallam', 'shamus-madan', 'jack-friks'],
    text: 'Use three Sauce mentors to turn my actual experience into founder content. Rob Hallam: X hooks and profile positioning. Shamus Madan: a credible LinkedIn story. Jack Friks: a sustainable build-in-public routine. Draft one post for each approach and connect it to my product. My real story and audience: [add context].',
  },
  {
    id: 'demo-hooks', label: 'Make the demo click', category: 'launch', mentors: ['david-attias'],
    text: 'Use Sauce with David Attias to find the one feature people will understand immediately and want to try themselves. Give me six distinct demo hooks, what the viewer sees in the first three seconds and the product action that proves each hook. My product and available features: [add context].',
  },
  {
    id: 'launch-script-roast', label: 'Roast my launch script', category: 'launch', mentors: ['matt-epstein'],
    text: 'Use Sauce with Matt Epstein in Roast mode to review my launch script. Find the vague claims, slow setup and missing product proof. Keep the strongest lines, explain the edits and rewrite the opening for the same duration. My audience, script and demo footage I can use: [add context].',
  },
  {
    id: 'first-creator-campaign', label: 'Your first creator campaign', category: 'growth', mentors: ['joseph-choi', 'alex-slater', 'connor-mclaren'],
    text: 'Plan my first creator campaign with Sauce. Joseph Choi: audience fit and a concept that demonstrates the app. Alex Slater: creator selection and a manageable testing process. Connor McLaren: outreach and deal questions. Give me a brief, an outreach draft and success criteria within my budget. My context: [add context].',
  },
  {
    id: 'paid-or-organic', label: 'Paid or organic next?', category: 'growth', mentors: ['mau-baron', 'ernesto-lopez', 'tibo-maker'],
    text: 'Use Sauce to decide where my next growth effort goes. Mau Baron: whether a creative is ready for a paid test. Ernesto Lopez: whether my organic creator process can repeat. Tibo Maker: search and SaaS distribution opportunities. Compare the tradeoffs and choose one next experiment. My channels, results and budget: [add context].',
  },
  {
    id: 'campus-launch', label: 'Win one campus first', category: 'growth', mentors: ['jake-motyl', 'nikita-bier', 'hunter-isaacson'],
    text: 'Build a focused campus launch with three Sauce mentors. Jake Motyl: an activation and ambassador plan. Nikita Bier: the first dense community and aha moment. Hunter Isaacson: a sharing loop that fits the product. Define the first-week sequence and the evidence we need before expanding. My app and campus: [add context].',
  },
  {
    id: 'views-without-installs', label: 'Views, but no installs', category: 'growth', mentors: ['matt-gittleson', 'joseph-choi', 'zach-yadegari'],
    text: 'Use Sauce to diagnose why my videos get views but few installs. Matt Gittleson: the demo and creator execution. Joseph Choi: audience intent and the content-to-product journey. Zach Yadegari: whether the value is immediately understandable. Give separate diagnoses and three testable revisions. My video, store page and funnel numbers: [add context].',
  },
  {
    id: 'paywall-team', label: 'Three eyes on your paywall', category: 'product', mentors: ['adapty', 'vahe-baghdasaryan', 'apple-reviewer'],
    chat: { label: 'Improve a paywall', question: 'What should I change on this paywall, if anything?', roles: ['Review the offer and conversion hypothesis.', 'Check pricing and the experiment design.', 'Identify applicable App Store rule risks.'], outcome: 'Keep what works, review the dismissal flow, and rank supported changes. Finish with one experiment and its guardrail metric.', context: 'My iOS screenshots, audience, plans, trial terms and conversion numbers' },
    text: 'Review my iOS paywall with three Sauce perspectives. Adapty Paywall Roaster: the offer and conversion hypothesis. Vahe Baghdasaryan: pricing, lifecycle context and experiment design. Apple App Review: the applicable guideline risks. Review the dismissal flow too, keep what works and rank supported changes. My screenshots, plans and trial terms: [add context].',
  },
  {
    id: 'price-experiment', label: 'Can I charge more?', category: 'product', mentors: ['jake-mor', 'marc-louvion'],
    chat: { label: 'Test paywall pricing', question: 'Is my paywall price the problem, or is the offer unclear?', roles: ['Design a test that measures conversion, refunds and renewals.', 'Check what paying customers get at this price.'], outcome: 'Pick one change to test first and explain how we’ll know whether it worked.', context: 'My paywall, plans, trial terms and current conversion' },
    text: 'Use Sauce in Deep dive mode to review a price increase. Jake Mor: design a comparison that accounts for conversion, refunds and renewal. Marc Louvion: challenge the value proposition and packaging. Explain when a higher price could lose despite more revenue per buyer. My current offer and numbers: [add context].',
  },
  {
    id: 'trial-drop-offs', label: 'Trials that never convert', category: 'product', mentors: ['vahe-baghdasaryan', 'jesse-venticinque', 'jake-mor'],
    text: 'Use three Sauce mentors to diagnose trial drop-offs. Vahe Baghdasaryan: lifecycle messages and timing. Jesse Venticinque: whether users reach meaningful value. Jake Mor: the offer and purchase journey. Separate the likely causes and design one experiment with retention and refund guardrails. My trial flow, cohorts and feedback: [add context].',
  },
  {
    id: 'store-page', label: 'Give your store page a job', category: 'product', mentors: ['adam-lyttle', 'guillem-ros', 'zach-yadegari'],
    text: 'Use Sauce to review my App Store page. Adam Lyttle: search intent and ASO. Guillem Ros: product clarity and trust. Zach Yadegari: whether the first screenshot makes the benefit obvious. Suggest a screenshot sequence and one test, with reasons tied to my audience. My listing and screenshots: [add context].',
  },
  {
    id: 'feature-priorities', label: 'What should I stop building?', category: 'retention', mentors: ['pieter-levels', 'josh-mohrer', 'marc-louvion'],
    text: 'Use Sauce to cut my roadmap. Pieter Levels: question complexity. Josh Mohrer: identify reliability and support work that matters. Marc Louvion: connect features to customer value and willingness to pay. Sort the backlog into build, investigate and drop, then defend the top priority. My backlog and customer evidence: [add context].',
  },
  {
    id: 'open-source-growth', label: 'Turn open-source interest into use', category: 'retention', mentors: ['nevo-david', 'tibo-maker'],
    text: 'Use Sauce with Nevo David and Tibo Maker to turn interest in my open-source tool into active use. Nevo: onboarding, community and the hosted offer. Tibo: positioning and useful search content. Choose one conversion bottleneck and a practical experiment. My repository, hosted product and usage funnel: [add context].',
  },
  {
    id: 'weekly-founder-board', label: 'Your weekly founder board', category: 'retention', mentors: ['marc-louvion', 'david-park', 'vahe-baghdasaryan'],
    text: 'Run my weekly review with three Sauce mentors. Marc Louvion: shipping and customer conversations. David Park: acquisition and positioning. Vahe Baghdasaryan: monetization and retention. Each should identify one supported observation and one next action. Finish with three priorities I can actually fit into next week. My update: [add context].',
  },
  {
    id: 'paywall-revenue-data', label: 'Paywall check with real revenue', category: 'data', mentors: ['jake-mor', 'vahe-baghdasaryan'], sources: ['subscriptions'],
    text: 'Pull my last 30 days from RevenueCat: trial starts, trial-to-paid conversion, refunds and churn by offering and country. Keep those numbers in this conversation and send Sauce only a short topic. Then use Sauce with Jake Mor (offer and paywall conversion) and Vahe Baghdasaryan (pricing and lifecycle). Each should point to the figure that matters most and propose one experiment with a guardrail metric. My app and current offer: [add context].',
  },
  {
    id: 'viral-hooks-data', label: 'Hooks from what’s already viral', category: 'data', mentors: ['jacob-rodri', 'julia-pintar', 'david-attias'], sources: ['creators'],
    text: 'Use TopYappers to pull the 30 most viral TikTok posts in my category and country from the last 30 days: opening hook, views, creator followers and sound. Keep the list in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Jacob Rodri: what the patterns say about demand. Julia Pintar: which hook structures repeat and how to brief creators on them. David Attias: which feature of my app could carry the same format with the sound off. Finish with five hooks to test this week, each linked to the post that inspired it. My app, category and country: [add context].',
  },
  {
    id: 'ugc-examples-data', label: 'Real UGC examples for my app', category: 'data', mentors: ['aaron-paul', 'julia-pintar', 'david-attias'], sources: ['ugc-examples'],
    text: 'Use UGC Formats to find four real brand UGC posts I could adapt for my app: first a brand in my category, else the closest brands by the same on-screen payoff (scan and get an answer, before and after, a number going up), sorted by reach. Open each post for its hook and transcript, keep the links in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Aaron Paul: which one to script first for a small creator roster and how to tell, after 5-8 videos, whether the format works. Julia Pintar: the hook structure each one uses and a brief a creator could shoot. David Attias: which moment of my app carries the same payoff on screen. Finish with four first lines to test, each linked to the post it adapts. My app, audience and country: [add context].',
  },
  {
    id: 'meta-ads-creative-data', label: 'Which ads earn more budget?', category: 'data', mentors: ['alex-vech', 'mau-baron', 'julia-pintar'], sources: ['meta-ads'],
    text: 'Read my Meta Ads results for the last 14 days at ad level: spend, impressions, 3-second video views, click-through rate, cost per install, cost per trial where tracked and frequency. Keep the figures in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Alex Vech: whether my funnel after the click can pay for more spend. Mau Baron: which creatives to scale, keep testing or switch off. Julia Pintar: what the winners share and five new variations to brief. Finish with next week’s budget split and a stop rule. My app, price and target cost per trial: [add context].',
  },
  {
    id: 'onboarding-leak-data', label: 'Find the onboarding leak', category: 'data', mentors: ['jesse-venticinque', 'zach-yadegari', 'guillem-ros'], sources: ['analytics'],
    text: 'Use my connected analytics (PostHog, Mixpanel or Amplitude) to build my onboarding funnel for the last 14 days, step by step, split by platform and acquisition source. Keep the figures here and send Sauce only a short topic. Then ask three Sauce mentors. Jesse Venticinque: where users miss the first moment of value. Zach Yadegari: whether each screen makes the benefit obvious. Guillem Ros: clarity and trust. Each names the step they would fix first; then help me pick one change to test this week. My onboarding flow: [add context].',
  },
  {
    id: 'youtube-demand-data', label: 'What YouTube comments ask for', category: 'data', mentors: ['jacob-rodri', 'sarah-perl', 'marc-louvion'], sources: ['youtube'],
    text: 'Use the YouTube Data API to find the 15 most-viewed videos from the past year about the problem my product solves, with views, publish dates and the top 50 comments on each. Keep them in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Jacob Rodri: the unmet demand that keeps coming up. Sarah Perl: the audience’s own words and the feeling behind them. Marc Louvion: an offer and headline that answer it. Quote the comments behind each point, then propose one cheap test. The problem and my product: [add context].',
  },
  {
    id: 'spark-ads-data', label: 'Organic winners into Spark Ads', category: 'data', mentors: ['mau-baron', 'lino-leighton', 'matt-gittleson'], sources: ['tiktok-ads'],
    text: 'Pull my TikTok Ads report for the last 14 days by ad: spend, cost per install, click-through rate, 2-second and 6-second view rates, and whether each ad is a Spark Ad. Keep the figures here and send Sauce only a short topic. Then use Sauce with three mentors. Mau Baron: which organic posts are ready to boost and how much to test. Lino Leighton: when a proven creative should move into paid. Matt Gittleson: the creator coaching that would make the next batch convert. Finish with a two-week plan and the numbers that end a test early. My app and current ads: [add context].',
  },
  {
    id: 'creator-shortlist-data', label: 'A creator shortlist from real numbers', category: 'data', mentors: ['alex-slater', 'julia-pintar', 'connor-mclaren'], sources: ['creators'],
    text: 'Search TopYappers or Influencers Club for 40 TikTok and Instagram creators in my niche: followers, average views, engagement rate, country, language and past sponsored posts. Keep the shortlist in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Alex Slater: which ten to test first and how to compare them. Julia Pintar: red flags in the numbers and a brief that fits these creators. Connor McLaren: the first message and the deal to offer. Finish with a test budget per creator and the result that earns a second video. My product, audience and budget: [add context].',
  },
  {
    id: 'ads-payback-data', label: 'Can your paywall pay for ads?', category: 'data', mentors: ['alex-vech', 'jake-mor', 'vahe-baghdasaryan'], sources: ['meta-ads', 'subscriptions'],
    text: 'Read my Meta Ads spend, installs and cost per install by campaign for the last 30 days, then RevenueCat trial starts, trial-to-paid conversion, refunds and first renewals for the same period. Keep the figures in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Alex Vech: acquisition economics and the cash gap before ads pay back. Jake Mor: the paywall and offer that paid users see. Vahe Baghdasaryan: pricing and lifecycle messages that shorten payback. Each says whether to raise spend now; finish with the one monetization test to run first. My app, price and trial: [add context].',
  },
  {
    id: 'stripe-revenue-check', label: 'Revenue reality check', category: 'data', mentors: ['marc-louvion', 'pieter-levels'], sources: ['payments'],
    text: 'Read my Stripe data for the last 90 days: new MRR, churned MRR, failed payments, refunds and revenue by plan. Keep the figures in this conversation and send Sauce only a short topic. Then use Sauce with Marc Louvion (offer, pricing and first customers) and Pieter Levels (staying simple and profitable). Each should say what the numbers show, what they would change first and what they would stop doing. My product and plans: [add context].',
  },
  {
    id: 'competitor-apps-data', label: 'Competitors with real downloads', category: 'data', mentors: ['jacob-rodri', 'adam-lyttle', 'joseph-choi'], sources: ['app-intel'],
    text: 'Use Appfigures to pull estimated monthly downloads and revenue for my top five competitors over the last 90 days, the keywords each one ranks for and their recent ratings. Keep the figures in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Jacob Rodri: where demand is underserved and which competitor is weakest. Adam Lyttle: the keywords I can realistically win. Joseph Choi: positioning that sets my app apart. Finish with one positioning line, five keywords and the first feature to build or cut. My app and competitors: [add context].',
  },
  {
    id: 'views-to-trials-data', label: 'Did the views turn into trials?', category: 'data', mentors: ['joseph-choi', 'david-park', 'jake-mor'], sources: ['creators', 'subscriptions'],
    text: 'Pull every post from my TikTok and Instagram accounts in the last 30 days with Influencers Club or TopYappers: date, views and caption. Then pull daily trial starts and new subscribers for the same period from RevenueCat. Line them up by day, keep the figures in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Joseph Choi: which posts reached people who could pay. David Park: what separates the posts followed by trials from the ones that only got views. Jake Mor: whether onboarding and the paywall lose the traffic those posts sent. Treat timing as correlation, not proof, then pick the next three posts to make. My accounts and app: [add context].',
  },
  {
    id: 'store-page-data', label: 'Store page with real numbers', category: 'data', mentors: ['adam-lyttle', 'zach-yadegari', 'apple-reviewer'], sources: ['app-store'],
    text: 'Pull my App Store Connect numbers for the last 28 days: impressions, product page views, conversion rate, downloads by source and recent ratings. Keep them here and send Sauce only a short topic. Then review my store page with three Sauce perspectives. Adam Lyttle: search intent and keywords. Zach Yadegari: whether the first screenshots sell the benefit. Apple App Review: metadata and screenshot guideline risks. Rank the changes and say which figure each one should move. My listing: [add context].',
  },
  {
    id: 'youtube-retention-data', label: 'Where viewers stop watching', category: 'data', mentors: ['matt-epstein', 'david-attias'], sources: ['youtube'],
    text: 'Pull audience retention and traffic sources for my last ten YouTube videos and Shorts from YouTube Analytics, with the point in each video where viewers drop fastest. Keep the figures here and send Sauce only a short topic. Then use Sauce with Matt Epstein (story, hooks and pacing) and David Attias (showing the product early and clearly). Each explains the drop in my two weakest videos and what my best one did differently. Then rewrite the first 15 seconds of my next video. My channel and next topic: [add context].',
  },
  {
    id: 'campus-creators-data', label: 'Find the creators on your campus', category: 'data', mentors: ['jake-motyl', 'nikita-bier', 'matt-gittleson'], sources: ['creators'],
    text: 'Search TopYappers for TikTok and Instagram creators who post about student life at my launch campus or name it in their bio, with followers, average views and engagement rate. Keep the list in this conversation and send Sauce only a short topic. Then use Sauce with three mentors. Jake Motyl: which creators could become ambassadors and the campus moment they should film. Nikita Bier: how to reach a dense first group before expanding. Matt Gittleson: a simple video format and how to coach students to show the app. Finish with a ten-day launch plan. My app and campus: [add context].',
  },
  {
    id: 'monday-board-data', label: 'Monday board with live numbers', category: 'data', mentors: ['marc-louvion', 'david-park', 'vahe-baghdasaryan'], sources: ['subscriptions', 'analytics', 'app-store'],
    text: 'Run my Monday review with live numbers. From my connected tools, compare last week with the week before: revenue, trials, activation, retention and store conversion. Keep the figures in this conversation and send Sauce only a short topic. Then three Sauce mentors. Marc Louvion: shipping and customer conversations. David Park: acquisition and positioning. Vahe Baghdasaryan: monetization and retention. Each names one change in the numbers that matters and one action. Finish with three priorities for this week. What the numbers don’t show: [add context].',
  },
];

export function selectPromptExamples(category?: PromptCategory, threeMentorsOnly = false) {
  return PROMPT_EXAMPLES.filter(example => (!category || example.category === category) && (!threeMentorsOnly || example.mentors.length === 3));
}

export const PROMPT_CATEGORIES = [
  { id: 'validate', label: 'Ideas & validation' },
  { id: 'launch', label: 'Launch & content' },
  { id: 'growth', label: 'Growth & creators' },
  { id: 'product', label: 'Onboarding & pricing' },
  { id: 'retention', label: 'Retention & focus' },
  { id: 'data', label: 'With your data' },
] as const;

export type PromptCategory = typeof PROMPT_CATEGORIES[number]['id'];
export type PromptExample = {
  id: string;
  label: string;
  category: PromptCategory;
  mentors: string[];
  text: string;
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
] as const;
export type DataSourceId = typeof DATA_SOURCES[number]['id'];

// Saved once in the host's project or custom instructions so every mentor starts from the user's app.
export const APP_CONTEXT_TEMPLATE = `My app context for Sauce mentors
App: [name, platform, what it does in one sentence]
Audience: [who pays and where they find the app]
Business model: [price, trial length, plans]
Current numbers: [MRR, trial-to-paid, day 1 and day 7 retention, store conversion]
Goal this month: [one metric and its target]
Already tried: [tests and what happened]
Data tools connected here: [for example RevenueCat, PostHog, App Store Connect]
How to use them: when my question depends on numbers, read fresh figures from these tools for a stated period, keep them in this conversation, and send Sauce only a short topic.`;

// One library for the website, MCP and the portable skill. These are user prompts,
// not quotations or endorsements from the people whose AI personas are named.
export const PROMPT_EXAMPLES: PromptExample[] = [
  {
    id: 'find-your-mentors', label: 'Find your mentors', category: 'validate', mentors: [], icon: '✦',
    text: 'Use Sauce to find three relevant mentors for my app idea. Explain what each perspective adds, then help me decide whose advice I need first. My app, audience and biggest uncertainty: [add context].',
  },
  {
    id: 'creator-strategy', label: 'Creator strategy', category: 'launch', mentors: ['julia-pintar', 'marc-louvion'],
    text: 'Use Sauce to review my creator strategy with Julia Pintar and Marc Louvion. Julia: improve the creator brief and measurement. Marc: challenge whether the offer is clear enough to sell. Give me distinct perspectives, sourced examples and a first test. My app and current plan: [add context].',
  },
  {
    id: 'indie-shark-tank', label: 'Indie Shark Tank', category: 'validate', mentors: ['pieter-levels', 'marc-louvion', 'jacob-rodri'],
    text: 'Build my three-mentor Shark Tank with Sauce. Pieter Levels: cut the idea to a small MVP. Marc Louvion: challenge the path to my first paying customers. Jacob Rodri: inspect the demand and competing apps. Give each a separate verdict, then help me choose what to test first. My pitch: [add context].',
  },
  {
    id: 'onboarding-roast', label: 'Onboarding roast', category: 'product', mentors: [], icon: '🌶️',
    text: 'Review these onboarding screenshots with Sauce in Roast mode. Pick mentors whose expertise fits the flow. Tell me what to keep, where the value gets lost and which changes the evidence supports. Prioritize the three most useful fixes. My audience, activation goal and screenshots: [add context].',
  },
  {
    id: 'ugc-growth-team', label: 'Your UGC growth team', category: 'growth', mentors: ['julia-pintar', 'matt-gittleson', 'david-park'],
    text: 'Use Sauce with three mentors to build my UGC plan. Julia Pintar: creator selection and a clear brief. Matt Gittleson: repeatable demo formats and creator coaching. David Park: positioning and the path from views to paying users. Finish with one coordinated two-week test. My app, audience and budget: [add context].',
  },
  {
    id: 'retention-rescue', label: 'Retention rescue', category: 'retention', mentors: ['jesse-venticinque', 'guillem-ros', 'matt-moss'],
    text: 'Use Sauce in Deep dive mode to understand why users leave. Jesse Venticinque: activation and product research. Guillem Ros: recurring utility and community. Matt Moss: the reason to come back and share. Separate what my data shows from hypotheses, then propose a focused retention test. My cohorts and feedback: [add context].',
  },
  {
    id: 'weekend-mvp', label: 'Ship it this weekend', category: 'validate', mentors: ['pieter-levels', 'marc-louvion', 'josh-mohrer'],
    text: 'Plan a weekend MVP with three Sauce mentors. Pieter Levels: the smallest useful product. Marc Louvion: the offer and first-customer test. Josh Mohrer: a simple build plan and essential reliability checks. Give me a two-day sequence and an explicit cut list. My idea, skills and constraints: [add context].',
  },
  {
    id: 'launch-team', label: 'Your launch team', category: 'launch', mentors: ['matt-epstein', 'david-attias', 'sarah-perl'],
    text: 'Build my launch with three Sauce mentors. Matt Epstein: the story and video structure. David Attias: a product demo people understand with the sound off. Sarah Perl: the audience need and emotional value. Turn their distinct perspectives into a launch concept, three hooks and a shot list. My app: [add context].',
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
    text: 'Use Sauce with David Attias to find the one feature people will understand immediately and want to try themselves. Give me six distinct demo hooks, what the viewer sees in the first three seconds and the product action that proves each hook. My app and available features: [add context].',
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
    id: 'paywall-team', label: 'Three eyes on your paywall', category: 'product', mentors: ['jake-mor', 'vahe-baghdasaryan', 'apple-reviewer'],
    text: 'Review my iOS paywall with three Sauce perspectives. Jake Mor: the offer and conversion hypothesis. Vahe Baghdasaryan: pricing, lifecycle context and experiment design. Apple App Review: the applicable guideline risks. Review the dismissal flow too, keep what works and rank supported changes. My screenshots, plans and trial terms: [add context].',
  },
  {
    id: 'price-experiment', label: 'Can I charge more?', category: 'product', mentors: ['jake-mor', 'marc-louvion'],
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
    id: 'onboarding-leak-data', label: 'Find the onboarding leak', category: 'data', mentors: ['jesse-venticinque', 'zach-yadegari', 'guillem-ros'], sources: ['analytics'],
    text: 'Use my connected analytics (PostHog, Mixpanel or Amplitude) to build my onboarding funnel for the last 14 days, step by step, split by platform and acquisition source. Keep the figures here and send Sauce only a short topic. Then ask three Sauce mentors. Jesse Venticinque: where users miss the first moment of value. Zach Yadegari: whether each screen makes the benefit obvious. Guillem Ros: clarity and trust. Each names the step they would fix first; then help me pick one change to test this week. My onboarding flow: [add context].',
  },
  {
    id: 'stripe-revenue-check', label: 'Revenue reality check', category: 'data', mentors: ['marc-louvion', 'pieter-levels'], sources: ['payments'],
    text: 'Read my Stripe data for the last 90 days: new MRR, churned MRR, failed payments, refunds and revenue by plan. Keep the figures in this conversation and send Sauce only a short topic. Then use Sauce with Marc Louvion (offer, pricing and first customers) and Pieter Levels (staying simple and profitable). Each should say what the numbers show, what they would change first and what they would stop doing. My product and plans: [add context].',
  },
  {
    id: 'store-page-data', label: 'Store page with real numbers', category: 'data', mentors: ['adam-lyttle', 'zach-yadegari', 'apple-reviewer'], sources: ['app-store'],
    text: 'Pull my App Store Connect numbers for the last 28 days: impressions, product page views, conversion rate, downloads by source and recent ratings. Keep them here and send Sauce only a short topic. Then review my store page with three Sauce perspectives. Adam Lyttle: search intent and keywords. Zach Yadegari: whether the first screenshots sell the benefit. Apple App Review: metadata and screenshot guideline risks. Rank the changes and say which figure each one should move. My listing: [add context].',
  },
  {
    id: 'monday-board-data', label: 'Monday board with live numbers', category: 'data', mentors: ['marc-louvion', 'david-park', 'vahe-baghdasaryan'], sources: ['subscriptions', 'analytics', 'app-store'],
    text: 'Run my Monday review with live numbers. From my connected tools, compare last week with the week before: revenue, trials, activation, retention and store conversion. Keep the figures in this conversation and send Sauce only a short topic. Then three Sauce mentors. Marc Louvion: shipping and customer conversations. David Park: acquisition and positioning. Vahe Baghdasaryan: monetization and retention. Each names one change in the numbers that matters and one action. Finish with three priorities for this week. What the numbers don’t show: [add context].',
  },
];

export function selectPromptExamples(category?: PromptCategory, threeMentorsOnly = false) {
  return PROMPT_EXAMPLES.filter(example => (!category || example.category === category) && (!threeMentorsOnly || example.mentors.length === 3));
}

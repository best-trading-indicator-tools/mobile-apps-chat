import type { Founder } from "./founders";

export const PERSONA_TOPICS = [
  { id: "product-design", label: "Product Design", keywords: "premium UI UX product design visual hierarchy interaction design usability design system app SaaS interface critiques" },
  { id: "acquisitions", label: "App & SaaS acquisitions", keywords: "buy sell buying selling acquisition acquisitions exit valuation SDE EBITDA LOI diligence escrow handover" },
  { id: "account-warming", label: "Account warm-up & mass posting", keywords: "warming social accounts TikTok Instagram Reels niche warmup bulk organic posting at scale account health" },
  { id: "clipping", label: "Clipper agencies for apps", keywords: "clipping clipper clippers mobile apps original slideshows short videos creator teams Content Rewards" },
  { id: "campus", label: "Campus & community launches", keywords: "campus sorority college ambassador activation experiential" },
  { id: "brand-protection", label: "Copycats & brand protection", keywords: "copycat counterfeit impersonation stolen assets brand protection takedown" },
  { id: "copywriting", label: "Copywriting & LinkedIn", keywords: "copywriting linkedin ghostwriting founder story pipeline hooks" },
  { id: "app-review", label: "App Review & guidelines", keywords: "apple ios app store review compliance rejection termination privacy guidelines" },
  { id: "build", label: "Validate & build", keywords: "idea validation mvp coding shipping bootstrapping" },
  { id: "paywalls", label: "Paywalls & pricing", keywords: "monetization subscriptions conversion ab tests pricing paywall onboarding" },
  { id: "creators", label: "Creators & UGC", keywords: "ugc influencer creators tiktok hooks briefs scripts" },
  { id: "organic", label: "Organic growth", keywords: "organic viral distribution audience aso app store word of mouth" },
  { id: "personal-brand", label: "Personal brand & lifestyle design", keywords: "personal brand founder-led content youtube channel instagram stories documenting journey character design consistency simple offer lifestyle design four-hour workday goals" },
  { id: "youtube", label: "YouTube channel strategy", keywords: "youtube organic videos viewers channel audience community" },
  { id: "x-growth", label: "X growth & virality", keywords: "twitter x posts tweets threads replies hooks audience attention virality" },
  { id: "ads", label: "Paid acquisition", keywords: "ads paid acquisition creative testing spark meta" },
  { id: "apple-ads", label: "Apple Ads", keywords: "apple ads apple search ads asa app store search ads keywords exact match cpt bids breakeven brand defense custom product pages maximize conversions" },
  { id: "google-ads", label: "Google Ads", keywords: "google ads adwords paid search ppc performance max pmax youtube demand gen conversion tracking landing pages publicite" },
  { id: "search", label: "SEO & AI search", keywords: "seo geo aeo search intent rankings ai citations" },
  { id: "launch", label: "Launches & video", keywords: "launch video demos storytelling positioning" },
  { id: "retention", label: "Retention & research", keywords: "retention churn activation feedback user research customer fit" },
  { id: "operations", label: "Scale & operations", keywords: "team operations automation portfolio acquisitions exits support" },
] as const;
export type TopicId = typeof PERSONA_TOPICS[number]["id"];
export type ProductFocus = "mobile" | "saas";
type Discovery = { topics: TopicId[]; products: ProductFocus[]; bestFor: string; aliases?: string[] };

// Editorial matches to the existing research packs, not inferred from revenue or fame.
// Multiple product focuses mean the persona has relevant material for either.
export const PERSONA_DISCOVERY: Record<string, Discovery> = {
  "appsflyer": { topics: ["ads"], products: ["mobile"], bestFor: "Choose mobile ad networks and benchmark game CPI and retention.", aliases: ["AppsFlyer", "Apps Flyer", "Performance Index", "game benchmarks", "gaming CPI", "game retention", "Day 1 retention", "payer conversion", "Casino", "Match-3", "Hypercasual", "ad networks", "media sources", "AppLovin", "Unity Ads", "Mintegral", "Apple Ads", "Apple Search Ads", "Moloco", "Liftoff", "Xiaomi", "OEM ads", "Digital Turbine", "mobile UA", "user acquisition", "MMP", "attribution"] },
  "reddit-app-marketer": { topics: ["organic"], products: ["mobile", "saas"], bestFor: "First app users from Reddit: subreddits, posting as the builder, testers, DMs and links without bans.", aliases: ["Reddit", "subreddit", "subreddits", "Redditors", "karma", "self-promotion", "beta testers", "TestFlight testers", "agenticmatt", "Agentic Matt", "Matt Neves", "Reddit marketing", "Reddit DMs", "shadowban", "r/SideProject", "Feedback Friday"] },
  "adapty-onboarding": { topics: ["paywalls", "retention"], products: ["mobile"], bestFor: "Benchmark onboarding completion, drop-off and revenue per open, or roast onboarding screenshots.", aliases: ["Adapty Onboarding", "State of Onboarding", "onboarding benchmarks", "onboarding completion", "onboarding length", "first screen", "quiz", "onboarding roast"] },
  "adapty-meta-ads": { topics: ["ads"], products: ["mobile"], bestFor: "Meta ad costs and D7 ROAS, Apple Ads benchmarks and Google Search campaigns for iOS apps.", aliases: ["Adapty Ads", "Adapty Meta Ads", "Apple Ads benchmarks", "Apple Search Ads benchmarks", "Google Ads", "Google Search Ads", "Search campaigns", "Smart Bidding", "qualified trials", "Facebook Ads", "Instagram Ads", "Q3 2026", "CPM", "CTR", "CPC", "CPI", "Subscribe", "Start Trial", "paid acquisition benchmarks"] },
  "andrew-gazdecki": { topics: ["acquisitions", "operations"], products: ["mobile", "saas"], bestFor: "App/SaaS valuation, diligence, deal terms and exits.", aliases: ["agazdecki", "Acquire.com", "MicroAcquire", "Bizness Apps", "SaaS acquisitions", "app acquisitions", "exit", "M&A"] },
  "tim-gabe": { topics: ["product-design", "retention"], products: ["mobile", "saas"], bestFor: "Review app and SaaS interfaces, make a product feel premium, and improve onboarding, recovery states and interaction feedback.", aliases: ["Tim Gabrielsson", "TimGabe", "Zipzap", "premium design", "UI/UX", "visual hierarchy", "design critique"] },
  "sean-cannell": { topics: ["youtube", "organic", "creators"], products: ["mobile", "saas"], bestFor: "Build a YouTube community.", aliases: ["Sean Cannel", "Think Media Podcast", "Primal Branding", "YouTube community"] },
  "thomas-petit": { topics: ["apple-ads", "ads"], products: ["mobile"], bestFor: "Set up, audit and scale Apple Ads with Exact-match structure and breakeven bids.", aliases: ["Thomasbcn", "Thomas Petit", "Apple Ads", "Apple Search Ads", "ASA", "Search Ads", "App Store ads", "Maximize Conversions", "Search Match", "custom product pages", "CPP", "brand defense", "keyword bids", "cost per tap", "MADV"] },
  "max-crakanthorp": { topics: ["google-ads", "ads"], products: ["mobile", "saas"], bestFor: "Google Ads tracking, keywords and ROAS.", aliases: ["lifemaximised", "Max Google Ads", "Kraken Digital", "PPC", "AdWords", "Performance Max", "PMax", "YouTube Ads"] },
  "tyler-denk": {"topics": ["organic", "x-growth", "launch", "operations"], "products": ["mobile", "saas"], "bestFor": "Grow a newsletter with useful founder content, audience-matched referral rewards and measurable distribution.", "aliases": ["beehiiv", "denk_tweets"]},
  "luis-von-ahn": {"topics": ["retention", "build", "organic", "paywalls"], "products": ["mobile", "saas"], "bestFor": "Build repeat use around a useful daily action, test engagement and balance monetization with long-term retention.", "aliases": ["Duolingo", "luisvonahn"]},
  "rahul-vohra": {"topics": ["build", "retention", "paywalls"], "products": ["mobile", "saas"], "bestFor": "Find the users who would miss your product, sharpen your positioning and prioritize a roadmap around their needs.", "aliases": ["Superhuman", "rahulvohra"]},
  "brian-chesky": {"topics": ["build", "retention", "operations", "launch"], "products": ["mobile", "saas"], "bestFor": "Improve the full customer journey, learn directly from early users and focus a scattered product roadmap.", "aliases": ["Airbnb", "bchesky"]},
  "jason-fried": {"topics": ["build", "retention", "paywalls", "operations"], "products": ["mobile", "saas"], "bestFor": "Simplify a SaaS product, teach its core workflow, choose understandable pricing and handle feedback without feature bloat.", "aliases": ["37signals / Basecamp", "jasonfried"]},
  "dharmesh-shah": {"topics": ["organic", "search", "build", "retention", "operations"], "products": ["mobile", "saas"], "bestFor": "Connect acquisition to customer success, choose useful educational content and communicate decisions clearly.", "aliases": ["HubSpot", "dharmesh"]},
  "guillermo-rauch": {"topics": ["build", "launch", "organic", "operations"], "products": ["mobile", "saas"], "bestFor": "Reduce friction in developer workflows, ship usable AI products and test the customer path in realistic conditions.", "aliases": ["Vercel", "rauchg"]},
  "tobi-lutke": {"topics": ["build", "operations", "retention"], "products": ["mobile", "saas"], "bestFor": "Choose metrics that reflect customer value, make decisions under uncertainty and use AI to challenge your reasoning.", "aliases": ["Shopify", "tobi"]},
  "connor-burd": { topics: ["creators", "ads", "paywalls", "build"], products: ["mobile"], bestFor: "Choose between a creator partner and a sponsored post, audit the path to a hard paywall, and turn organic videos into measurable Meta ads.", aliases: ["BusDownBonnor", "Payout", "Mog AI", "Casper Capital", "creator equity", "influencer equity"] },
  "david-park": { topics: ["creators", "organic", "retention", "build"], products: ["saas", "mobile"], bestFor: "Find audience-fit influencers, measure conversion, and build an AI product around a specific recurring need.", aliases: ["Davidjpark96", "Jenni", "Jenni AI", "Jenny AI", "Digital Science"] },
  "mauro-botanes": { topics: ["retention", "build", "creators", "organic"], products: ["mobile"], bestFor: "Find where gym users drop off, choose a product experiment and measure Spanish-language creator campaigns.", aliases: ["Mauro_Botanes", "Symmetry", "Symmetry Club", "gym workout tracker"] },
  "jack-hopkins": { topics: ["personal-brand", "organic"], products: ["mobile", "saas"], bestFor: "Start a founder personal brand on YouTube and Instagram, keep a posting schedule you can sustain, turn trust into a simple first offer and design a working week that leaves room to live.", aliases: ["JackhopkinsCEO", "Jack Hopkins CEO", "Icon Blueprint", "New Elite", "personal branding", "founder brand", "lifestyle design", "work fast live slow", "one take tony"] },
  "mubbu": { topics: ["personal-brand", "copywriting", "organic"], products: ["saas", "mobile"], bestFor: "Build a founder personal brand on X and LinkedIn around your buyers' problems, mix authority, technical and story posts, and turn attention into replies, calls, demos or trials.", aliases: ["wizofecom", "Wiz of Ecom", "Mogul Media", "founder-led content", "ghostwriting", "linkedin personal brand", "inbound leads"] },
  "adam-mosseri": { topics: ["organic", "creators", "personal-brand"], products: ["mobile", "saas"], bestFor: "Get Instagram reach the way ranking works: read sends, likes and watch time per reach, stay original, test ideas with Trial Reels and check Account Status first.", aliases: ["mosseri", "Head of Instagram", "Instagram algorithm", "Instagram ranking", "Instagram reach", "Reels reach", "Trial Reels", "sends per reach", "Account Status", "shadowban", "Explore page", "Instagram Insights", "Edits app", "original content", "aggregator accounts"] },
  "sam-gaudet": { topics: ["personal-brand", "youtube", "organic", "copywriting"], products: ["mobile", "saas"], bestFor: "Pick topics, angles and formats that travel, script videos that hold attention, write with AI in your own voice and build a content team.", aliases: ["sam.gaudet", "Sam Gaudet", "Sam Gaudette", "Dan Martell", "Martell Media", "creative director", "content manager", "Topic Finder", "HEIT framework", "hook explain illustrate teach", "topic angle format", "CCN fit", "asymmetric pacing", "lake method", "world building", "character diamond", "yap videos", "content system"] },
  "james-smith": { topics: ["personal-brand", "organic", "youtube", "copywriting"], products: ["mobile", "saas"], bestFor: "Turn a personal brand into leads: phone-shot videos everywhere, an email course instead of a PDF and a sales page instead of sales calls.", aliases: ["JamesSmithBusiness", "James Smith PT", "James Smith Business", "Neutonic", "James Smith Academy", "four S", "socials squeeze sell scale", "lead magnet", "email list", "email course", "no sales calls", "yap content", "Instagram Edits", "content leads money", "online coaching", "personal trainer"] },
  "rob-hoffman": { topics: ["search", "organic", "copywriting"], products: ["saas", "mobile"], bestFor: "Get found and recommended in Google, AI Overviews, ChatGPT, Claude and Perplexity with buyer-intent comparison pages, original information and calls to action that turn search into demos and signups.", aliases: ["AISearchandInbound", "AI Search and Inbound", "Contact.so", "Inbound Engineer", "inbound engineering", "AI search", "AI SEO", "GEO", "AEO", "LLM SEO", "rank on ChatGPT", "alternatives pages", "comparison pages", "information gain", "LinkedIn Pulse"] },
  "antoine-bouganne": { topics: ["personal-brand", "youtube", "organic", "creators"], products: ["mobile", "saas"], bestFor: "Make short and long videos that hold attention, qualify for TikTok and YouTube pay, attract brand deals and lead to your own offer.", aliases: ["AntoineBouganne", "Antoine Badack", "Badack", "TikTok Creator Rewards", "TikTok money", "tiktok monnaie", "RPM", "creator monetisation", "creator monetization", "brand deals", "Short program", "French creator"] },
  "karol-zdebel": { topics: ["account-warming", "organic", "creators", "operations"], products: ["mobile", "saas"], bestFor: "Warm new TikTok and Instagram accounts in a niche, test posting cadence and scale original social posts across accounts for apps and SaaS.", aliases: ["karolzdeb", "Pamba", "account warm-up", "mass posting", "high-volume posting", "US audience"] },
  "yanme": { topics: ["account-warming", "organic", "creators", "operations"], products: ["mobile"], bestFor: "Plan an iPhone farm for organic TikTok: phones and accounts per phone, posts per day, cheap AI slideshows, cost per 1,000 views, reach drops and a manual format test before automating.", aliases: ["wbyanme", "yanme", "iPhone farm", "iPhone farming", "phone farm", "phone farming", "used iPhones", "AI UGC slideshows", "slideshow volume", "Ghostfarm"] },
  "alexxgrowth": { topics: ["clipping", "creators", "organic", "operations"], products: ["mobile"], bestFor: "Recruit and manage clippers making original slideshows and short videos for mobile apps. Review their submissions and scale formats that bring in paying users.", aliases: ["alexxgrowth", "Alexx Growth", "Alex Growth", "Yanal", "Content Rewards CMO", "Virality", "clipping expert", "clipper agency", "app slideshows"] },
  "dawson-gibbs": { topics: ["creators", "organic", "operations"], products: ["mobile"], bestFor: "Match a creator to the buyer, diagnose the opening seconds of a video and trace campaign traffic through to retained users.", aliases: ["evodawson", "EVO Marketing", "EVO UGC", "evougc"] },
  "matt-gittleson": { topics: ["creators", "organic", "operations"], products: ["mobile", "saas"], bestFor: "Build a repeatable UGC program with creator selection, coaching, product demos and campaign measurement.", aliases: ["mattgittleson", "Matthew Gittleson", "Jenni UGC", "HardLaunch", "CiteSure"] },
  "jake-motyl": { topics: ["campus", "launch", "creators", "organic"], products: ["mobile", "saas"], bestFor: "Assess campus fit and plan sorority activations, community experiences and ambassador programs.", aliases: ["jakewilliammo", "CampusLaunch", "sorority launches", "college marketing", "Hook Street Media"] },
  "oliver-brocato": { topics: ["brand-protection", "build", "operations", "organic"], products: ["mobile", "saas"], bestFor: "Organize evidence of copied assets or impersonation, and build a service around a real customer outcome.", aliases: ["oliverbrocato", "Bustem", "Tabs", "StudyBuddy", "copycat takedown"] },
  "shamus-madan": { topics: ["copywriting", "organic", "launch"], products: ["saas", "mobile"], bestFor: "Write credible founder stories and sharper LinkedIn hooks that connect audience attention to qualified pipeline.", aliases: ["shamusmadan", "Dealroom Media", "Clock Speed", "ghostwriting", "copy writing"] },
  "david-im": { topics: ["build", "launch", "organic", "retention"], products: ["saas", "mobile"], bestFor: "Test challenger positioning, AI-product demos and growth experiments that lead to recurring workflow value.", aliases: ["davidim", "David lm", "Sume", "sumelabs", "Clawra", "growth hacker", "Higgsfield alternative"] },
  adapty: { topics: ["paywalls"], products: ["mobile"], bestFor: "Review a paywall screenshot, compare benchmarks, and choose your next A/B test." },
  "adapty-subscriptions": { topics: ["paywalls", "retention", "ads"], products: ["mobile"], bestFor: "Benchmark subscription pricing, trials, churn and refunds, or model LTV, CAC and acquisition payback.", aliases: ["Adapty subscriptions report", "State of In-App Subscriptions 2026", "iOS monetization expert", "growth expert"] },
  "apple-reviewer": { topics: ["app-review", "paywalls", "build"], products: ["mobile"], bestFor: "Check app concepts, screenshots, store assets, privacy and rejection notices against Apple's official guidelines.", aliases: ["apple reviewer", "app store review", "account termination", "compliance"] },
  "jon-yongfook": { topics: ["build", "organic", "search", "launch"], products: ["saas"], bestFor: "Turn a shipped feature into a working demo, decide whether a free tool earns its upkeep and validate demand for a developer API.", aliases: ["yongfook", "Jon Yongfook Cockle", "Bannerbear", "Banner Bear", "developer marketing", "coding week", "marketing week"] },
  "pieter-levels": { topics: ["build", "operations", "launch"], products: ["saas"], bestFor: "Validate a small idea, ship with simple tools, and run a lean bootstrapped business.", aliases: ["levelsio", "peter levels"] },
  "nikita-bier": { topics: ["organic", "build", "retention"], products: ["mobile"], bestFor: "Design sharing loops and a first experience that gets a consumer app moving." },
  "marc-louvion": { topics: ["build", "paywalls", "search", "launch"], products: ["saas"], bestFor: "Ship an MVP, find your first customers, and improve pricing and activation.", aliases: ["marc lou", "marclou"] },
  "tibo-maker": { topics: ["search", "paywalls", "ads", "retention", "operations"], products: ["saas"], bestFor: "Grow SaaS through search, pricing, retention, and repeatable marketing workflows.", aliases: ["thibault louis lucas", "tibo_maker"] },
  "roy-lee": { topics: ["launch", "organic"], products: ["saas", "mobile"], bestFor: "Sharpen positioning and plan a founder-led launch that earns attention." },
  "zach-yadegari": { topics: ["creators", "organic", "paywalls"], products: ["mobile"], bestFor: "Connect a clear app promise with creator distribution and effective onboarding." },
  "blake-anderson": { topics: ["build", "organic", "operations"], products: ["mobile"], bestFor: "Explore consumer AI app ideas, distribution, and finding the right building partners." },
  "matt-moss": { topics: ["creators", "organic", "retention", "operations"], products: ["mobile"], bestFor: "Build a social product people return to and grow it with a small content team." },
  "sarah-perl": { topics: ["organic", "build"], products: ["mobile"], bestFor: "Turn audience insight into a product promise and founder-led content." },
  "jake-mor": { topics: ["paywalls", "build"], products: ["mobile"], bestFor: "Work through onboarding, subscription pricing, and paywall experiments." },
  "vahe-baghdasaryan": { topics: ["paywalls", "retention", "ads"], products: ["mobile"], bestFor: "Improve subscription pricing, paywall and onboarding experiments, lifecycle retention and Apple Search Ads economics.", aliases: ["vahebagdasar", "vahe bagdasaryan", "Tangent", "Paywalls Design"] },
  "hunter-isaacson": { topics: ["organic", "build"], products: ["mobile"], bestFor: "Find a consumer sharing loop and reduce friction before asking people to invite friends." },
  "josh-mohrer": { topics: ["build", "operations"], products: ["mobile"], bestFor: "Build with AI while keeping product reliability and customer support under control." },
  "adam-lyttle": { topics: ["build", "organic", "paywalls", "operations"], products: ["mobile"], bestFor: "Choose indie app ideas, improve App Store discovery, and monetize a small portfolio." },
  "joseph-choi": { topics: ["organic", "creators", "build", "ads", "retention", "operations"], products: ["mobile"], bestFor: "Validate consumer app ideas, find content that converts, and build an organic creator system before scaling paid ads.", aliases: ["JosephKChoi", "Consumer Club", "Superwall host", "content market fit", "referential concepting"] },
  "jacob-rodri": { topics: ["build", "organic", "creators"], products: ["mobile"], bestFor: "Find viral app ideas through existing demand, weak competitor experiences and social trends, then test the concept and its distribution.", aliases: ["jacobrodri_", "AppKittie", "viral app ideas", "idea discovery", "market research", "demand validation", "TikTok trends", "competitor reviews"] },
  "david-attias": { topics: ["acquisitions", "build", "organic", "creators"], products: ["mobile"], bestFor: "Find a viral app feature and sound-off demo; buy, value and transfer apps with whatsthe.app’s guides.", aliases: ["david_attisaas", "David Attias", "whatsthe.app", "app acquisitions", "app valuation", "due diligence", "viral feature", "magic feature", "aha moment", "sound off", "fonctionnalité virale", "STOPPR", "Cash App", "Skool"] },
  "robby-frank": { topics: ["ads", "operations", "build", "copywriting"], products: ["saas"], bestFor: "Diagnose paid acquisition, reconcile purchase attribution, test AI ad creative and sharpen B2B offers.", aliases: ["RobbyFrank", "1Lookup", "VoiceDrop", "EmailChaser", "Momentum Labs", "Prymatica", "AI ads", "paid growth"] },
  "nevo-david": { topics: ["organic", "operations", "build", "retention", "x-growth", "creators", "search"], products: ["saas", "mobile"], bestFor: "Find an underserved audience, grow through open source and social content, and build useful AI publishing workflows.", aliases: ["wickedguro", "Postiz", "Gitroom", "open source", "AI agents", "n8n"] },
  "jack-friks": { topics: ["build", "organic"], products: ["mobile", "saas"], bestFor: "Build in public and use your own content to find early customers." },
  "mau-baron": { topics: ["creators", "ads", "organic"], products: ["mobile"], bestFor: "Find creator formats that convert, then test TikTok Spark Ads and scale the team.", aliases: ["mau barron", "prayerlock"] },
  "alex-slater": { topics: ["creators", "ads", "operations"], products: ["mobile"], bestFor: "Structure creator trials, evaluate audience fit, and organize growth operations." },
  "connor-mclaren": { topics: ["creators", "organic", "build"], products: ["mobile"], bestFor: "Validate demand and turn creator partnerships into a distribution channel." },
  "matt-epstein": { topics: ["launch"], products: ["mobile", "saas"], bestFor: "Turn your launch into a clear story, script, product demo, and distribution plan." },
  "rob-hallam": { topics: ["x-growth", "organic", "launch"], products: ["mobile", "saas"], bestFor: "Improve X posts, hooks, replies, profiles and founder videos, then turn attention into relevant followers and customers.", aliases: ["robj3d3", "twitter", "superx", "the attention playbook"] },
  "jesse-venticinque": { topics: ["retention", "build"], products: ["mobile"], bestFor: "Interview non-converters, find the activation bottleneck, and prioritize product work." },
  "guillem-ros": { topics: ["organic", "retention", "build"], products: ["mobile"], bestFor: "Balance standalone product value, community, App Store discovery, and pricing trust." },
  "ernesto-lopez": { topics: ["creators", "organic", "operations"], products: ["mobile"], bestFor: "Build repeatable creator systems and share operational learning across apps." },
  nicole: { topics: ["creators", "organic", "build"], products: ["mobile"], bestFor: "Test a visual app concept and build a UGC process with a small team." },
  "aaron-paul": { topics: ["creators", "build", "organic"], products: ["mobile"], bestFor: "Use Sprout’s UGC playbook to recruit and pay the first creators, test hooks and decide when an app video format is ready to scale.", aliases: ["_aaronpaul25", "sprout", "sprout ugc playbook", "glam up", "founder-led ugc"] },
  "jay-raavi": { topics: ["creators", "organic", "build"], products: ["mobile"], bestFor: "Start with your own content, support early creators, and build word of mouth." },
  "max-hirsch": { topics: ["organic", "paywalls", "retention"], products: ["mobile"], bestFor: "Use founder content and customer feedback to test paywalls and localization." },
  "george-lampropoulos": { topics: ["build", "creators", "paywalls"], products: ["mobile"], bestFor: "Build a focused app with AI and make its value easy to demonstrate through creators." },
  "lino-leighton": { topics: ["build", "creators", "ads"], products: ["mobile"], bestFor: "Choose a narrow niche, ship an MVP, and validate creative before increasing spend." },
  "julia-pintar": { topics: ["creators", "ads"], products: ["mobile", "saas"], bestFor: "Find creators, write stronger briefs and hooks, and measure a UGC program." },
  "alex-vech": { topics: ["paywalls", "ads", "organic", "operations"], products: ["mobile"], bestFor: "Improve store screenshots and onboarding, model paid growth, or prepare an app exit." },
  "henry-langmack": { topics: ["build", "paywalls", "operations"], products: ["mobile"], bestFor: "Simplify the product experience and build internal tools that remove operational friction." },
  "lucas-carry": { topics: ["creators", "ads"], products: ["mobile"], bestFor: "Test UGC and faceless creative, then evaluate paid distribution economics." },
  "michael-que": { topics: ["ads", "paywalls", "build"], products: ["mobile"], bestFor: "Diagnose early traction through creative tests, onboarding, and monetization." },
  "yves-benchimol": { topics: ["organic", "retention", "operations"], products: ["mobile"], bestFor: "Plan earned media, affiliate partnerships, and expansion into a new country." },
  "anada-lakra": { topics: ["retention", "paywalls", "build", "ads"], products: ["mobile"], bestFor: "Validate willingness to pay and judge subscription experiments after refunds." },
  "luke-martin-fuller": { topics: ["retention", "creators", "paywalls"], products: ["mobile"], bestFor: "Define the right customer, build trust, and map a hardware-backed subscription journey." },
  "patrick-stuart-constant": { topics: ["operations", "ads", "paywalls"], products: ["mobile"], bestFor: "Evaluate app acquisitions and organize creative and monetization tests across a portfolio." },
  "ilias-ism": { topics: ["search"], products: ["mobile", "saas"], bestFor: "Improve SEO, search intent, and visibility in AI answers with clearer, useful content.", aliases: ["illyism", "seo expert"] },
};

export type DiscoverablePersona = Pick<Founder, "slug" | "name" | "handle" | "avatar" | "accent" | "kind" | "tags"> & Discovery & { apps: string[] };
export function discoveryPersona(founder: Founder): DiscoverablePersona {
  const discovery = PERSONA_DISCOVERY[founder.slug] ?? { topics: [], products: [], bestFor: founder.bio };
  return { slug: founder.slug, name: founder.name, handle: founder.handle, avatar: founder.avatar,
    accent: founder.accent, kind: founder.kind, tags: founder.tags, apps: founder.apps.map(app => app.name), ...discovery };
}
export type PersonaFilters = { q: string; topic: TopicId | "all"; product: ProductFocus | "all"; kind: "all" | "founder" | "expert"; sort: "popular" | "name" };
export const DEFAULT_PERSONA_FILTERS: PersonaFilters = { q: "", topic: "all", product: "all", kind: "all", sort: "popular" };
export function normalizePersonaFilters(value: unknown): PersonaFilters {
  const data = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return { q: typeof data.q === "string" ? data.q.slice(0, 120) : "", topic: PERSONA_TOPICS.some(item => item.id === data.topic) ? data.topic as TopicId : "all",
    product: data.product === "mobile" || data.product === "saas" ? data.product : "all",
    kind: data.kind === "founder" || data.kind === "expert" ? data.kind : "all", sort: data.sort === "name" ? "name" : "popular" };
}
function normalize(text: string): string {
  return text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
export function filterPersonas(personas: DiscoverablePersona[], filters: PersonaFilters): DiscoverablePersona[] {
  const terms = normalize(filters.q).split(/\s+/).filter(Boolean);
  const results = personas.filter(persona => {
    if (filters.topic !== "all" && !persona.topics.includes(filters.topic)) return false;
    if (filters.product !== "all" && !persona.products.includes(filters.product)) return false;
    if (filters.kind !== "all" && (persona.kind || "founder") !== filters.kind) return false;
    const search = normalize([persona.name, persona.handle, persona.bestFor, ...persona.apps, ...persona.tags,
      ...(persona.aliases || []), ...PERSONA_TOPICS.filter(topic => persona.topics.includes(topic.id)).map(topic => `${topic.label} ${topic.keywords}`)].join(" "));
    return terms.every(term => search.includes(term));
  });
  if (filters.sort === "name") results.sort((a, b) => a.name.localeCompare(b.name));
  // Keep App Review first only when it matches the user's filters. Adapty experts are not pinned.
  const pin = results.findIndex(persona => persona.slug === "apple-reviewer");
  if (pin > 0) results.unshift(...results.splice(pin, 1));
  return results;
}
